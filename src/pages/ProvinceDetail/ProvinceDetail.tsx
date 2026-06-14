import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  FileText,
  AlertTriangle,
  Pill,
  TrendingUp,
  MapPin,
  Activity,
  BarChart3,
  List,
} from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import BarChart from '@/components/charts/BarChart';
import LineChart from '@/components/charts/LineChart';
import { useMonitorStore, calculateRiskLevel } from '@/store/useMonitorStore';
import type { AdverseReaction, Drug } from '@/types';

const allProvincesMap: Record<string, string> = {
  '110000': '北京市', '120000': '天津市', '130000': '河北省',
  '140000': '山西省', '150000': '内蒙古自治区', '210000': '辽宁省',
  '220000': '吉林省', '230000': '黑龙江省', '310000': '上海市',
  '320000': '江苏省', '330000': '浙江省', '340000': '安徽省',
  '350000': '福建省', '360000': '江西省', '370000': '山东省',
  '410000': '河南省', '420000': '湖北省', '430000': '湖南省',
  '440000': '广东省', '450000': '广西壮族自治区', '460000': '海南省',
  '500000': '重庆市', '510000': '四川省', '520000': '贵州省',
  '530000': '云南省', '540000': '西藏自治区', '610000': '陕西省',
  '620000': '甘肃省', '630000': '青海省', '640000': '宁夏回族自治区',
  '650000': '新疆维吾尔自治区',
};

interface CityAggData {
  code: string;
  name: string;
  reportCount: number;
  severeCount: number;
  severeRate: number;
}

interface DrugUsageAggData {
  drugName: string;
  drugId: string;
  usageCount: number;
  reactionCount: number;
  reactionRate: number;
}

export default function ProvinceDetail() {
  const { provinceCode } = useParams<{ provinceCode: string }>();
  const navigate = useNavigate();

  const computeFilteredReactions = useMonitorStore((s) => s.computeFilteredReactions);
  const computeFilteredDrugs = useMonitorStore((s) => s.computeFilteredDrugs);
  const dashboardFilters = useMonitorStore((s) => s.dashboardFilters);
  const drugs = useMonitorStore((s) => s.drugs);

  const allReactions = useMemo(
    () => computeFilteredReactions(),
    [computeFilteredReactions, dashboardFilters]
  );

  const allDrugs = useMemo(
    () => computeFilteredDrugs(),
    [computeFilteredDrugs, dashboardFilters]
  );

  const provinceName = useMemo(() => {
    if (!provinceCode) return '';
    return allProvincesMap[provinceCode] || '';
  }, [provinceCode]);

  const provincePrefix = useMemo(() => {
    return provinceCode?.substring(0, 2) || '';
  }, [provinceCode]);

  const provinceReactions = useMemo(() => {
    if (!provincePrefix) return [];
    return allReactions.filter((r) => r.regionCode.startsWith(provincePrefix));
  }, [allReactions, provincePrefix]);

  const reportCount = provinceReactions.length;
  const severeCount = provinceReactions.filter(
    (r) => r.severity === 'severe' || r.severity === 'fatal'
  ).length;
  const severeRate = reportCount > 0
    ? Number(((severeCount / reportCount) * 100).toFixed(2))
    : 0;
  const riskLevel = calculateRiskLevel(severeRate);

  const cities = useMemo(() => {
    const cityMap = new Map<string, {
      code: string;
      name: string;
      reportCount: number;
      severeCount: number;
    }>();

    for (const reaction of provinceReactions) {
      const cityCode = reaction.regionCode.substring(0, 4) + '00';
      const cityName = reaction.regionName.replace(/^(北京|上海|天津|重庆)/, '').replace(/市.*$/, '') || reaction.regionName;
      const existing = cityMap.get(cityCode) || {
        code: cityCode,
        name: cityName,
        reportCount: 0,
        severeCount: 0,
      };
      existing.reportCount += 1;
      if (reaction.severity === 'severe' || reaction.severity === 'fatal') {
        existing.severeCount += 1;
      }
      cityMap.set(cityCode, existing);
    }

    const result: CityAggData[] = [];
    for (const city of cityMap.values()) {
      result.push({
        ...city,
        severeRate: city.reportCount > 0
          ? Number(((city.severeCount / city.reportCount) * 100).toFixed(2))
          : 0,
      });
    }
    return result.sort((a, b) => b.reportCount - a.reportCount);
  }, [provinceReactions]);

  const trendData = useMemo(() => {
    const dateMap = new Map<string, { reportCount: number; severeCount: number }>();
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dateMap.set(dateStr, { reportCount: 0, severeCount: 0 });
    }

    for (const reaction of provinceReactions) {
      if (dateMap.has(reaction.occurDate)) {
        const entry = dateMap.get(reaction.occurDate)!;
        entry.reportCount += 1;
        if (reaction.severity === 'severe' || reaction.severity === 'fatal') {
          entry.severeCount += 1;
        }
      }
    }

    return Array.from(dateMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => ({ date, ...data }));
  }, [provinceReactions]);

  const drugUsageData = useMemo(() => {
    const drugMap = new Map<string, {
      drugName: string;
      drugId: string;
      reactionCount: number;
      severeCount: number;
    }>();

    for (const reaction of provinceReactions) {
      const existing = drugMap.get(reaction.drugId) || {
        drugName: reaction.drugName,
        drugId: reaction.drugId,
        reactionCount: 0,
        severeCount: 0,
      };
      existing.reactionCount += 1;
      if (reaction.severity === 'severe' || reaction.severity === 'fatal') {
        existing.severeCount += 1;
      }
      drugMap.set(reaction.drugId, existing);
    }

    const drugUsageMap = new Map<string, Drug>();
    for (const drug of allDrugs) {
      drugUsageMap.set(drug.id, drug);
    }

    const result: DrugUsageAggData[] = [];
    for (const [drugId, agg] of drugMap.entries()) {
      const drug = drugUsageMap.get(drugId);
      const baseCount = drug?.reportCount || (agg.reactionCount * 80 + Math.floor(Math.random() * 500));
      const reactionRate = baseCount > 0
        ? Number(((agg.reactionCount / baseCount) * 100).toFixed(2))
        : 0;
      result.push({
        drugName: agg.drugName,
        drugId: agg.drugId,
        usageCount: baseCount,
        reactionCount: agg.reactionCount,
        reactionRate,
      });
    }

    return result.sort((a, b) => b.usageCount - a.usageCount);
  }, [provinceReactions, allDrugs]);

  const adverseReactions = useMemo(() => {
    return provinceReactions
      .filter((r) => r.severity === 'severe' || r.severity === 'fatal')
      .slice(0, 10);
  }, [provinceReactions]);

  const cityChartData = useMemo(() => {
    const sortedCities = [...cities].sort((a, b) => a.reportCount - b.reportCount);
    return {
      xAxisData: sortedCities.map((c) => c.name),
      series: [
        {
          name: '报告数量',
          data: sortedCities.map((c) => c.reportCount),
          color: '#3d70af',
        },
        {
          name: '严重数量',
          data: sortedCities.map((c) => c.severeCount),
          color: '#E74C3C',
        },
      ],
    };
  }, [cities]);

  const lineChartData = useMemo(() => {
    return {
      xAxisData: trendData.map((d) => d.date.substring(5)),
      series: [
        {
          name: '报告数量',
          data: trendData.map((d) => d.reportCount),
          color: '#3d70af',
          areaStyle: true,
          smooth: true,
        },
        {
          name: '严重数量',
          data: trendData.map((d) => d.severeCount),
          color: '#E74C3C',
          areaStyle: true,
          smooth: true,
        },
      ],
    };
  }, [trendData]);

  const drugCompareData = useMemo(() => {
    const sortedDrugs = [...drugUsageData].slice(0, 8).reverse();
    return {
      xAxisData: sortedDrugs.map((d) => d.drugName),
      series: [
        {
          name: '使用量',
          data: sortedDrugs.map((d) => d.usageCount),
          color: '#3d70af',
        },
      ],
    };
  }, [drugUsageData]);

  const getSeverityBadge = (severity: AdverseReaction['severity']) => {
    const badgeMap = {
      mild: 'badge-success',
      moderate: 'badge-warning',
      severe: 'badge-danger',
      fatal: 'bg-red-200 text-red-700 px-2 py-0.5 rounded-full text-xs font-medium',
    };
    const labelMap = {
      mild: '轻微',
      moderate: '中度',
      severe: '严重',
      fatal: '致死',
    };
    return (
      <span className={badgeMap[severity]}>
        {labelMap[severity]}
      </span>
    );
  };

  if (!provinceCode || !provinceName) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">未找到该省份数据</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <nav className="flex items-center text-sm text-gray-500 mb-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-1 hover:text-primary-600 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              返回看板
            </button>
            <span className="mx-2">/</span>
            <span className="text-neutral-dark font-medium">{provinceName}</span>
          </nav>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-dark flex items-center gap-2">
                <MapPin className="w-6 h-6 text-primary-600" />
                {provinceName}
              </h1>
              <p className="text-gray-500 mt-1">
                药品不良反应监测详情
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  riskLevel === 'very_high'
                    ? 'bg-red-100 text-accent-red'
                    : riskLevel === 'high'
                    ? 'bg-orange-100 text-accent-orange'
                    : riskLevel === 'medium'
                    ? 'bg-yellow-100 text-yellow-600'
                    : 'bg-green-100 text-accent-green'
                }`}
              >
                {riskLevel === 'very_high'
                  ? '极高风险'
                  : riskLevel === 'high'
                  ? '高风险'
                  : riskLevel === 'medium'
                  ? '中风险'
                  : '低风险'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <StatCard
            title="总报告数"
            value={reportCount.toLocaleString()}
            icon={<FileText className="w-6 h-6" />}
            iconBgColor="bg-primary-100"
            iconColor="text-primary-600"
            trendValue="12.5%"
            trendDirection="up"
            trendLabel="较上月"
          />
          <StatCard
            title="严重事件数"
            value={severeCount.toLocaleString()}
            icon={<AlertTriangle className="w-6 h-6" />}
            iconBgColor="bg-red-100"
            iconColor="text-accent-red"
            trendValue="8.3%"
            trendDirection="up"
            trendLabel="较上月"
          />
          <StatCard
            title="严重率"
            value={`${severeRate}%`}
            icon={<Activity className="w-6 h-6" />}
            iconBgColor="bg-orange-100"
            iconColor="text-accent-orange"
            trendValue="0.35%"
            trendDirection="up"
            trendLabel="较上月"
          />
          <StatCard
            title="涉及药品种类"
            value={drugUsageData.length}
            icon={<Pill className="w-6 h-6" />}
            iconBgColor="bg-green-100"
            iconColor="text-accent-green"
            trendValue="3"
            trendDirection="up"
            trendLabel="较上月"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  地市分布
                </h3>
              </div>
            </div>
            <div className="p-5">
              {cities.length > 0 ? (
                <BarChart
                  xAxisData={cityChartData.xAxisData}
                  series={cityChartData.series}
                  height={350}
                  horizontal={true}
                  showLegend={true}
                  barWidth={14}
                />
              ) : (
                <div className="h-[350px] flex items-center justify-center text-gray-400">
                  暂无地市数据
                </div>
              )}
            </div>
          </div>

          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  近30天趋势
                </h3>
              </div>
            </div>
            <div className="p-5">
              <LineChart
                xAxisData={lineChartData.xAxisData}
                series={lineChartData.series}
                height={350}
                showLegend={true}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  药品使用量排名
                </h3>
              </div>
            </div>
            <div className="p-5">
              {drugCompareData.xAxisData.length > 0 ? (
                <BarChart
                  xAxisData={drugCompareData.xAxisData}
                  series={drugCompareData.series}
                  height={350}
                  horizontal={true}
                  showLegend={false}
                  barWidth={16}
                  gradient={true}
                />
              ) : (
                <div className="h-[350px] flex items-center justify-center text-gray-400">
                  暂无药品数据
                </div>
              )}
            </div>
          </div>

          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  不良反应率对比
                </h3>
              </div>
            </div>
            <div className="p-5">
              {drugUsageData.length > 0 ? (
                <div className="space-y-3">
                  {drugUsageData.slice(0, 8).map((drug, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-5 text-right">
                        {index + 1}
                      </span>
                      <span className="text-sm text-neutral-dark flex-1 truncate">
                        {drug.drugName}
                      </span>
                      <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(drug.reactionRate * 100, 100)}%`,
                            backgroundColor:
                              drug.reactionRate > 0.5
                                ? '#E74C3C'
                                : drug.reactionRate > 0.4
                                ? '#F39C12'
                                : '#27AE60',
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium text-neutral-dark w-16 text-right">
                        {drug.reactionRate}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[350px] flex items-center justify-center text-gray-400">
                  暂无药品数据
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <List className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-neutral-dark">
                严重事件列表
              </h3>
            </div>
          </div>
          <div className="p-5">
            {adverseReactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        药品名称
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        不良反应类型
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        严重程度
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        患者信息
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        发生日期
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                        报告医院
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {adverseReactions.map((reaction) => (
                      <tr
                        key={reaction.id}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <span className="text-sm font-medium text-neutral-dark">
                            {reaction.drugName}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-600">
                            {reaction.reactionType}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {getSeverityBadge(reaction.severity)}
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-600">
                            {reaction.patientAge}岁 / {reaction.patientGender === 'male' ? '男' : '女'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-600">
                            {reaction.occurDate}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-600">
                            {reaction.hospitalName}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-400">
                暂无严重事件数据
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
