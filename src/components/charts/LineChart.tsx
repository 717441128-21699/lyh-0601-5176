import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { cn } from '@/lib/utils'

export interface LineSeries {
  name: string
  data: number[]
  color?: string
  areaStyle?: boolean
  smooth?: boolean
}

export interface LineChartProps {
  xAxisData: string[]
  series: LineSeries[]
  height?: string | number
  className?: string
  showLegend?: boolean
  yAxisName?: string
}

const defaultColors = ['#3d70af', '#27AE60', '#F39C12', '#E74C3C', '#9B59B6', '#1ABC9C']

export default function LineChart({
  xAxisData,
  series,
  height = 300,
  className,
  showLegend = true,
  yAxisName,
}: LineChartProps) {
  const option = useMemo<EChartsOption>(() => {
    const seriesData = series.map((s, index) => {
      const color = s.color || defaultColors[index % defaultColors.length]
      return {
        name: s.name,
        type: 'line' as const,
        data: s.data,
        smooth: s.smooth ?? true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color,
        },
        lineStyle: {
          color,
          width: 2,
        },
        areaStyle: s.areaStyle
          ? {
              color: {
                type: 'linear' as const,
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: color + '40',
                  },
                  {
                    offset: 1,
                    color: color + '05',
                  },
                ],
              },
            }
          : undefined,
      }
    })

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: {
          color: '#374151',
          fontSize: 12,
        },
        padding: [8, 12],
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: '#d1d5db',
            type: 'dashed',
          },
        },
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
      xAxis: {
        type: 'category',
        boundaryGap: false,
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
      },
      yAxis: {
        type: 'value',
        name: yAxisName,
        nameTextStyle: {
          color: '#6b7280',
          fontSize: 11,
        },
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
            type: 'dashed',
          },
        },
      },
      series: seriesData,
    }
  }, [xAxisData, series, showLegend, yAxisName])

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
