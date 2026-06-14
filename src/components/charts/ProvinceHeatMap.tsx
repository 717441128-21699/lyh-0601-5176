import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface ProvinceMapData {
  code: string;
  name: string;
  value: number;
  severeCount?: number;
  severeRate?: number;
  riskLevel: 'low' | 'medium' | 'high' | 'very_high';
}

export interface ProvinceHeatMapProps {
  data: ProvinceMapData[];
  height?: number;
  className?: string;
}

const riskLevelConfig = {
  low: {
    bg: 'bg-green-100',
    border: 'border-green-300',
    text: 'text-green-700',
    hoverBg: 'hover:bg-green-200',
    label: '低风险',
  },
  medium: {
    bg: 'bg-yellow-100',
    border: 'border-yellow-400',
    text: 'text-yellow-700',
    hoverBg: 'hover:bg-yellow-200',
    label: '中风险',
  },
  high: {
    bg: 'bg-orange-100',
    border: 'border-orange-400',
    text: 'text-orange-700',
    hoverBg: 'hover:bg-orange-200',
    label: '高风险',
  },
  very_high: {
    bg: 'bg-red-100',
    border: 'border-red-500',
    text: 'text-red-700',
    hoverBg: 'hover:bg-red-200',
    label: '极高风险',
  },
};

const provincePositions: Record<string, { row: number; col: number }> = {
  '230000': { row: 0, col: 9 },
  '220000': { row: 1, col: 9 },
  '210000': { row: 2, col: 8 },
  '150000': { row: 2, col: 5 },
  '650000': { row: 2, col: 0 },
  '640000': { row: 3, col: 3 },
  '620000': { row: 3, col: 4 },
  '140000': { row: 3, col: 6 },
  '130000': { row: 3, col: 7 },
  '120000': { row: 3, col: 8 },
  '110000': { row: 3, col: 9 },
  '630000': { row: 4, col: 2 },
  '610000': { row: 4, col: 4 },
  '410000': { row: 4, col: 6 },
  '370000': { row: 4, col: 7 },
  '320000': { row: 4, col: 8 },
  '310000': { row: 4, col: 9 },
  '540000': { row: 5, col: 0 },
  '510000': { row: 5, col: 3 },
  '420000': { row: 5, col: 6 },
  '340000': { row: 5, col: 7 },
  '330000': { row: 5, col: 8 },
  '500000': { row: 6, col: 4 },
  '430000': { row: 6, col: 6 },
  '360000': { row: 6, col: 7 },
  '350000': { row: 6, col: 8 },
  '520000': { row: 7, col: 3 },
  '450000': { row: 7, col: 5 },
  '440000': { row: 7, col: 6 },
  '530000': { row: 8, col: 3 },
  '460000': { row: 8, col: 6 },
  '620001': { row: 7, col: 2 },
};

export default function ProvinceHeatMap({
  data,
  height = 400,
  className,
}: ProvinceHeatMapProps) {
  const navigate = useNavigate();

  const maxValue = useMemo(() => {
    return Math.max(...data.map((d) => d.value), 1);
  }, [data]);

  const handleProvinceClick = (province: ProvinceMapData) => {
    navigate(`/province/${province.code}`);
  };

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <div className="relative w-full h-full flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="grid gap-1.5 p-4" style={{ gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }}>
            {data.map((province) => {
              const config = riskLevelConfig[province.riskLevel];
              const intensity = Math.min(province.value / maxValue, 1);
              
              return (
                <div
                  key={province.code}
                  className={cn(
                    'relative px-2 py-1.5 rounded-md cursor-pointer transition-all duration-200',
                    'border text-center',
                    config.bg,
                    config.border,
                    config.text,
                    config.hoverBg,
                    'hover:shadow-md hover:scale-105',
                    'group'
                  )}
                  style={{
                    opacity: 0.6 + intensity * 0.4,
                  }}
                  onClick={() => handleProvinceClick(province)}
                  title={`${province.name}: ${province.value} 例`}
                >
                  <span className="text-xs font-medium whitespace-nowrap">
                    {province.name.replace(/省|市|自治区|维吾尔自治区|壮族自治区|回族自治区/g, '')}
                  </span>
                  
                  <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl">
                      <div className="font-semibold mb-1">{province.name}</div>
                      <div className="text-gray-300">报告数量: {province.value}</div>
                      {province.severeRate !== undefined && (
                        <div className="text-gray-300">严重率: {province.severeRate}%</div>
                      )}
                      <div className={cn('font-medium', config.text.replace('text-', 'text-'))}>
                        {config.label}
                      </div>
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 py-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100 border border-green-300"></div>
            <span className="text-xs text-gray-600">低风险</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-400"></div>
            <span className="text-xs text-gray-600">中风险</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-orange-100 border border-orange-400"></div>
            <span className="text-xs text-gray-600">高风险</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-100 border border-red-500"></div>
            <span className="text-xs text-gray-600">极高风险</span>
          </div>
        </div>
      </div>
    </div>
  );
}
