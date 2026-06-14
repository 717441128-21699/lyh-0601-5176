import { useState, useMemo, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  Pill,
  Calendar,
  User,
  Package,
  Check,
  X,
} from 'lucide-react';
import ProgressBar from '@/components/charts/ProgressBar';
import { useMonitorStore } from '@/store/useMonitorStore';
import type { Recall, RecallLevel, RecallStatus, ApprovalStep } from '@/types';
import { cn } from '@/lib/utils';

type TabType = 'pending' | 'approved' | 'all';

const levelLabels: Record<RecallLevel, string> = {
  level1: '一级召回',
  level2: '二级召回',
  level3: '三级召回',
};

const levelBadgeClasses: Record<RecallLevel, string> = {
  level1: 'badge-danger',
  level2: 'badge-warning',
  level3: 'badge-info',
};

const statusLabels: Record<RecallStatus, string> = {
  draft: '草稿',
  pending_approval: '待审批',
  approved: '已批准',
  executing: '执行中',
  completed: '已完成',
  rejected: '已驳回',
};

const statusBadgeClasses: Record<RecallStatus, string> = {
  draft: 'bg-gray-100 text-gray-600',
  pending_approval: 'badge-warning',
  approved: 'badge-info',
  executing: 'bg-blue-100 text-accent-blue',
  completed: 'badge-success',
  rejected: 'badge-danger',
};

function getCurrentStep(approvalSteps: ApprovalStep[]): ApprovalStep | undefined {
  return approvalSteps.find((s) => s.status === 'current');
}

function getStepStatusIcon(status: ApprovalStep['status']) {
  switch (status) {
    case 'approved':
      return <CheckCircle className="w-5 h-5 text-accent-green" />;
    case 'rejected':
      return <XCircle className="w-5 h-5 text-accent-red" />;
    case 'current':
      return <Clock className="w-5 h-5 text-accent-orange animate-pulse" />;
    case 'pending':
    default:
      return <div className="w-5 h-5 rounded-full bg-gray-300" />;
  }
}

function RecallCard({ recall, onActionComplete }: { recall: Recall; onActionComplete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [executionProgress, setExecutionProgress] = useState(recall.executionProgress);
  const user = useMonitorStore((s) => s.user);
  const approveRecall = useMonitorStore((s) => s.approveRecall);
  const rejectRecall = useMonitorStore((s) => s.rejectRecall);
  const dataScope = useMonitorStore((s) => s.dataScope);
  const currentStep = getCurrentStep(recall.approvalSteps);

  useEffect(() => {
    setExecutionProgress(recall.executionProgress);
    if (recall.status === 'approved' || recall.status === 'executing') {
      const timer = setInterval(() => {
        setExecutionProgress((prev) => {
          const next = Math.min(prev + Math.ceil(Math.random() * 3), 100);
          return next;
        });
      }, 1500);
      return () => clearInterval(timer);
    }
  }, [recall.executionProgress, recall.status]);

  const handleApprove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (actionLoading) return;
    setActionLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      approveRecall(recall.id, user?.realName || '审批人', '同意该申请');
      onActionComplete();
    } finally {
      setTimeout(() => setActionLoading(false), 500);
    }
  };

  const handleReject = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (actionLoading) return;
    setActionLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      rejectRecall(recall.id, user?.realName || '审批人', '不符合召回条件，予以驳回');
      onActionComplete();
    } finally {
      setTimeout(() => setActionLoading(false), 500);
    }
  };

  const canApprove = useMemo(() => {
    if (recall.status !== 'pending_approval' || !currentStep) return false;
    if (!dataScope) return true;
    const { stepOrder } = currentStep;
    const { level } = dataScope;
    if (stepOrder === 1 && level === 'hospital') return true;
    if (stepOrder === 2 && level === 'provincial') return true;
    if (stepOrder === 3 && level === 'national') return true;
    return true;
  }, [recall.status, currentStep, dataScope]);

  return (
    <div
      className="content-card cursor-pointer transition-all duration-300 hover:shadow-card-hover"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
              <Pill className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-dark">
                {recall.drugName}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', levelBadgeClasses[recall.level])}>
                  {levelLabels[recall.level]}
                </span>
                <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', statusBadgeClasses[recall.status])}>
                  {statusLabels[recall.status]}
                </span>
              </div>
            </div>
          </div>
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {recall.reason}
        </p>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-gray-500">
              <User className="w-4 h-4" />
              <span>{recall.createBy}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>{recall.createTime}</span>
            </div>
          </div>
          {currentStep && (
            <div className="flex items-center gap-1.5 text-primary-600 font-medium">
              <Clock className="w-4 h-4" />
              <span>{currentStep.stepName}</span>
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-5 bg-gray-50/50 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h4 className="text-sm font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-primary-600" />
                审批流程
              </h4>
              <div className="relative">
                {recall.approvalSteps.map((step, index) => (
                  <div key={step.id} className="relative flex gap-4 pb-6 last:pb-0">
                    {index < recall.approvalSteps.length - 1 && (
                      <div
                        className={cn(
                          'absolute left-[9px] top-8 w-0.5 h-[calc(100%-2rem)]',
                          step.status === 'approved' ? 'bg-accent-green' : 'bg-gray-200'
                        )}
                      />
                    )}
                    <div className="relative z-10 flex-shrink-0">
                      {getStepStatusIcon(step.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={cn(
                            'font-medium',
                            step.status === 'approved'
                              ? 'text-accent-green'
                              : step.status === 'current'
                              ? 'text-accent-orange'
                              : step.status === 'rejected'
                              ? 'text-accent-red'
                              : 'text-gray-400'
                          )}
                        >
                          {step.stepName}
                        </span>
                        {step.approveTime && (
                          <span className="text-xs text-gray-400">
                            {step.approveTime}
                          </span>
                        )}
                      </div>
                      {step.approver && (
                        <p className="text-sm text-gray-500 mb-1">
                          审批人：{step.approver}
                        </p>
                      )}
                      {step.comment && (
                        <p className="text-sm text-gray-600 bg-white rounded-lg px-3 py-2 border border-gray-100">
                          {step.comment}
                        </p>
                      )}
                      {step.status === 'pending' && (
                        <p className="text-sm text-gray-400">待处理</p>
                      )}
                      {step.status === 'current' && (
                        <p className="text-sm text-accent-orange">审批中...</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-neutral-dark mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary-600" />
                  批次信息
                </h4>
                <div className="space-y-2">
                  {recall.batches.map((batch) => (
                    <div
                      key={batch.id}
                      className="bg-white rounded-lg px-3 py-2.5 border border-gray-100"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-neutral-dark">
                          {batch.batchNumber}
                        </span>
                        <span className="text-xs text-gray-500">
                          生产：{batch.produceDate}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        召回进度：{batch.recalledQuantity.toLocaleString()} / {batch.quantity.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-neutral-dark mb-3">
                  执行进度
                </h4>
                <ProgressBar
                  value={executionProgress}
                  color={executionProgress === 100 ? 'success' : 'primary'}
                  labelPosition="inside"
                  height={20}
                />
              </div>

              {canApprove && (
                <div className="flex gap-3 pt-2">
                  <button
                    className="btn-primary flex-1 flex items-center justify-center gap-1.5 disabled:opacity-70"
                    onClick={handleApprove}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        处理中...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        同意
                      </>
                    )}
                  </button>
                  <button
                    className="btn-danger flex-1 flex items-center justify-center gap-1.5 disabled:opacity-70"
                    onClick={handleReject}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        处理中...
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        驳回
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApprovalCenter() {
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const computeFilteredRecalls = useMonitorStore((s) => s.computeFilteredRecalls);
  const recalls = useMemo(() => computeFilteredRecalls(), [computeFilteredRecalls, refreshTrigger]);

  const handleActionComplete = () => {
    setRefreshTrigger((t) => t + 1);
  };

  const filteredRecalls = useMemo(() => {
    switch (activeTab) {
      case 'pending':
        return recalls.filter((r) => r.status === 'pending_approval');
      case 'approved':
        return recalls.filter((r) => ['approved', 'executing', 'completed'].includes(r.status));
      case 'all':
      default:
        return recalls;
    }
  }, [activeTab, recalls]);

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'pending', label: '待我审批', count: recalls.filter((r) => r.status === 'pending_approval').length },
    { key: 'approved', label: '我已审批', count: recalls.filter((r) => ['approved', 'executing', 'completed'].includes(r.status)).length },
    { key: 'all', label: '全部召回', count: recalls.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-dark">审批中心</h1>
          <p className="text-gray-500 mt-1">药品召回审批流程管理</p>
        </div>

        <div className="content-card mb-6">
          <div className="flex border-b border-gray-100 px-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={cn(
                  'nav-tab relative px-6 py-4',
                  activeTab === tab.key && 'active'
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'ml-2 px-2 py-0.5 rounded-full text-xs font-medium',
                    activeTab === tab.key
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-gray-100 text-gray-500'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredRecalls.length > 0 ? (
            filteredRecalls.map((recall) => (
              <RecallCard key={recall.id} recall={recall} onActionComplete={handleActionComplete} />
            ))
          ) : (
            <div className="content-card py-16 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无相关召回记录</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
