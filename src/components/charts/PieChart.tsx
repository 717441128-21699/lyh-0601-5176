import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { cn } from '@/lib/utils'

export interface PieDataItem {
  name: string
  value: number
  color?: string
}

export interface PieChartProps {
  data: PieDataItem[]
  height?: string | number
  className?: string
  showLegend?: boolean
  title?: string
  totalLabel?: string
}

const defaultColors = ['#3d70af', '#27AE60', '#F39C12', '#E74C3C', '#9B59B6', '#1ABC9C', '#34495E', '#95A5A6']

export default function PieChart({
  data,
  height = 300,
  className,
  showLegend = true,
  title,
  totalLabel = '总数',
}: PieChartProps) {
  const total = useMemo(() => {
    return data.reduce((sum, item) => sum + item.value, 0)
  }, [data])

  const option = useMemo<EChartsOption>(() => {
    const pieData = data.map((item, index) => ({
      name: item.name,
      value: item.value,
      itemStyle: {
        color: item.color || defaultColors[index % defaultColors.length],
      },
    }))

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: {
          color: '#374151',
          fontSize: 12,
        },
        padding: [8, 12],
        formatter: (params: any) => {
          const percent = total > 0 ? ((params.value / total) * 100).toFixed(1) : 0
          return `
            <div class="font-medium">${params.name}</div>
            <div>数量：${params.value}</div>
            <div>占比：${percent}%</div>
          `
        },
      },
      legend: showLegend
        ? {
            show: true,
            orient: 'vertical',
            right: '5%',
            top: 'center',
            itemWidth: 12,
            itemHeight: 12,
            textStyle: {
              color: '#6b7280',
              fontSize: 12,
            },
            formatter: (name: string) => {
              const item = data.find((d) => d.name === name)
              if (item) {
                const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                return `${name}  ${percent}%`
              }
              return name
            },
          }
        : undefined,
      title: title
        ? {
            text: title,
            left: 'center',
            top: 10,
            textStyle: {
              fontSize: 14,
              fontWeight: 500,
              color: '#374151',
            },
          }
        : undefined,
      series: [
        {
          name: '数据分布',
          type: 'pie',
          radius: ['50%', '70%'],
          center: showLegend ? ['35%', '50%'] : ['50%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 4,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold',
              color: '#374151',
              formatter: () => '',
            },
          },
          labelLine: {
            show: false,
          },
          data: pieData,
        },
      ],
      graphic: [
        {
          type: 'text',
          left: showLegend ? '35%' : 'center',
          top: '45%',
          style: {
            text: total.toString(),
            textAlign: 'center',
            fill: '#374151',
            fontSize: 24,
            fontWeight: 'bold',
          },
          position: [0, 0],
        },
        {
          type: 'text',
          left: showLegend ? '35%' : 'center',
          top: '55%',
          style: {
            text: totalLabel,
            textAlign: 'center',
            fill: '#6b7280',
            fontSize: 12,
          },
          position: [0, 0],
        },
      ],
    }
  }, [data, total, showLegend, title, totalLabel])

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
