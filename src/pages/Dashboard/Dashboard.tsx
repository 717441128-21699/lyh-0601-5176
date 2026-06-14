import { useMemo } from 'react';
import {
  FileText,
  AlertTriangle,
  Pill,
  Clock,
  MapPin,
  List,
} from 'lucide-react';
import type { BarDataItem } from '@/components/charts/BarChart';
import type { AdverseReaction, ReactionSeverity } from '@/types';
import { cn } from '@/lib/utils';
import DashboardFilterBar from '@/components/common/DashboardFilterBar';
import StatCard from '@/components/common/StatCard';
import ProvinceHeatMap from '@/components/charts/ProvinceHeatMap';
import BarChart from '@/components/charts/BarChart';
import PieChart from '@/components/charts/PieChart';
import LineChart from '@/components/charts/LineChart';
import { useMonitorStore, calculateRiskLevel } from '@/store/useMonitorStore';
import type { ProvinceMapData } from '@/components/charts/ProvinceHeatMap';
import type { Drug } from '@/types';

const allProvincesMap: Record<string, string> = {
  '11': '北京市', '12': '天津市', '13': '河北省',
  '14': '山西省', '15': '内蒙古自治区', '21': '辽宁省',
  '22': '吉林省', '23': '黑龙江省', '31': '上海市',
  '32': '江苏省', '33': '浙江省', '34': '安徽省',
  '35': '福建省', '36': '江西省', '37': '山东省',
  '41': '河南省', '42': '湖北省', '43': '湖南省',
  '44': '广东省', '45': '广西壮族自治区', '46': '海南省',
  '50': '重庆市', '51': '四川省', '52': '贵州省',
  '53': '云南省', '54': '西藏自治区', '61': '陕西省',
  '62': '甘肃省', '63': '青海省', '64': '宁夏回族自治区',
  '65': '新疆维吾尔自治区',
};

const provinceFullCodeMap: Record<string, string> = {
  '11': '110000', '12': '120000', '13': '130000',
  '14': '140000', '15': '150000', '21': '210000',
  '22': '220000', '23': '230000', '31': '310000',
  '32': '320000', '33': '330000', '34': '340000',
  '35': '350000', '36': '360000', '37': '370000',
  '41': '410000', '42': '420000', '43': '430000',
  '44': '440000', '45': '450000', '46': '460000',
  '50': '500000', '51': '510000', '52': '520000',
  '53': '530000', '54': '540000', '61': '610000',
  '62': '620000', '63': '630000', '64': '640000',
  '65': '650000',
};

export default function Dashboard() {
  const computeDashboardStats = useMonitorStore((s) => s.computeDashboardStats);
  const computeFilteredReactions = useMonitorStore((s) => s.computeFilteredReactions);
  const computeFilteredDrugs = useMonitorStore((s) => s.computeFilteredDrugs);
  const dashboardFilters = useMonitorStore((s) => s.dashboardFilters);

  const dashboardStats = useMemo(
    () => computeDashboardStats(),
    [computeDashboardStats, dashboardFilters]
  );

  const adverseReactions = useMemo(
    () => computeFilteredReactions(),
    [computeFilteredReactions, dashboardFilters]
  );

  const drugs = useMemo(
    () => computeFilteredDrugs(),
    [computeFilteredDrugs, dashboardFilters]
  );

  const mapProvinces: ProvinceMapData[] = useMemo(() => {
    const provinceAggMap = new Map<string, {
      reportCount: number;
      severeCount: number;
    }>();

    for (const reaction of adverseReactions) {
      const provinceCode = reaction.regionCode.substring(0, 2);
      const existing = provinceAggMap.get(provinceCode) || {
        reportCount: 0,
        severeCount: 0,
      };
      existing.reportCount += 1;
      if (reaction.severity === 'severe' || reaction.severity === 'fatal') {
        existing.severeCount += 1;
      }
      provinceAggMap.set(provinceCode, existing);
    }

    const result: ProvinceMapData[] = [];
    for (const [codePrefix, name] of Object.entries(allProvincesMap)) {
      const agg = provinceAggMap.get(codePrefix) || {
        reportCount: 0,
        severeCount: 0,
      };
      const severeRate = agg.reportCount > 0
        ? Number(((agg.severeCount / agg.reportCount) * 100).toFixed(2))
        : 0;
      result.push({
        code: provinceFullCodeMap[codePrefix],
        name,
        value: agg.reportCount,
        severeCount: agg.severeCount,
        severeRate,
        riskLevel: calculateRiskLevel(severeRate),
      });
    }

    return result;
  }, [adverseReactions]);

  const topRiskDrugs = useMemo(() => {
    return [...drugs]
      .sort((a: Drug, b: Drug) => b.riskScore - a.riskScore)
      .slice(0, 10);
  }, [drugs]);

  const getRiskColor = (riskScore: number): string => {
    if (riskScore >= 80) return '#EF4444';
    if (riskScore >= 60) return '#F59E0B';
    if (riskScore >= 40) return '#3B82F6';
    return '#10B981';
  };

  const drugRankData = useMemo(() => {
    const data = [...topRiskDrugs].reverse();
    const seriesData: BarDataItem[] = data.map((d) => ({
      value: d.riskScore,
      itemStyle: {
        color: getRiskColor(d.riskScore),
      },
    }));
    return {
      xAxisData: data.map((d) => d.genericName),
      series: [
        {
          name: '风险评分',
          data: seriesData,
        },
      ],
    };
  }, [topRiskDrugs]);

  const pieData = useMemo(() => {
    const typeCountMap = new Map<string, number>();
    for (const reaction of adverseReactions) {
      const count = typeCountMap.get(reaction.reactionType) || 0;
      typeCountMap.set(reaction.reactionType, count + 1);
    }
    return Array.from(typeCountMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [adverseReactions]);

  const lineChartData = useMemo(() => {
    const dateMap = new Map<string, { reportCount: number; severeCount: number }>();
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dateMap.set(dateStr, { reportCount: 0, severeCount: 0 });
    }

    for (const reaction of adverseReactions) {
      if (dateMap.has(reaction.occurDate)) {
        const entry = dateMap.get(reaction.occurDate)!;
        entry.reportCount += 1;
        if (reaction.severity === 'severe' || reaction.severity === 'fatal') {
          entry.severeCount += 1;
        }
      }
    }

    const sortedDates = Array.from(dateMap.entries()).sort((a, b) =>
      a[0].localeCompare(b[0])
    );

    return {
      xAxisData: sortedDates.map((d) => d[0].substring(5)),
      series: [
        {
          name: '报告数量',
          data: sortedDates.map((d) => d[1].reportCount),
          color: '#3d70af',
          areaStyle: true,
          smooth: true,
        },
        {
          name: '严重数量',
          data: sortedDates.map((d) => d[1].severeCount),
          color: '#E74C3C',
          areaStyle: true,
          smooth: true,
        },
      ],
    };
  }, [adverseReactions]);

  const severityBadgeMap: Record<ReactionSeverity, string> = {
    mild: 'badge-success',
    moderate: 'badge-info',
    severe: 'badge-warning',
    fatal: 'badge-danger',
  };

  const severityLabelMap: Record<ReactionSeverity, string> = {
    mild: '轻度',
    moderate: '中度',
    severe: '重度',
    fatal: '致死',
  };

  const getSeverityBadge = (severity: ReactionSeverity) => (
    <span className={cn(severityBadgeMap[severity])}>
      {severityLabelMap[severity]}
    </span>
  );

  const latestReactions = useMemo(() => {
    return [...adverseReactions]
      .sort((a, b) => b.occurDate.localeCompare(a.occurDate))
      .slice(0, 20);
  }, [adverseReactions]);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-dark">
          药品不良反应监测看板
        </h1>
        <p className="text-gray-500 mt-1">
          全国药品不良反应数据实时监测与分析
        </p>
      </div>

      <DashboardFilterBar />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="今日报告数"
          value={dashboardStats.todayReports.toLocaleString()}
          icon={<FileText className="w-6 h-6" />}
          iconBgColor="bg-primary-100"
          iconColor="text-primary-600"
          trendValue={`${dashboardStats.todayGrowth}%`}
          trendDirection={dashboardStats.todayGrowth >= 0 ? 'up' : 'down'}
          trendLabel="较昨日"
        />
        <StatCard
          title="严重事件占比"
          value={`${dashboardStats.severeRate}%`}
          icon={<AlertTriangle className="w-6 h-6" />}
          iconBgColor="bg-red-100"
          iconColor="text-accent-red"
          trendValue={`${dashboardStats.severeRateChange}%`}
          trendDirection={dashboardStats.severeRateChange >= 0 ? 'up' : 'down'}
          trendLabel="较上周"
        />
        <StatCard
          title="高风险药品数"
          value={dashboardStats.highRiskDrugs}
          icon={<Pill className="w-6 h-6" />}
          iconBgColor="bg-orange-100"
          iconColor="text-accent-orange"
          trendValue={`${dashboardStats.highRiskGrowth}`}
          trendDirection={dashboardStats.highRiskGrowth >= 0 ? 'up' : 'down'}
          trendLabel="较上周"
        />
        <StatCard
          title="待审批召回数"
          value={dashboardStats.pendingApprovals}
          icon={<Clock className="w-6 h-6" />}
          iconBgColor="bg-green-100"
          iconColor="text-accent-green"
          trendValue={`${Math.abs(dashboardStats.pendingGrowth)}`}
          trendDirection={dashboardStats.pendingGrowth >= 0 ? 'up' : 'down'}
          trendLabel="较昨日"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2 content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-neutral-dark">
                全国报告分布
              </h3>
            </div>
          </div>
          <div className="p-5">
            <ProvinceHeatMap
              data={mapProvinces}
              height={400}
            />
          </div>
        </div>

        <div className="content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-neutral-dark">
                药品风险排名
              </h3>
            </div>
          </div>
          <div className="p-5">
            <BarChart
              xAxisData={drugRankData.xAxisData}
              series={drugRankData.series}
              height={400}
              horizontal={true}
              showLegend={false}
              barWidth={16}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-neutral-dark">
                不良反应类型分布
              </h3>
            </div>
          </div>
          <div className="p-5">
            <PieChart
              data={pieData}
              height={300}
              showLegend={true}
              totalLabel="总报告数"
            />
          </div>
        </div>

        <div className="lg:col-span-2 content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-neutral-dark">
                近30天趋势
              </h3>
            </div>
          </div>
          <div className="p-5">
            <LineChart
              xAxisData={lineChartData.xAxisData}
              series={lineChartData.series}
              height={300}
              showLegend={true}
            />
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <List className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  不良反应报告明细
                </h3>
              </div>
              <p className="text-sm text-gray-500 mt-1">实时同步筛选条件</p>
            </div>
            <div className="text-sm text-gray-500 mt-1">
              共 <span className="font-semibold text-neutral-dark">{adverseReactions.length}</span> 条报告
            </div>
          </div>
        </div>
        <div className="p-5">
          {latestReactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">日期</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">药品名</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">患者</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">类型</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">严重程度</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">地区</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">医院</th>
                  </tr>
                </thead>
                <tbody>
                  {latestReactions.map((reaction: AdverseReaction) => (
                    <tr
                      key={reaction.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">{reaction.occurDate}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-neutral-dark">{reaction.drugName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">
                          {reaction.patientAge}岁 / {reaction.patientGender === 'male' ? '男' : '女'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">{reaction.reactionType}</span>
                      </td>
                      <td className="py-3 px-4">
                        {getSeverityBadge(reaction.severity)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">{reaction.regionName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">{reaction.hospitalName}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无相关报告数据</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
