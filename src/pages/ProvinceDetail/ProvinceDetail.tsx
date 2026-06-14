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
import {
  provinces,
  getCitiesByProvince,
  generateTrendData,
  getDrugUsageData,
  getAdverseReactions,
} from '@/data/mockData';
import type { AdverseReaction } from '@/types';

export default function ProvinceDetail() {
  const { provinceCode } = useParams<{ provinceCode: string }>();
  const navigate = useNavigate();

  const province = useMemo(() => {
    return provinces.find((p) => p.code === provinceCode);
  }, [provinceCode]);

  const cities = useMemo(() => {
    return provinceCode ? getCitiesByProvince(provinceCode) : [];
  }, [provinceCode]);

  const trendData = useMemo(() => generateTrendData(30), []);

  const drugUsageData = useMemo(() => {
    return provinceCode ? getDrugUsageData(provinceCode) : [];
  }, [provinceCode]);

  const adverseReactions = useMemo(() => {
    return provinceCode ? getAdverseReactions(provinceCode, 10) : [];
  }, [provinceCode]);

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

  if (!province) {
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
            <span className="text-neutral-dark font-medium">{province.name}</span>
          </nav>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-dark flex items-center gap-2">
                <MapPin className="w-6 h-6 text-primary-600" />
                {province.name}
              </h1>
              <p className="text-gray-500 mt-1">
                药品不良反应监测详情
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  province.riskLevel === 'very_high'
                    ? 'bg-red-100 text-accent-red'
                    : province.riskLevel === 'high'
                    ? 'bg-orange-100 text-accent-orange'
                    : province.riskLevel === 'medium'
                    ? 'bg-yellow-100 text-yellow-600'
                    : 'bg-green-100 text-accent-green'
                }`}
              >
                {province.riskLevel === 'very_high'
                  ? '极高风险'
                  : province.riskLevel === 'high'
                  ? '高风险'
                  : province.riskLevel === 'medium'
                  ? '中风险'
                  : '低风险'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <StatCard
            title="总报告数"
            value={province.reportCount.toLocaleString()}
            icon={<FileText className="w-6 h-6" />}
            iconBgColor="bg-primary-100"
            iconColor="text-primary-600"
            trendValue="12.5%"
            trendDirection="up"
            trendLabel="较上月"
          />
          <StatCard
            title="严重事件数"
            value={province.severeCount.toLocaleString()}
            icon={<AlertTriangle className="w-6 h-6" />}
            iconBgColor="bg-red-100"
            iconColor="text-accent-red"
            trendValue="8.3%"
            trendDirection="up"
            trendLabel="较上月"
          />
          <StatCard
            title="严重率"
            value={`${province.severeRate}%`}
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
              <BarChart
                xAxisData={drugCompareData.xAxisData}
                series={drugCompareData.series}
                height={350}
                horizontal={true}
                showLegend={false}
                barWidth={16}
                gradient={true}
              />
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
          </div>
        </div>
      </div>
    </div>
  );
}
