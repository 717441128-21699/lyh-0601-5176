import { useState, useMemo, useRef } from 'react';
import {
  Upload,
  FileText,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  MessageSquare,
  MapPin,
  ChevronDown,
  ChevronUp,
  Plus,
  FileSpreadsheet,
  File,
  X,
  Pill,
  BarChart3,
  Activity,
  PieChart as PieChartIcon,
} from 'lucide-react';
import PieChart from '@/components/charts/PieChart';
import { batchInspections, traceWorkOrders, reactionTypes } from '@/data/mockData';
import type { BatchInspection, TraceWorkOrder, WorkOrderStatus } from '@/types';

const tabs = [
  { key: 'inspection', label: '检验报告', icon: FileText },
  { key: 'workorder', label: '溯源工单', icon: Activity },
  { key: 'analysis', label: '批号分析', icon: BarChart3 },
];

const statusConfig: Record<WorkOrderStatus, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: '待处理', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  processing: { label: '处理中', className: 'bg-blue-100 text-accent-blue', icon: AlertCircle },
  replied: { label: '已回复', className: 'bg-green-100 text-accent-green', icon: MessageSquare },
  closed: { label: '已关闭', className: 'bg-gray-100 text-gray-600', icon: CheckCircle },
};

export default function Traceability() {
  const [activeTab, setActiveTab] = useState<string>('inspection');
  const [searchBatch, setSearchBatch] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<BatchInspection | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(
      (file) =>
        file.type.includes('excel') ||
        file.type.includes('spreadsheet') ||
        file.type.includes('pdf') ||
        file.name.endsWith('.xlsx') ||
        file.name.endsWith('.xls') ||
        file.name.endsWith('.pdf')
    );
    if (files.length > 0) {
      setUploadedFiles((prev) => [...prev, ...files]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setUploadedFiles((prev) => [...prev, ...files]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleOrderExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const handleSearchBatch = () => {
    const found = batchInspections.find(
      (b) => b.batchNumber.includes(searchBatch) || b.drugName.includes(searchBatch)
    );
    setSelectedBatch(found || null);
  };

  const pieData = useMemo(() => {
    return reactionTypes.slice(0, 6).map((r) => ({
      name: r.type,
      value: r.count,
    }));
  }, []);

  const regionDistribution = useMemo(() => {
    if (!selectedBatch) return [];
    const orders = traceWorkOrders.filter((o) => o.batchNumber === selectedBatch.batchNumber);
    const regions = new Set<string>();
    orders.forEach((o) => o.regions.forEach((r) => regions.add(r)));
    return Array.from(regions);
  }, [selectedBatch]);

  const relatedReportCount = useMemo(() => {
    if (!selectedBatch) return 0;
    return traceWorkOrders
      .filter((o) => o.batchNumber === selectedBatch.batchNumber)
      .reduce((sum, o) => sum + o.relatedReportCount, 0);
  }, [selectedBatch]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-dark">批次溯源</h1>
          <p className="text-gray-500 mt-1">药品批次检验、溯源工单与批号分析管理</p>
        </div>

        <div className="content-card mb-6">
          <div className="flex border-b border-gray-100">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`nav-tab flex items-center gap-2 px-6 py-4 ${
                    activeTab === tab.key ? 'active' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5">
            {activeTab === 'inspection' && (
              <InspectionTab
                isDragging={isDragging}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onFileSelect={handleFileSelect}
                fileInputRef={fileInputRef}
                uploadedFiles={uploadedFiles}
                onRemoveFile={removeFile}
                inspections={batchInspections}
              />
            )}

            {activeTab === 'workorder' && (
              <WorkOrderTab
                orders={traceWorkOrders}
                expandedId={expandedOrderId}
                onToggle={toggleOrderExpand}
              />
            )}

            {activeTab === 'analysis' && (
              <AnalysisTab
                searchBatch={searchBatch}
                onSearchChange={setSearchBatch}
                onSearch={handleSearchBatch}
                selectedBatch={selectedBatch}
                pieData={pieData}
                regionDistribution={regionDistribution}
                relatedReportCount={relatedReportCount}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface InspectionTabProps {
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  uploadedFiles: File[];
  onRemoveFile: (index: number) => void;
  inspections: BatchInspection[];
}

function InspectionTab({
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileSelect,
  fileInputRef,
  uploadedFiles,
  onRemoveFile,
  inspections,
}: InspectionTabProps) {
  return (
    <div className="space-y-6">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".xlsx,.xls,.pdf"
          onChange={onFileSelect}
          className="hidden"
        />
        <div className="flex flex-col items-center">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              isDragging ? 'bg-primary-100' : 'bg-gray-100'
            }`}
          >
            <Upload
              className={`w-8 h-8 ${isDragging ? 'text-primary-600' : 'text-gray-400'}`}
            />
          </div>
          <p className="text-base font-medium text-neutral-dark mb-1">
            拖拽文件到此处，或
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-primary-600 hover:text-primary-700 font-medium ml-1"
            >
              点击上传
            </button>
          </p>
          <p className="text-sm text-gray-400">支持 Excel (.xlsx, .xls) 和 PDF 格式文件</p>
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-neutral-dark">待上传文件</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {file.name.endsWith('.pdf') ? (
                    <FileText className="w-5 h-5 text-red-500" />
                  ) : (
                    <FileSpreadsheet className="w-5 h-5 text-green-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-neutral-dark">{file.name}</p>
                    <p className="text-xs text-gray-400">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveFile(index)}
                  className="p-1 hover:bg-gray-200 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" />
              确认上传
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-dark">已上传报告</h3>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Upload className="w-4 h-4" />
            上传报告
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  药品名称
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  批号
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  生产日期
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  有效期
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  检验结果
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                  上传时间
                </th>
              </tr>
            </thead>
            <tbody>
              {inspections.map((inspection) => (
                <tr
                  key={inspection.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-primary-500" />
                      <span className="text-sm font-medium text-neutral-dark">
                        {inspection.drugName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {inspection.batchNumber}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {inspection.produceDate}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {inspection.expireDate}
                  </td>
                  <td className="py-3 px-4">
                    {inspection.inspectionResult === 'qualified' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-accent-green">
                        <CheckCircle className="w-3 h-3" />
                        合格
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-accent-red">
                        <XCircle className="w-3 h-3" />
                        不合格
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">
                    {inspection.reportDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface WorkOrderTabProps {
  orders: TraceWorkOrder[];
  expandedId: string | null;
  onToggle: (id: string) => void;
}

function WorkOrderTab({ orders, expandedId, onToggle }: WorkOrderTabProps) {
  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const status = statusConfig[order.status];
        const StatusIcon = status.icon;
        const isExpanded = expandedId === order.id;

        return (
          <div
            key={order.id}
            className="content-card hover:shadow-card-hover transition-all duration-300 cursor-pointer"
            onClick={() => onToggle(order.id)}
          >
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-lg font-semibold text-neutral-dark">
                      {order.drugName}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-600">
                      批号: {order.batchNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${status.className}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <AlertCircle className="w-4 h-4 text-accent-orange" />
                      <span className="text-gray-500">不良反应类型:</span>
                      <span className="text-neutral-dark font-medium">
                        {order.relatedReactionType}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="w-4 h-4 text-primary-500" />
                      <span className="text-gray-500">报告数量:</span>
                      <span className="text-neutral-dark font-medium">
                        {order.relatedReportCount} 份
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500">创建时间:</span>
                      <span className="text-neutral-dark">{order.createTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-sm">
                    <MapPin className="w-4 h-4 text-accent-red" />
                    <span className="text-gray-500">涉及地区:</span>
                    <div className="flex flex-wrap gap-1">
                      {order.regions.map((region, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600"
                        >
                          {region}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ml-4 flex items-center">
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
            </div>

            {isExpanded && (
              <div
                className="border-t border-gray-100 p-5 bg-gray-50"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-neutral-dark mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-600" />
                        工单详情
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between py-2 border-b border-gray-50">
                          <span className="text-gray-500">工单编号</span>
                          <span className="text-neutral-dark font-medium">{order.id}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50">
                          <span className="text-gray-500">处理人</span>
                          <span className="text-neutral-dark">{order.handler}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50">
                          <span className="text-gray-500">关联批号</span>
                          <span className="text-neutral-dark">{order.batchNumber}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span className="text-gray-500">不良反应类型</span>
                          <span className="text-accent-orange font-medium">
                            {order.relatedReactionType}
                          </span>
                        </div>
                      </div>
                    </div>

                    {order.enterpriseReply && (
                      <div className="bg-white rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-neutral-dark mb-3 flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-green-500" />
                          企业回复
                        </h4>
                        <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                          <p className="text-sm text-gray-700">{order.enterpriseReply}</p>
                          {order.replyTime && (
                            <p className="text-xs text-gray-400 mt-2 text-right">
                              回复时间: {order.replyTime}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="bg-white rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary-600" />
                        处理记录
                      </h4>
                      <div className="relative">
                        <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gray-200"></div>
                        <div className="space-y-4">
                          <div className="relative pl-8">
                            <div className="absolute left-1 top-1 w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-neutral-dark">
                                  创建工单
                                </span>
                                <span className="text-xs text-gray-400">
                                  {order.createTime}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500">
                                系统自动创建溯源工单
                              </p>
                            </div>
                          </div>
                          {order.status !== 'pending' && (
                            <div className="relative pl-8">
                              <div className="absolute left-1 top-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium text-neutral-dark">
                                    开始处理
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    {order.handler}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500">
                                  已分配至 {order.handler} 处理
                                </p>
                              </div>
                            </div>
                          )}
                          {order.enterpriseReply && (
                            <div className="relative pl-8">
                              <div className="absolute left-1 top-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium text-neutral-dark">
                                    企业回复
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    {order.replyTime}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500">
                                  企业已提交回复说明
                                </p>
                              </div>
                            </div>
                          )}
                          {order.status === 'closed' && (
                            <div className="relative pl-8">
                              <div className="absolute left-1 top-1 w-5 h-5 rounded-full bg-gray-500 flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium text-neutral-dark">
                                    工单关闭
                                  </span>
                                  <span className="text-xs text-gray-400">已完成</span>
                                </div>
                                <p className="text-xs text-gray-500">溯源工单已处理完毕</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-600" />
                        操作
                      </h4>
                      <div className="space-y-3">
                        {order.status === 'pending' && (
                          <>
                            <button className="btn-primary w-full text-sm">开始处理</button>
                            <button className="btn-secondary w-full text-sm">查看详情</button>
                          </>
                        )}
                        {order.status === 'processing' && (
                          <>
                            <button className="btn-primary w-full text-sm">发送企业</button>
                            <button className="btn-secondary w-full text-sm">添加记录</button>
                            <button className="btn-danger w-full text-sm">关闭工单</button>
                          </>
                        )}
                        {order.status === 'replied' && (
                          <>
                            <button className="btn-primary w-full text-sm">审核回复</button>
                            <button className="btn-secondary w-full text-sm">查看详情</button>
                          </>
                        )}
                        {order.status === 'closed' && (
                          <button className="btn-secondary w-full text-sm">查看详情</button>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-gray-100">
                        <h5 className="text-xs font-medium text-gray-500 mb-3">工单信息</h5>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-500">工单编号</span>
                            <span className="text-neutral-dark">{order.id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">批次ID</span>
                            <span className="text-neutral-dark">{order.batchId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">处理人</span>
                            <span className="text-neutral-dark">{order.handler}</span>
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
      })}
    </div>
  );
}

interface AnalysisTabProps {
  searchBatch: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  selectedBatch: BatchInspection | null;
  pieData: { name: string; value: number }[];
  regionDistribution: string[];
  relatedReportCount: number;
}

function AnalysisTab({
  searchBatch,
  onSearchChange,
  onSearch,
  selectedBatch,
  pieData,
  regionDistribution,
  relatedReportCount,
}: AnalysisTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchBatch}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="输入批号或药品名称搜索..."
            className="input-field pl-9 w-full"
          />
        </div>
        <button onClick={onSearch} className="btn-primary flex items-center gap-2">
          <Search className="w-4 h-4" />
          搜索
        </button>
      </div>

      {selectedBatch ? (
        <div className="space-y-6">
          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">批号详情</h3>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">药品名称</p>
                  <p className="text-lg font-semibold text-neutral-dark">
                    {selectedBatch.drugName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">批号</p>
                  <p className="text-lg font-semibold text-primary-600">
                    {selectedBatch.batchNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">生产日期</p>
                  <p className="text-lg font-semibold text-neutral-dark">
                    {selectedBatch.produceDate}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">有效期</p>
                  <p className="text-lg font-semibold text-neutral-dark">
                    {selectedBatch.expireDate}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-gray-100">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">关联不良反应</p>
                      <p className="text-2xl font-bold text-primary-600">
                        {relatedReportCount}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-accent-orange" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">涉及地区</p>
                      <p className="text-2xl font-bold text-accent-orange">
                        {regionDistribution.length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      {selectedBatch.inspectionResult === 'qualified' ? (
                        <CheckCircle className="w-5 h-5 text-accent-green" />
                      ) : (
                        <XCircle className="w-5 h-5 text-accent-red" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">检验结果</p>
                      <p
                        className={`text-xl font-bold ${
                          selectedBatch.inspectionResult === 'qualified'
                            ? 'text-accent-green'
                            : 'text-accent-red'
                        }`}
                      >
                        {selectedBatch.inspectionResult === 'qualified' ? '合格' : '不合格'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {regionDistribution.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <p className="text-sm text-gray-500 mb-3">地区分布</p>
                  <div className="flex flex-wrap gap-2">
                    {regionDistribution.map((region, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 rounded-full text-sm bg-primary-50 text-primary-700"
                      >
                        {region}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  生成溯源工单
                </button>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-semibold text-neutral-dark">
                  不良反应类型分布
                </h3>
              </div>
            </div>
            <div className="p-5">
              <PieChart data={pieData} height={350} showLegend={true} totalLabel="总报告数" />
            </div>
          </div>
        </div>
      ) : (
        <div className="content-card py-16 text-center">
          <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-400 text-lg">请输入批号或药品名称进行搜索</p>
          <p className="text-gray-400 text-sm mt-2">
            支持批号搜索，如: 20260208、20260402
          </p>
        </div>
      )}
    </div>
  );
}
