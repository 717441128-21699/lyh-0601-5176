import { useState, useRef, useCallback, useMemo } from 'react';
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
  Info,
  MapPin,
} from 'lucide-react';
import { useMonitorStore } from '@/store/useMonitorStore';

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

const provinceOptions = [
  { code: '110000', name: '北京市' },
  { code: '310000', name: '上海市' },
  { code: '440000', name: '广东省' },
  { code: '320000', name: '江苏省' },
  { code: '330000', name: '浙江省' },
  { code: '370000', name: '山东省' },
  { code: '410000', name: '河南省' },
  { code: '510000', name: '四川省' },
  { code: '420000', name: '湖北省' },
  { code: '430000', name: '湖南省' },
];

const hospitalOptions = [
  { id: 'h-001', name: '北京协和医院' },
  { id: 'h-002', name: '北京大学第一医院' },
  { id: 'h-003', name: '上海瑞金医院' },
  { id: 'h-004', name: '复旦大学附属中山医院' },
  { id: 'h-005', name: '广东省人民医院' },
  { id: 'h-006', name: '广州市第一人民医院' },
  { id: 'h-007', name: '江苏省人民医院' },
  { id: 'h-008', name: '南京市鼓楼医院' },
  { id: 'h-009', name: '浙江大学医学院附属第一医院' },
  { id: 'h-010', name: '山东大学齐鲁医院' },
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

interface FormData {
  patientAge: string;
  patientGender: '' | 'male' | 'female';
  drugName: string;
  batchNumber: string;
  usage: string;
  dosage: string;
  reactionType: string;
  severity: '' | 'mild' | 'moderate' | 'severe' | 'fatal';
  occurDate: string;
  description: string;
  hospitalName: string;
  hospitalDepartment: string;
  regionCode: string;
  regionName: string;
}

interface FormErrors {
  patientAge?: string;
  patientGender?: string;
  drugName?: string;
  reactionType?: string;
  severity?: string;
  occurDate?: string;
  description?: string;
  hospitalName?: string;
  regionCode?: string;
}

const initialFormData: FormData = {
  patientAge: '',
  patientGender: '',
  drugName: '',
  batchNumber: '',
  usage: '',
  dosage: '',
  reactionType: '',
  severity: '',
  occurDate: '',
  description: '',
  hospitalName: '',
  hospitalDepartment: '',
  regionCode: '',
  regionName: '',
};

export default function DataReport() {
  const [activeTab, setActiveTab] = useState<'form' | 'batch'>('form');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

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
            {activeTab === 'form' ? <ReportForm showToast={showToast} /> : <BatchImport showToast={showToast} />}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ReportFormProps {
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

function ReportForm({ showToast }: ReportFormProps) {
  const store = useMonitorStore();
  const dataScope = useMonitorStore((s) => s.dataScope);
  const drugs = useMonitorStore((s) => s.drugs);
  const addAdverseReaction = useMonitorStore((s) => s.addAdverseReaction);

  const [formData, setFormData] = useState<FormData>(() => {
    const data: FormData = { ...initialFormData };
    if (dataScope?.level === 'provincial') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
    } else if (dataScope?.level === 'municipal') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
    } else if (dataScope?.level === 'hospital') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
      data.hospitalName = dataScope.hospitalName || '';
    }
    return data;
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const regionLocked = useMemo(() => {
    return dataScope && (dataScope.level === 'provincial' || dataScope.level === 'municipal' || dataScope.level === 'hospital');
  }, [dataScope]);

  const hospitalLocked = useMemo(() => {
    return dataScope && dataScope.level === 'hospital';
  }, [dataScope]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'regionCode') {
        const province = provinceOptions.find((p) => p.code === value);
        next.regionName = province?.name || '';
      }
      return next;
    });
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof FormErrors];
        return next;
      });
    }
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

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};
    const today = new Date().toISOString().split('T')[0];

    const age = Number(formData.patientAge);
    if (!formData.patientAge || isNaN(age)) {
      newErrors.patientAge = '请输入患者年龄';
    } else if (age < 1 || age > 120 || !Number.isInteger(age)) {
      newErrors.patientAge = '年龄必须在1-120之间的整数';
    }

    if (!formData.patientGender) {
      newErrors.patientGender = '请选择性别';
    }

    if (!formData.drugName.trim()) {
      newErrors.drugName = '请输入药品名称';
    }

    if (!formData.reactionType) {
      newErrors.reactionType = '请选择不良反应类型';
    }

    if (!formData.severity) {
      newErrors.severity = '请选择严重程度';
    }

    if (!formData.occurDate) {
      newErrors.occurDate = '请选择发生日期';
    } else if (formData.occurDate > today) {
      newErrors.occurDate = '发生日期不能晚于今天';
    }

    if (formData.description.trim().length < 10) {
      newErrors.description = '报告描述至少需要10个字符';
    }

    if (!formData.hospitalName.trim()) {
      newErrors.hospitalName = '请输入医院名称';
    }

    if (!formData.regionCode) {
      newErrors.regionCode = '请选择所属地区';
    }

    return newErrors;
  };

  const getHospitalId = (hospitalName: string): string => {
    const hospital = hospitalOptions.find((h) => h.name === hospitalName);
    if (hospital) return hospital.id;
    if (dataScope?.level === 'hospital' && dataScope.hospitalId) {
      return dataScope.hospitalId;
    }
    return 'h-' + hospitalName.replace(/[^\w]/g, '').slice(0, 6);
  };

  const handleSubmit = async () => {
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('error', '请检查表单填写是否正确');
      return;
    }

    setIsSubmitting(true);

    try {
      const matchedDrug = drugs.find(
        (d) =>
          d.genericName === formData.drugName.trim() ||
          d.tradeName === formData.drugName.trim() ||
          d.genericName.includes(formData.drugName.trim()) ||
          formData.drugName.trim().includes(d.genericName)
      );

      const drugId = matchedDrug?.id || 'drug-' + Date.now().toString(36);
      const hospitalId = getHospitalId(formData.hospitalName.trim());

      await new Promise((resolve) => setTimeout(resolve, 500));

      addAdverseReaction({
        drugId,
        drugName: formData.drugName.trim(),
        hospitalId,
        hospitalName: formData.hospitalName.trim(),
        patientAge: Number(formData.patientAge),
        patientGender: formData.patientGender as 'male' | 'female',
        reactionType: formData.reactionType,
        severity: formData.severity as 'mild' | 'moderate' | 'severe' | 'fatal',
        occurDate: formData.occurDate,
        description: formData.description.trim(),
        regionCode: formData.regionCode,
        regionName: formData.regionName,
        batchNumber: formData.batchNumber.trim() || undefined,
      });

      showToast('success', '报告提交成功！');

      if (formData.severity === 'severe' || formData.severity === 'fatal') {
        setTimeout(() => {
          showToast('info', '报告已提交，系统将自动监测是否触发预警');
        }, 1500);
      }

      handleReset();
    } catch {
      showToast('error', '提交失败，请稍后重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    const data: FormData = { ...initialFormData };
    if (dataScope?.level === 'provincial') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
    } else if (dataScope?.level === 'municipal') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
    } else if (dataScope?.level === 'hospital') {
      data.regionCode = dataScope.regionCode;
      data.regionName = dataScope.regionName;
      data.hospitalName = dataScope.hospitalName || '';
    }
    setFormData(data);
    setErrors({});
    setFiles([]);
  };

  const InputError = ({ message }: { message?: string }) =>
    message ? (
      <div className="flex items-center gap-1 mt-1 text-xs text-accent-red">
        <AlertCircle className="w-3 h-3 flex-shrink-0" />
        <span>{message}</span>
      </div>
    ) : null;

  const inputErrorClass = (hasError: boolean) =>
    hasError ? 'border-accent-red focus:border-accent-red focus:ring-red-100' : '';

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-neutral-dark">患者信息</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              年龄 <span className="text-accent-red">*</span>
            </label>
            <input
              type="number"
              value={formData.patientAge}
              onChange={(e) => handleInputChange('patientAge', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.patientAge)}`}
              placeholder="请输入年龄（1-120）"
              min={1}
              max={120}
            />
            <InputError message={errors.patientAge} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              性别 <span className="text-accent-red">*</span>
            </label>
            <select
              value={formData.patientGender}
              onChange={(e) => handleInputChange('patientGender', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.patientGender)}`}
            >
              <option value="">请选择性别</option>
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
            <InputError message={errors.patientGender} />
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
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              药品名称 <span className="text-accent-red">*</span>
            </label>
            <input
              type="text"
              value={formData.drugName}
              onChange={(e) => handleInputChange('drugName', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.drugName)}`}
              placeholder="请输入药品通用名或商品名"
            />
            <InputError message={errors.drugName} />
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
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              不良反应类型 <span className="text-accent-red">*</span>
            </label>
            <select
              value={formData.reactionType}
              onChange={(e) => handleInputChange('reactionType', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.reactionType)}`}
            >
              <option value="">请选择类型</option>
              {reactionTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <InputError message={errors.reactionType} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              严重程度 <span className="text-accent-red">*</span>
            </label>
            <select
              value={formData.severity}
              onChange={(e) => handleInputChange('severity', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.severity)}`}
            >
              <option value="">请选择严重程度</option>
              {severityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <InputError message={errors.severity} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              发生日期 <span className="text-accent-red">*</span>
            </label>
            <input
              type="date"
              value={formData.occurDate}
              onChange={(e) => handleInputChange('occurDate', e.target.value)}
              className={`input-field ${inputErrorClass(!!errors.occurDate)}`}
              max={new Date().toISOString().split('T')[0]}
            />
            <InputError message={errors.occurDate} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              报告描述 <span className="text-accent-red">*</span>
              <span className="ml-2 text-xs text-gray-400 font-normal">
                至少10个字符，当前 {formData.description.length} 字
              </span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className={`input-field h-24 resize-none ${inputErrorClass(!!errors.description)}`}
              placeholder="请详细描述不良反应情况、症状表现、处理措施等..."
            />
            <InputError message={errors.description} />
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
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              医院名称 <span className="text-accent-red">*</span>
            </label>
            {hospitalLocked ? (
              <div className="input-field bg-gray-50 text-gray-600 cursor-not-allowed">
                {formData.hospitalName}
              </div>
            ) : (
              <select
                value={formData.hospitalName}
                onChange={(e) => handleInputChange('hospitalName', e.target.value)}
                className={`input-field ${inputErrorClass(!!errors.hospitalName)}`}
              >
                <option value="">请选择医院</option>
                {hospitalOptions.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            )}
            <InputError message={errors.hospitalName} />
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              所属地区 <span className="text-accent-red">*</span>
            </label>
            {regionLocked ? (
              <div className="input-field bg-gray-50 text-gray-600 cursor-not-allowed flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                {formData.regionName}
              </div>
            ) : (
              <select
                value={formData.regionCode}
                onChange={(e) => handleInputChange('regionCode', e.target.value)}
                className={`input-field ${inputErrorClass(!!errors.regionCode)}`}
              >
                <option value="">请选择所属地区</option>
                {provinceOptions.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            <InputError message={errors.regionCode} />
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
        <button
          onClick={handleReset}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          重置
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="btn-primary flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              提交中...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              提交
            </>
          )}
        </button>
      </div>
    </div>
  );
}

interface BatchImportProps {
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

function BatchImport({ showToast }: BatchImportProps) {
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

  const handleDownloadTemplate = () => {
    showToast('info', '模板下载已开始');
  };

  const startImport = () => {
    setIsImporting(true);
    setImportProgress(0);

    const interval = setInterval(() => {
      setImportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsImporting(false);
          showToast('success', '导入完成！成功148条，失败2条');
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
        <button
          onClick={handleDownloadTemplate}
          className="btn-primary flex items-center gap-2 active:scale-95 transition-transform"
        >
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
          className="btn-secondary inline-flex items-center gap-2 active:scale-95 transition-transform disabled:opacity-70"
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
