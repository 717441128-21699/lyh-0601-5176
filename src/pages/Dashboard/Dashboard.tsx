import { useMemo } from 'react';
import {
  FileText,
  AlertTriangle,
  Pill,
  Clock,
  MapPin,
} from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import ProvinceHeatMap from '@/components/charts/ProvinceHeatMap';
import BarChart from '@/components/charts/BarChart';
import PieChart from '@/components/charts/PieChart';
import LineChart from '@/components/charts/LineChart';
import {
  dashboardStats,
  provinces,
  getTopRiskDrugs,
  reactionTypes,
  generateTrendData,
} from '@/data/mockData';
import type { ProvinceMapData } from '@/components/charts/ProvinceHeatMap';

export default function Dashboard() {
  const topRiskDrugs = useMemo(() => getTopRiskDrugs(10), []);
  const trendData = useMemo(() => generateTrendData(30), []);

  const mapProvinces: ProvinceMapData[] = useMemo(() => {
    return provinces.map((p) => ({
      code: p.code,
      name: p.name,
      value: p.reportCount,
      severeCount: p.severeCount,
      severeRate: p.severeRate,
      riskLevel: p.riskLevel,
    }));
  }, []);

  const drugRankData = useMemo(() => {
    const data = [...topRiskDrugs].reverse();
    return {
      xAxisData: data.map((d) => d.genericName),
      series: [
        {
          name: '风险评分',
          data: data.map((d) => d.riskScore),
        },
      ],
    };
  }, [topRiskDrugs]);

  const pieData = useMemo(() => {
    return reactionTypes.map((r) => ({
      name: r.type,
      value: r.count,
    }));
  }, []);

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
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
    </div>
  );
}
