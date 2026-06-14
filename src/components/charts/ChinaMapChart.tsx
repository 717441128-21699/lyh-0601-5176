import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { cn } from '@/lib/utils'

export interface ProvinceData {
  name: string
  value: number
  riskLevel?: 'low' | 'medium' | 'high' | 'very_high'
}

export interface ChinaMapChartProps {
  provinces: ProvinceData[]
  onProvinceClick?: (province: ProvinceData) => void
  height?: string | number
  className?: string
}

const riskColors: Record<string, string> = {
  low: '#27AE60',
  medium: '#F39C12',
  high: '#E67E22',
  very_high: '#E74C3C',
}

const riskLabels: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  very_high: '极高风险',
}

export default function ChinaMapChart({
  provinces,
  onProvinceClick,
  height = 400,
  className,
}: ChinaMapChartProps) {
  const option = useMemo<EChartsOption>(() => {
    const data = provinces.map((p) => ({
      name: p.name,
      value: p.value,
      itemStyle: p.riskLevel
        ? {
            areaColor: riskColors[p.riskLevel],
          }
        : undefined,
    }))

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const province = provinces.find((p) => p.name === params.name)
          if (!province) return params.name
          const riskLabel = province.riskLevel
            ? riskLabels[province.riskLevel]
            : ''
          return `
            <div class="font-medium">${params.name}</div>
            <div>报告数量：${params.value ?? 0}</div>
            ${riskLabel ? `<div>风险等级：${riskLabel}</div>` : ''}
          `
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: {
          color: '#374151',
          fontSize: 12,
        },
        padding: [8, 12],
      },
      visualMap: {
        show: false,
        min: 0,
        max: Math.max(...provinces.map((p) => p.value), 100),
        inRange: {
          color: ['#e8f5e9', '#c8e6c9', '#a5d6a7', '#81c784', '#66bb6a'],
        },
      },
      series: [
        {
          name: '数据分布',
          type: 'map',
          map: 'china',
          roam: true,
          scaleLimit: {
            min: 0.8,
            max: 3,
          },
          label: {
            show: false,
            fontSize: 10,
            color: '#374151',
          },
          emphasis: {
            label: {
              show: true,
              color: '#fff',
              fontSize: 12,
              fontWeight: 'bold',
            },
            itemStyle: {
              areaColor: '#3d70af',
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1,
          },
          data,
        },
      ],
    }
  }, [provinces])

  const handleClick = (params: any) => {
    if (onProvinceClick && params.name) {
      const province = provinces.find((p) => p.name === params.name)
      if (province) {
        onProvinceClick(province)
      }
    }
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ReactECharts
        option={option}
        style={{ height: '100%', width: '100%' }}
        opts={{ renderer: 'svg' }}
        onEvents={{
          click: handleClick,
        }}
      />
    </div>
  )
}
