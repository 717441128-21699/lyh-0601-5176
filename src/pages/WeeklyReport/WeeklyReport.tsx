import { useState, useMemo } from 'react';
import {
  FileText,
  AlertTriangle,
  Pill,
  Bell,
  Clock,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  AlertCircle,
  ClipboardList,
  ChevronRight,
} from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import PieChart from '@/components/charts/PieChart';
import BarChart from '@/components/charts/BarChart';
import { weeklyReports } from '@/data/mockData';
import type { WeeklyReport as WeeklyReportType } from '@/types';

const priorityColors: Record<string, { bg: string; text: string; label: string }> = {
  high: { bg: 'bg-red-100', text: 'text-accent-red', label: '高' },
  medium: { bg: 'bg-orange-100', text: 'text-accent-orange', label: '中' },
  low: { bg: 'bg-green-100', text: 'text-accent-green', label: '低' },
};

export default function WeeklyReportPage() {
  const [selectedId, setSelectedId] = useState(weeklyReports[0]?.id || '');

  const selectedReport: WeeklyReportType | undefined = useMemo(() => {
    return weeklyReports.find((r) => r.id === selectedId);
  }, [selectedId]);

  const pieData = useMemo(() => {
    if (!selectedReport) return [];
    return selectedReport.severeTypeDistribution.map((item) => ({
      name: item.type,
      value: item.count,
    }));
  }, [selectedReport]);

  const barChartData = useMemo(() => {
    if (!selectedReport) return { xAxisData: [], series: [] };
    const drugs = [...selectedReport.topRiskDrugs].reverse();
    return {
      xAxisData: drugs.map((d) => d.genericName),
      series: [
        {
          name: '风险评分',
          data: drugs.map((d) => d.riskScore),
          color: '#E74C3C',
        },
      ],
    };
  }, [selectedReport]);

  if (!selectedReport) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-gray-500 py-20">暂无报告数据</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-dark">周度安全诊断报告</h1>
          <p className="text-gray-500 mt-1">每周药品不良反应安全分析与建议</p>
        </div>

        <div className="flex gap-5">
          <div className="w-64 flex-shrink-0">
            <div className="content-card">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-neutral-dark flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary-600" />
                  历史报告
                </h3>
              </div>
              <div className="overflow-y-auto max-h-[calc(100vh-220px)]">
                {weeklyReports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => setSelectedId(report.id)}
                    className={`p-4 border-b border-gray-50 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                      selectedId === report.id
                        ? 'bg-primary-50 border-l-4 border-l-primary-600'
                        : 'border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="font-medium text-neutral-dark text-sm">
                      {report.week}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {report.startDate} ~ {report.endDate}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {report.orgName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="content-card mb-5">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-neutral-dark">
                      {selectedReport.week} · {selectedReport.orgName}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      报告周期：{selectedReport.startDate} 至 {selectedReport.endDate}
                    </p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>生成时间</div>
                    <div className="font-medium text-neutral-dark">
                      {selectedReport.createTime}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">
              <StatCard
                title="总报告数"
                value={selectedReport.summary.totalReports.toLocaleString()}
                icon={<FileText className="w-5 h-5" />}
                iconBgColor="bg-primary-100"
                iconColor="text-primary-600"
                trendValue={`${Math.abs(selectedReport.summary.yoyRate)}%`}
                trendDirection={selectedReport.summary.yoyRate >= 0 ? 'up' : 'down'}
                trendLabel="同比"
              />
              <StatCard
                title="严重事件数"
                value={selectedReport.summary.severeCount.toLocaleString()}
                icon={<AlertTriangle className="w-5 h-5" />}
                iconBgColor="bg-red-100"
                iconColor="text-accent-red"
                trendValue={`${Math.abs(selectedReport.summary.momRate)}%`}
                trendDirection={selectedReport.summary.momRate >= 0 ? 'up' : 'down'}
                trendLabel="环比"
              />
              <StatCard
                title="严重率"
                value={`${selectedReport.summary.severeRate}%`}
                icon={<AlertCircle className="w-5 h-5" />}
                iconBgColor="bg-orange-100"
                iconColor="text-accent-orange"
              />
              <StatCard
                title="新增预警数"
                value={selectedReport.summary.newAlerts}
                icon={<Bell className="w-5 h-5" />}
                iconBgColor="bg-yellow-100"
                iconColor="text-accent-orange"
              />
              <StatCard
                title="进行中召回"
                value={selectedReport.summary.ongoingRecalls}
                icon={<Clock className="w-5 h-5" />}
                iconBgColor="bg-blue-100"
                iconColor="text-accent-blue"
              />
              <StatCard
                title="已完成召回"
                value={selectedReport.summary.completedRecalls}
                icon={<CheckCircle className="w-5 h-5" />}
                iconBgColor="bg-green-100"
                iconColor="text-accent-green"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="content-card">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-neutral-dark">
                      严重事件类型分布
                    </h3>
                  </div>
                </div>
                <div className="p-5">
                  <PieChart
                    data={pieData}
                    height={300}
                    showLegend={true}
                    totalLabel="严重事件"
                  />
                </div>
              </div>

              <div className="content-card">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-neutral-dark">
                      高风险药品TOP5
                    </h3>
                  </div>
                </div>
                <div className="p-5">
                  <BarChart
                    xAxisData={barChartData.xAxisData}
                    series={barChartData.series}
                    height={300}
                    horizontal={true}
                    showLegend={false}
                    barWidth={16}
                    gradient={true}
                  />
                </div>
              </div>
            </div>

            <div className="content-card mb-5">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-primary-600" />
                  <h3 className="text-lg font-semibold text-neutral-dark">
                    召回执行进度
                  </h3>
                </div>
              </div>
              <div className="p-5">
                {selectedReport.recallProgress.length > 0 ? (
                  <div className="space-y-4">
                    {selectedReport.recallProgress.map((recall) => (
                      <div
                        key={recall.id}
                        className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-neutral-dark">
                                {recall.drugName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                  recall.level === 'level1'
                                    ? 'bg-red-100 text-accent-red'
                                    : recall.level === 'level2'
                                    ? 'bg-orange-100 text-accent-orange'
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}
                              >
                                {recall.level === 'level1'
                                  ? '一级召回'
                                  : recall.level === 'level2'
                                  ? '二级召回'
                                  : '三级召回'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                  recall.status === 'executing'
                                    ? 'bg-blue-100 text-accent-blue'
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}
                              >
                                {recall.status === 'executing' ? '执行中' : '待审批'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                              {recall.reason}
                            </p>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                        </div>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span>执行进度</span>
                            <span className="font-medium text-neutral-dark">
                              {recall.executionProgress}%
                            </span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary-500 to-primary-700 rounded-full transition-all duration-500"
                              style={{ width: `${recall.executionProgress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-400 py-8">暂无召回数据</div>
                )}
              </div>
            </div>

            <div className="content-card">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-primary-600" />
                  <h3 className="text-lg font-semibold text-neutral-dark">
                    检查计划推荐
                  </h3>
                </div>
              </div>
              <div className="p-5">
                <div className="space-y-3">
                  {selectedReport.inspectionRecommendations.map((item, index) => {
                    const priority = priorityColors[item.priority];
                    return (
                      <div
                        key={index}
                        className="p-4 border border-gray-100 rounded-lg hover:border-primary-200 hover:bg-primary-50/30 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${priority.bg} ${priority.text}`}
                          >
                            {priority.label}优先级
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-neutral-dark">
                              {item.drugName}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              <span className="text-gray-400">原因：</span>
                              {item.reason}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              <span className="text-gray-400">建议措施：</span>
                              {item.suggestedAction}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
