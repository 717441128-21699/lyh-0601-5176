import { useState, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  MapPin,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Calendar,
  CheckCircle,
  XCircle,
  Eye,
  AlertCircle,
  CheckCheck,
  Check,
  X,
  TrendingDown,
  Info,
  Package,
} from 'lucide-react';
import { useMonitorStore } from '@/store/useMonitorStore';
import type { Alert, AlertLevel, AlertStatus } from '@/types';

const levelConfig: Record<AlertLevel, { label: string; color: string; bgColor: string; borderColor: string }> = {
  level1: { label: '一级预警', color: 'text-accent-red', bgColor: 'bg-red-50', borderColor: 'border-l-red-500' },
  level2: { label: '二级预警', color: 'text-accent-orange', bgColor: 'bg-orange-50', borderColor: 'border-l-orange-500' },
  level3: { label: '三级预警', color: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-l-yellow-500' },
};

const statusConfig: Record<AlertStatus, { label: string; className: string; icon: typeof AlertCircle }> = {
  pending: { label: '待处理', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  processing: { label: '处理中', className: 'bg-blue-100 text-accent-blue', icon: AlertCircle },
  confirmed: { label: '已确认', className: 'bg-green-100 text-accent-green', icon: CheckCircle },
  resolved: { label: '已解除', className: 'bg-gray-100 text-gray-600', icon: CheckCheck },
  dismissed: { label: '已驳回', className: 'bg-red-100 text-accent-red', icon: XCircle },
};

const tabs = [
  { key: 'all', label: '全部预警', level: null },
  { key: 'level1', label: '一级预警', level: 'level1' as AlertLevel },
  { key: 'level2', label: '二级预警', level: 'level2' as AlertLevel },
  { key: 'level3', label: '三级预警', level: 'level3' as AlertLevel },
];

const statusOptions: { value: AlertStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'confirmed', label: '已确认' },
  { value: 'resolved', label: '已解除' },
  { value: 'dismissed', label: '已驳回' },
];

interface Toast {
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ConfirmDialog {
  open: boolean;
  type: 'recall' | null;
  alertId: string | null;
  alertName?: string;
}

export default function AlertCenter() {
  const user = useMonitorStore((s) => s.user);
  const computeFilteredAlerts = useMonitorStore((s) => s.computeFilteredAlerts);
  const confirmAlert = useMonitorStore((s) => s.confirmAlert);
  const dismissAlert = useMonitorStore((s) => s.dismissAlert);
  const createRecallFromAlert = useMonitorStore((s) => s.createRecallFromAlert);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<AlertStatus | 'all'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({ open: false, type: null, alertId: null });
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handlerName = user?.realName || '系统管理员';

  const showToast = useCallback((type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const allAlerts = useMemo(() => computeFilteredAlerts(), [computeFilteredAlerts, refreshTrigger]);

  const filteredAlerts = useMemo(() => {
    return allAlerts.filter((alert) => {
      const tabMatch = activeTab === 'all' || alert.level === activeTab;
      const statusMatch = statusFilter === 'all' || alert.status === statusFilter;
      const searchMatch =
        searchText === '' ||
        alert.drugName.toLowerCase().includes(searchText.toLowerCase()) ||
        alert.triggerCondition.toLowerCase().includes(searchText.toLowerCase());
      let dateMatch = true;
      if (startDate) {
        dateMatch = dateMatch && alert.triggerTime >= startDate;
      }
      if (endDate) {
        dateMatch = dateMatch && alert.triggerTime <= endDate + ' 23:59:59';
      }
      return tabMatch && statusMatch && searchMatch && dateMatch;
    });
  }, [allAlerts, activeTab, statusFilter, searchText, startDate, endDate]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getAlertCounts = () => {
    return {
      all: allAlerts.length,
      level1: allAlerts.filter((a) => a.level === 'level1').length,
      level2: allAlerts.filter((a) => a.level === 'level2').length,
      level3: allAlerts.filter((a) => a.level === 'level3').length,
    };
  };

  const counts = getAlertCounts();

  const handleConfirmAlert = async (alertId: string) => {
    setActionLoadingId(alertId);
    try {
      await new Promise((r) => setTimeout(r, 500));
      confirmAlert(alertId, handlerName, '经核查情况属实');
      setRefreshTrigger((t) => t + 1);
      showToast('success', '预警已确认');
    } catch {
      showToast('error', '操作失败，请稍后重试');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDismissAlert = async (alertId: string) => {
    setActionLoadingId(alertId);
    try {
      await new Promise((r) => setTimeout(r, 500));
      dismissAlert(alertId, handlerName, '经核查排除异常');
      setRefreshTrigger((t) => t + 1);
      showToast('success', '预警已解除');
    } catch {
      showToast('error', '操作失败，请稍后重试');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCreateRecall = async () => {
    if (!confirmDialog.alertId) return;
    const alertId = confirmDialog.alertId;
    setActionLoadingId(alertId);
    setConfirmDialog({ open: false, type: null, alertId: null });
    try {
      await new Promise((r) => setTimeout(r, 500));
      const result = createRecallFromAlert(alertId, handlerName);
      setRefreshTrigger((t) => t + 1);
      if (result) {
        showToast('success', '召回申请已创建，请前往审批中心查看');
      } else {
        showToast('error', '创建召回申请失败');
      }
    } catch {
      showToast('error', '操作失败，请稍后重试');
    } finally {
      setActionLoadingId(null);
    }
  };

  const openRecallDialog = (alert: Alert) => {
    setConfirmDialog({
      open: true,
      type: 'recall',
      alertId: alert.id,
      alertName: alert.drugName,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {toast && (
        <div className="fixed top-6 right-6 z-50 animate-slide-in">
          <div
            className={`flex items-center gap-3 px-5 py-3 rounded-lg shadow-lg ${
              toast.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : toast.type === 'error'
                ? 'bg-red-50 border border-red-200'
                : 'bg-blue-50 border border-blue-200'
            }`}
          >
            {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-accent-green" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-accent-red" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-accent-blue" />}
            <span
              className={`text-sm font-medium ${
                toast.type === 'success'
                  ? 'text-accent-green'
                  : toast.type === 'error'
                  ? 'text-accent-red'
                  : 'text-accent-blue'
              }`}
            >
              {toast.message}
            </span>
            <button onClick={() => setToast(null)} className="ml-2">
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {confirmDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 animate-dialog-in">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-accent-orange" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-neutral-dark mb-1">确认发起召回</h3>
                  <p className="text-sm text-gray-500">
                    您确定要对 <span className="font-medium text-neutral-dark">{confirmDialog.alertName}</span> 发起召回申请吗？
                  </p>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-100 rounded-lg p-3 mb-4">
                <p className="text-xs text-orange-700 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    召回申请一旦提交，将自动进入审批流程，由医院药剂科、省药监局和国家药监局逐级审批。请确认核查情况属实。
                  </span>
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setConfirmDialog({ open: false, type: null, alertId: null })}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateRecall}
                  className="btn-danger flex items-center gap-2 active:scale-95 transition-transform"
                >
                  <Package className="w-4 h-4" />
                  确认发起召回
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-7 h-7 text-accent-red" />
            <h1 className="text-2xl font-bold text-neutral-dark">预警中心</h1>
          </div>
          <p className="text-gray-500">实时监测药品不良反应预警信息</p>
        </div>

        <div className="content-card mb-6">
          <div className="flex border-b border-gray-100">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`nav-tab flex items-center gap-2 px-6 py-4 ${activeTab === tab.key ? 'active' : ''}`}
              >
                {tab.label}
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${activeTab === tab.key ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'}`}
                >
                  {counts[tab.key as keyof typeof counts]}
                </span>
              </button>
            ))}
          </div>

          <div className="p-5 border-b border-gray-100">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as AlertStatus | 'all')}
                  className="input-field text-sm w-36"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="input-field text-sm w-36"
                  placeholder="开始日期"
                />
                <span className="text-gray-400">至</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-field text-sm w-36"
                  placeholder="结束日期"
                />
              </div>

              <div className="flex-1 flex justify-end">
                <div className="relative w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="搜索药品名称、预警条件..."
                    className="input-field pl-9 text-sm w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-5">
            {filteredAlerts.length === 0 ? (
              <div className="py-16 text-center text-gray-400">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无匹配的预警记录</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    expanded={expandedId === alert.id}
                    onToggle={() => toggleExpand(alert.id)}
                    handlerName={handlerName}
                    actionLoadingId={actionLoadingId}
                    onConfirm={handleConfirmAlert}
                    onDismiss={handleDismissAlert}
                    onRecall={openRecallDialog}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AlertCardProps {
  alert: Alert;
  expanded: boolean;
  onToggle: () => void;
  handlerName: string;
  actionLoadingId: string | null;
  onConfirm: (id: string) => void;
  onDismiss: (id: string) => void;
  onRecall: (alert: Alert) => void;
}

function AlertCard({
  alert,
  expanded,
  onToggle,
  handlerName,
  actionLoadingId,
  onConfirm,
  onDismiss,
  onRecall,
}: AlertCardProps) {
  const level = levelConfig[alert.level];
  const status = statusConfig[alert.status];
  const StatusIcon = status.icon;
  const isLoading = actionLoadingId === alert.id;

  const Spinner = () => (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );

  return (
    <div
      className={`content-card border-l-4 ${level.borderColor} transition-all duration-300 cursor-pointer hover:shadow-card-hover`}
      onClick={onToggle}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-neutral-dark">{alert.drugName}</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${level.bgColor} ${level.color}`}>
                {level.label}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${status.className}`}>
                <StatusIcon className="w-3 h-3" />
                {status.label}
              </span>
            </div>

            <p className="text-gray-600 mb-3 text-sm">{alert.triggerCondition}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>{alert.regionName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>{new Date(alert.triggerTime).toLocaleString('zh-CN')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>相关报告 {alert.relatedReportCount} 份</span>
              </div>
            </div>
          </div>

          <div className="ml-4 flex items-center">
            {expanded ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-5 bg-gray-50" onClick={(e) => e.stopPropagation()}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg p-4 mb-4">
                <h4 className="text-sm font-semibold text-neutral-dark mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-accent-orange" />
                  触发条件详情
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-500">预警条件</span>
                    <span className="text-neutral-dark font-medium">{alert.triggerCondition}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-500">当前数值</span>
                    <span className="text-accent-red font-semibold">{alert.triggerValue}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">预警阈值</span>
                    <span className="text-neutral-dark">{alert.threshold}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4">
                <h4 className="text-sm font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-600" />
                  处置记录
                </h4>
                <div className="relative">
                  <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gray-200"></div>
                  <div className="space-y-4">
                    {alert.disposalRecords.length === 0 ? (
                      <div className="pl-8 text-sm text-gray-400 py-4">暂无处置记录</div>
                    ) : (
                      alert.disposalRecords.map((record, index) => (
                        <div key={record.id} className="relative pl-8">
                          <div
                            className={`absolute left-1 top-1 w-5 h-5 rounded-full flex items-center justify-center ${
                              index === alert.disposalRecords.length - 1
                                ? 'bg-primary-600'
                                : 'bg-gray-300'
                            }`}
                          >
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-neutral-dark">{record.action}</span>
                              <span className="text-xs text-gray-400">{new Date(record.time).toLocaleString('zh-CN')}</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-1">
                              {record.handler} · {record.handlerRole || '未知角色'}
                            </p>
                            <p className="text-sm text-gray-600">{record.comment}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-white rounded-lg p-4">
                <h4 className="text-sm font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary-600" />
                  操作
                </h4>
                <div className="space-y-3">
                  {(alert.status === 'pending' || alert.status === 'processing') && (
                    <>
                      <button
                        onClick={() => onConfirm(alert.id)}
                        disabled={isLoading}
                        className="btn-primary w-full text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
                      >
                        {isLoading ? (
                          <>
                            <Spinner />
                            处理中...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            确认预警
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => onDismiss(alert.id)}
                        disabled={isLoading}
                        className="btn-secondary w-full text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
                      >
                        {isLoading ? (
                          <>
                            <Spinner />
                            处理中...
                          </>
                        ) : (
                          <>
                            <TrendingDown className="w-4 h-4" />
                            解除预警
                          </>
                        )}
                      </button>
                    </>
                  )}
                  {alert.status === 'confirmed' && (
                    <>
                      <button
                        onClick={() => onRecall(alert)}
                        disabled={isLoading}
                        className="btn-danger w-full text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
                      >
                        {isLoading ? (
                          <>
                            <Spinner />
                            处理中...
                          </>
                        ) : (
                          <>
                            <Package className="w-4 h-4" />
                            发起召回
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => onDismiss(alert.id)}
                        disabled={isLoading}
                        className="btn-secondary w-full text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
                      >
                        {isLoading ? (
                          <>
                            <Spinner />
                            处理中...
                          </>
                        ) : (
                          <>
                            <TrendingDown className="w-4 h-4" />
                            解除预警
                          </>
                        )}
                      </button>
                    </>
                  )}
                  {(alert.status === 'resolved' || alert.status === 'dismissed') && (
                    <div className="text-center py-2">
                      <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium ${
                        alert.status === 'resolved'
                          ? 'bg-green-50 text-accent-green'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {alert.status === 'resolved' ? (
                          <CheckCheck className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        {alert.status === 'resolved' ? '预警已解除，处置完成' : '预警已驳回'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <h5 className="text-xs font-medium text-gray-500 mb-3">预警信息</h5>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500">预警编号</span>
                      <span className="text-neutral-dark font-mono">{alert.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">药品ID</span>
                      <span className="text-neutral-dark font-mono">{alert.drugId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">地区编码</span>
                      <span className="text-neutral-dark font-mono">{alert.regionCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">操作人</span>
                      <span className="text-neutral-dark">{handlerName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
