import { useState, useRef, useCallback } from 'react';
import {
  FileText,
  Upload,
  Download,
  Plus,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Trash2,
  User,
  Pill,
  AlertTriangle,
  Building2,
  Paperclip,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';

const reactionTypeOptions = [
  '皮肤及其附件损害',
  '消化系统损害',
  '全身性损害',
  '神经系统损害',
  '呼吸系统损害',
  '心血管系统损害',
  '泌尿系统损害',
  '其他',
];

const severityOptions = [
  { value: 'mild', label: '轻度' },
  { value: 'moderate', label: '中度' },
  { value: 'severe', label: '重度' },
  { value: 'fatal', label: '致死' },
];

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  status: 'uploading' | 'success' | 'error';
  progress: number;
}

interface ImportRecord {
  id: string;
  fileName: string;
  importTime: string;
  totalCount: number;
  successCount: number;
  failCount: number;
  status: 'completed' | 'processing' | 'failed';
  operator: string;
}

const mockImportRecords: ImportRecord[] = [
  {
    id: '1',
    fileName: '不良反应上报_20260615.xlsx',
    importTime: '2026-06-15 10:30:00',
    totalCount: 150,
    successCount: 148,
    failCount: 2,
    status: 'completed',
    operator: '张医生',
  },
  {
    id: '2',
    fileName: '药品不良反应批量导入_20260614.xlsx',
    importTime: '2026-06-14 14:20:00',
    totalCount: 200,
    successCount: 200,
    failCount: 0,
    status: 'completed',
    operator: '李医生',
  },
  {
    id: '3',
    fileName: '季度汇总上报_2026Q2.xlsx',
    importTime: '2026-06-13 09:15:00',
    totalCount: 500,
    successCount: 495,
    failCount: 5,
    status: 'completed',
    operator: '王医生',
  },
  {
    id: '4',
    fileName: '重点监测药品上报.xlsx',
    importTime: '2026-06-12 16:45:00',
    totalCount: 80,
    successCount: 0,
    failCount: 80,
    status: 'failed',
    operator: '赵医生',
  },
  {
    id: '5',
    fileName: '门诊不良反应汇总.xlsx',
    importTime: '2026-06-11 11:00:00',
    totalCount: 120,
    successCount: 118,
    failCount: 2,
    status: 'completed',
    operator: '孙医生',
  },
];

export default function DataReport() {
  const [activeTab, setActiveTab] = useState<'form' | 'batch'>('form');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-7 h-7 text-primary-600" />
            <h1 className="text-2xl font-bold text-neutral-dark">数据上报</h1>
          </div>
          <p className="text-gray-500">药品不良反应数据填报与批量导入</p>
        </div>

        <div className="content-card">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab('form')}
              className={`nav-tab flex items-center gap-2 px-6 py-4 ${activeTab === 'form' ? 'active' : ''}`}
            >
              <FileText className="w-4 h-4" />
              不良反应填报
            </button>
            <button
              onClick={() => setActiveTab('batch')}
              className={`nav-tab flex items-center gap-2 px-6 py-4 ${activeTab === 'batch' ? 'active' : ''}`}
            >
              <Upload className="w-4 h-4" />
              批量导入
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'form' ? <ReportForm /> : <BatchImport />}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportForm() {
  const [formData, setFormData] = useState({
    patientAge: '',
    patientGender: 'male',
    drugName: '',
    batchNumber: '',
    usage: '',
    dosage: '',
    reactionType: '',
    severity: 'mild',
    occurDate: '',
    description: '',
    hospitalName: '',
    hospitalDepartment: '',
  });
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = e.target.files;
    if (newFiles) {
      const uploadedFiles: UploadedFile[] = Array.from(newFiles).map((file, index) => ({
        id: `file-${Date.now()}-${index}`,
        name: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        status: 'uploading',
        progress: 0,
      }));
      setFiles((prev) => [...prev, ...uploadedFiles]);

      uploadedFiles.forEach((f, idx) => {
        setTimeout(() => {
          setFiles((prev) =>
            prev.map((item) =>
              item.id === f.id ? { ...item, status: 'success', progress: 100 } : item
            )
          );
        }, 1000 + idx * 500);
      });
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = () => {
    alert('提交成功！');
  };

  const handleReset = () => {
    setFormData({
      patientAge: '',
      patientGender: 'male',
      drugName: '',
      batchNumber: '',
      usage: '',
      dosage: '',
      reactionType: '',
      severity: 'mild',
      occurDate: '',
      description: '',
      hospitalName: '',
      hospitalDepartment: '',
    });
    setFiles([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">患者信息</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">年龄</label>
            <input
              type="number"
              value={formData.patientAge}
              onChange={(e) => handleInputChange('patientAge', e.target.value)}
              className="input-field"
              placeholder="请输入年龄"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">性别</label>
            <select
              value={formData.patientGender}
              onChange={(e) => handleInputChange('patientGender', e.target.value)}
              className="input-field"
            >
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Pill className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">药品信息</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">药品名称</label>
            <input
              type="text"
              value={formData.drugName}
              onChange={(e) => handleInputChange('drugName', e.target.value)}
              className="input-field"
              placeholder="请输入药品名称"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">批号</label>
            <input
              type="text"
              value={formData.batchNumber}
              onChange={(e) => handleInputChange('batchNumber', e.target.value)}
              className="input-field"
              placeholder="请输入药品批号"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">用法</label>
            <select
              value={formData.usage}
              onChange={(e) => handleInputChange('usage', e.target.value)}
              className="input-field"
            >
              <option value="">请选择用法</option>
              <option value="口服">口服</option>
              <option value="静脉注射">静脉注射</option>
              <option value="肌肉注射">肌肉注射</option>
              <option value="外用">外用</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">用量</label>
            <input
              type="text"
              value={formData.dosage}
              onChange={(e) => handleInputChange('dosage', e.target.value)}
              className="input-field"
              placeholder="请输入用量"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">不良反应信息</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">不良反应类型</label>
            <select
              value={formData.reactionType}
              onChange={(e) => handleInputChange('reactionType', e.target.value)}
              className="input-field"
            >
              <option value="">请选择类型</option>
              {reactionTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">严重程度</label>
            <select
              value={formData.severity}
              onChange={(e) => handleInputChange('severity', e.target.value)}
              className="input-field"
            >
              {severityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">发生时间</label>
            <input
              type="date"
              value={formData.occurDate}
              onChange={(e) => handleInputChange('occurDate', e.target.value)}
              className="input-field"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="input-field h-24 resize-none"
              placeholder="请详细描述不良反应情况..."
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">医院信息</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">医院名称</label>
            <input
              type="text"
              value={formData.hospitalName}
              onChange={(e) => handleInputChange('hospitalName', e.target.value)}
              className="input-field"
              placeholder="请输入医院名称"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">科室</label>
            <input
              type="text"
              value={formData.hospitalDepartment}
              onChange={(e) => handleInputChange('hospitalDepartment', e.target.value)}
              className="input-field"
              placeholder="请输入科室名称"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Paperclip className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">附件上传</h3>
        </div>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 transition-all duration-200"
        >
          <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-1">点击或拖拽文件到此处上传</p>
          <p className="text-gray-400 text-sm">支持 JPG、PNG、PDF 格式，单个文件不超过 10MB</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf"
          onChange={handleFileUpload}
          className="hidden"
        />

        {files.length > 0 && (
          <div className="mt-4 space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-neutral-dark">{file.name}</p>
                    <p className="text-xs text-gray-400">{file.size}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {file.status === 'uploading' && (
                    <span className="text-xs text-primary-600">上传中...</span>
                  )}
                  {file.status === 'success' && (
                    <CheckCircle className="w-5 h-5 text-accent-green" />
                  )}
                  {file.status === 'error' && (
                    <AlertCircle className="w-5 h-5 text-accent-red" />
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 pt-6 flex justify-end gap-3">
        <button onClick={handleReset} className="btn-secondary">
          重置
        </button>
        <button onClick={handleSubmit} className="btn-primary">
          提交
        </button>
      </div>
    </div>
  );
}

function BatchImport() {
  const [isDragging, setIsDragging] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const pageSize = 5;

  const filteredRecords = mockImportRecords.filter(
    (r) =>
      searchText === '' ||
      r.fileName.toLowerCase().includes(searchText.toLowerCase()) ||
      r.operator.toLowerCase().includes(searchText.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRecords.length / pageSize);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      startImport();
    }
  }, []);

  const startImport = () => {
    setIsImporting(true);
    setImportProgress(0);

    const interval = setInterval(() => {
      setImportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsImporting(false);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const getStatusBadge = (status: ImportRecord['status']) => {
    switch (status) {
      case 'completed':
        return (
          <span className="badge-success flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            已完成
          </span>
        );
      case 'processing':
        return (
          <span className="badge-info flex items-center gap-1">
            <Clock className="w-3 h-3" />
            处理中
          </span>
        );
      case 'failed':
        return (
          <span className="badge-danger flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            失败
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-accent-blue" />
            </div>
            <div>
              <p className="text-sm text-gray-500">本次导入</p>
              <p className="text-xl font-bold text-neutral-dark">150 条</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-accent-green" />
            </div>
            <div>
              <p className="text-sm text-gray-500">成功数</p>
              <p className="text-xl font-bold text-accent-green">148 条</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-accent-red" />
            </div>
            <div>
              <p className="text-sm text-gray-500">失败数</p>
              <p className="text-xl font-bold text-accent-red">2 条</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          下载Excel模板
        </button>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400'
        }`}
      >
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            isDragging ? 'bg-primary-100' : 'bg-gray-100'
          }`}
        >
          <Upload
            className={`w-8 h-8 ${isDragging ? 'text-primary-600' : 'text-gray-400'}`}
          />
        </div>
        <h3 className="text-lg font-medium text-neutral-dark mb-2">
          拖拽Excel文件到此处上传
        </h3>
        <p className="text-gray-500 mb-4 text-sm">
          支持 .xlsx、.xls 格式，单次最多导入 1000 条数据
        </p>
        <button
          onClick={startImport}
          disabled={isImporting}
          className="btn-secondary inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          选择文件
        </button>
      </div>

      {isImporting && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-neutral-dark">导入进度</span>
            <span className="text-sm text-primary-600 font-medium">{importProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary-600 to-primary-400 h-2 rounded-full transition-all duration-200"
              style={{ width: `${importProgress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">正在处理第 {Math.floor(importProgress * 1.5)} 条数据...</p>
        </div>
      )}

      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-dark">历史导入记录</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜索文件名、操作人..."
              className="input-field pl-9 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">文件名</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">导入时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">总数</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">成功</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">失败</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作人</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-accent-green" />
                      <span className="text-sm text-neutral-dark font-medium">
                        {record.fileName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.importTime}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.totalCount}</td>
                  <td className="py-3 px-4 text-sm text-accent-green font-medium">
                    {record.successCount}
                  </td>
                  <td className="py-3 px-4 text-sm text-accent-red font-medium">
                    {record.failCount}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.operator}</td>
                  <td className="py-3 px-4">{getStatusBadge(record.status)}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button className="text-sm text-primary-600 hover:text-primary-700">
                        查看详情
                      </button>
                      {record.failCount > 0 && (
                        <button className="text-sm text-accent-red hover:text-red-600">
                          下载错误报告
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-500">
              共 {filteredRecords.length} 条记录
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-primary-600 text-white'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
