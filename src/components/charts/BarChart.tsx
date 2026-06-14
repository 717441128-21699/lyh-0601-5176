import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { cn } from '@/lib/utils'

export interface BarDataItem {
  value: number
  itemStyle?: {
    color?: string
  }
}

export interface BarSeries {
  name: string
  data: (number | BarDataItem)[]
  color?: string
}

export interface BarChartProps {
  xAxisData: string[]
  series: BarSeries[]
  height?: string | number
  className?: string
  horizontal?: boolean
  showLegend?: boolean
  gradient?: boolean
  barWidth?: number | string
}

const defaultColors = ['#3d70af', '#27AE60', '#F39C12', '#E74C3C', '#9B59B6', '#1ABC9C']

export default function BarChart({
  xAxisData,
  series,
  height = 300,
  className,
  horizontal = false,
  showLegend = true,
  gradient = false,
  barWidth,
}: BarChartProps) {
  const option = useMemo<EChartsOption>(() => {
    const seriesData = series.map((s, index) => {
      const color = s.color || defaultColors[index % defaultColors.length]
      const itemStyle = gradient
        ? {
            color: {
              type: 'linear' as const,
              x: horizontal ? 1 : 0,
              y: 0,
              x2: horizontal ? 0 : 0,
              y2: horizontal ? 0 : 1,
              colorStops: [
                {
                  offset: 0,
                  color: color,
                },
                {
                  offset: 1,
                  color: color + '60',
                },
              ],
            },
          }
        : {
            color,
            borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0],
          }

      return {
        name: s.name,
        type: 'bar' as const,
        data: s.data,
        barWidth,
        itemStyle,
      }
    })

    const axisConfig = {
      type: 'category' as const,
      data: xAxisData,
      axisLine: {
        lineStyle: {
          color: '#e5e7eb',
        },
      },
      axisLabel: {
        color: '#6b7280',
        fontSize: 11,
      },
      axisTick: {
        show: false,
      },
    }

    const valueAxisConfig = {
      type: 'value' as const,
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#6b7280',
        fontSize: 11,
      },
      splitLine: {
        lineStyle: {
          color: '#f3f4f6',
          type: 'dashed' as const,
        },
      },
    }

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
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
      legend: showLegend
        ? {
            show: true,
            bottom: 0,
            itemWidth: 12,
            itemHeight: 12,
            textStyle: {
              color: '#6b7280',
              fontSize: 12,
            },
          }
        : undefined,
      grid: {
        left: '3%',
        right: '4%',
        bottom: showLegend ? 40 : 10,
        top: 20,
        containLabel: true,
      },
      xAxis: horizontal ? valueAxisConfig : axisConfig,
      yAxis: horizontal ? axisConfig : valueAxisConfig,
      series: seriesData,
    }
  }, [xAxisData, series, horizontal, showLegend, gradient, barWidth])

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ReactECharts
        option={option}
        style={{ height: '100%', width: '100%' }}
        opts={{ renderer: 'svg' }}
      />
    </div>
  )
}
