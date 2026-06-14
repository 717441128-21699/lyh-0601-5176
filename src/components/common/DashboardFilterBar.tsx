import { useMemo, useState } from 'react';
import { Filter, MapPin, Pill, CalendarDays, X, ChevronDown, Search } from 'lucide-react';
import { useMonitorStore, DashboardFilters } from '@/store/useMonitorStore';

const allProvinces = [
  { code: '110000', name: '北京市' }, { code: '120000', name: '天津市' }, { code: '130000', name: '河北省' },
  { code: '140000', name: '山西省' }, { code: '150000', name: '内蒙古自治区' }, { code: '210000', name: '辽宁省' },
  { code: '220000', name: '吉林省' }, { code: '230000', name: '黑龙江省' }, { code: '310000', name: '上海市' },
  { code: '320000', name: '江苏省' }, { code: '330000', name: '浙江省' }, { code: '340000', name: '安徽省' },
  { code: '350000', name: '福建省' }, { code: '360000', name: '江西省' }, { code: '370000', name: '山东省' },
  { code: '410000', name: '河南省' }, { code: '420000', name: '湖北省' }, { code: '430000', name: '湖南省' },
  { code: '440000', name: '广东省' }, { code: '450000', name: '广西壮族自治区' }, { code: '460000', name: '海南省' },
  { code: '500000', name: '重庆市' }, { code: '510000', name: '四川省' }, { code: '520000', name: '贵州省' },
  { code: '530000', name: '云南省' }, { code: '540000', name: '西藏自治区' }, { code: '610000', name: '陕西省' },
  { code: '620000', name: '甘肃省' }, { code: '630000', name: '青海省' }, { code: '640000', name: '宁夏回族自治区' },
  { code: '650000', name: '新疆维吾尔自治区' },
];

interface Props {
  className?: string;
}

export default function DashboardFilterBar({ className = '' }: Props) {
  const filters = useMonitorStore((s) => s.dashboardFilters);
  const dataScope = useMonitorStore((s) => s.dataScope);
  const setFilters = useMonitorStore((s) => s.setDashboardFilters);
  const clearFilters = useMonitorStore((s) => s.clearDashboardFilters);
  const drugs = useMonitorStore((s) => s.drugs);

  const [showProvinceDropdown, setShowProvinceDropdown] = useState(false);
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const [drugSearch, setDrugSearch] = useState('');
  const [provinceSearch, setProvinceSearch] = useState('');

  const availableProvinces = useMemo(() => {
    if (!dataScope) return allProvinces;
    if (dataScope.level === 'national') return allProvinces;
    if (dataScope.level === 'provincial') {
      return allProvinces.filter((p) => p.code === dataScope.regionCode);
    }
    if (dataScope.level === 'municipal') {
      return allProvinces.filter((p) =>
        p.code.substring(0, 2) === dataScope.regionCode.substring(0, 2)
      );
    }
    return allProvinces;
  }, [dataScope]);

  const filteredProvinces = useMemo(() => {
    if (!provinceSearch) return availableProvinces;
    return availableProvinces.filter((p) =>
      p.name.includes(provinceSearch)
    );
  }, [availableProvinces, provinceSearch]);

  const filteredDrugs = useMemo(() => {
    const uniqueGeneric = Array.from(
      new Map(drugs.map((d) => [d.genericName, d])).values()
    );
    if (!drugSearch) return uniqueGeneric;
    return uniqueGeneric.filter((d) =>
      d.genericName.includes(drugSearch) || d.tradeName.includes(drugSearch)
    );
  }, [drugs, drugSearch]);

  const hasActiveFilters =
    filters.provinceCode || filters.drugGenericName || filters.startDate || filters.endDate;

  const handleSelectProvince = (code: string, name: string) => {
    if (filters.provinceCode === code) {
      setFilters({ provinceCode: null, provinceName: null });
    } else {
      setFilters({ provinceCode: code, provinceName: name });
    }
    setShowProvinceDropdown(false);
    setProvinceSearch('');
  };

  const handleSelectDrug = (genericName: string) => {
    if (filters.drugGenericName === genericName) {
      setFilters({ drugGenericName: null });
    } else {
      setFilters({ drugGenericName: genericName });
    }
    setShowDrugDropdown(false);
    setDrugSearch('');
  };

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    if (!value) {
      setFilters({ [field]: null } as Partial<DashboardFilters>);
    } else {
      setFilters({ [field]: value } as Partial<DashboardFilters>);
    }
  };

  return (
    <div className={`content-card p-4 mb-5 animate-fade-in ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-neutral-dark">
          <Filter className="w-4 h-4 text-primary-600" />
          <span className="text-sm font-semibold">筛选条件</span>
          {dataScope && (
            <span className="text-xs text-gray-500 ml-2">
              数据范围：
              <span className="font-medium text-primary-700">{dataScope.regionName}</span>
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-gray-500 hover:text-accent-red flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" />
            清除全部
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <label className="block text-xs text-gray-500 mb-1">省份</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <button
              onClick={() => {
                setShowProvinceDropdown(!showProvinceDropdown);
                setShowDrugDropdown(false);
              }}
              className={`w-full pl-9 pr-8 py-2 text-left rounded-lg border text-sm transition-all ${
                filters.provinceCode
                  ? 'border-primary-400 bg-primary-50 text-primary-800 font-medium'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className={filters.provinceCode ? '' : 'text-gray-400'}>
                {filters.provinceName || '选择省份...'}
              </span>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </button>
            {filters.provinceCode && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectProvince('', '');
                }}
                className="absolute right-7 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-200"
              >
                <X className="w-3 h-3 text-gray-500" />
              </button>
            )}
          </div>
          {showProvinceDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 animate-fade-in overflow-hidden">
              <div className="p-2 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索省份..."
                    value={provinceSearch}
                    onChange={(e) => setProvinceSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="max-h-56 overflow-y-auto">
                {filteredProvinces.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-400">无匹配省份</div>
                ) : (
                  filteredProvinces.map((p) => (
                    <div
                      key={p.code}
                      onClick={() => handleSelectProvince(p.code, p.name)}
                      className={`px-3 py-2 text-sm cursor-pointer transition-colors ${
                        filters.provinceCode === p.code
                          ? 'bg-primary-50 text-primary-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {p.name}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="block text-xs text-gray-500 mb-1">药品通用名</label>
          <div className="relative">
            <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <button
              onClick={() => {
                setShowDrugDropdown(!showDrugDropdown);
                setShowProvinceDropdown(false);
              }}
              className={`w-full pl-9 pr-8 py-2 text-left rounded-lg border text-sm transition-all ${
                filters.drugGenericName
                  ? 'border-primary-400 bg-primary-50 text-primary-800 font-medium'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className={filters.drugGenericName ? '' : 'text-gray-400'}>
                {filters.drugGenericName || '选择药品...'}
              </span>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </button>
            {filters.drugGenericName && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectDrug('');
                }}
                className="absolute right-7 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-200"
              >
                <X className="w-3 h-3 text-gray-500" />
              </button>
            )}
          </div>
          {showDrugDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 animate-fade-in overflow-hidden">
              <div className="p-2 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索药品..."
                    value={drugSearch}
                    onChange={(e) => setDrugSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="max-h-56 overflow-y-auto">
                {filteredDrugs.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-400">无匹配药品</div>
                ) : (
                  filteredDrugs.map((d) => (
                    <div
                      key={d.genericName}
                      onClick={() => handleSelectDrug(d.genericName)}
                      className={`px-3 py-2 text-sm cursor-pointer transition-colors ${
                        filters.drugGenericName === d.genericName
                          ? 'bg-primary-50 text-primary-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="font-medium">{d.genericName}</div>
                      <div className="text-xs text-gray-500">{d.tradeName} · {d.category}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">开始日期</label>
          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleDateChange('startDate', e.target.value)}
              className={`w-full pl-9 pr-8 py-2 rounded-lg border text-sm transition-all ${
                filters.startDate
                  ? 'border-primary-400 bg-primary-50 text-primary-800 font-medium'
                  : 'border-gray-200 bg-white hover:border-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500'
              }`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">结束日期</label>
          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleDateChange('endDate', e.target.value)}
              className={`w-full pl-9 pr-8 py-2 rounded-lg border text-sm transition-all ${
                filters.endDate
                  ? 'border-primary-400 bg-primary-50 text-primary-800 font-medium'
                  : 'border-gray-200 bg-white hover:border-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500'
              }`}
            />
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500">已选条件：</span>
          {filters.provinceCode && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
              <MapPin className="w-3 h-3" />
              {filters.provinceName}
              <X
                className="w-3 h-3 cursor-pointer hover:bg-blue-100 rounded"
                onClick={() => setFilters({ provinceCode: null, provinceName: null })}
              />
            </span>
          )}
          {filters.drugGenericName && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full">
              <Pill className="w-3 h-3" />
              {filters.drugGenericName}
              <X
                className="w-3 h-3 cursor-pointer hover:bg-emerald-100 rounded"
                onClick={() => setFilters({ drugGenericName: null })}
              />
            </span>
          )}
          {(filters.startDate || filters.endDate) && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-full">
              <CalendarDays className="w-3 h-3" />
              {filters.startDate || '不限'} 至 {filters.endDate || '不限'}
              <X
                className="w-3 h-3 cursor-pointer hover:bg-amber-100 rounded"
                onClick={() => setFilters({ startDate: null, endDate: null })}
              />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
