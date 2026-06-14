import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export type TrendDirection = 'up' | 'down' | 'neutral'

export interface StatCardProps {
  title: string
  value: string | number
  icon: ReactNode
  iconBgColor?: string
  iconColor?: string
  trendValue?: string | number
  trendDirection?: TrendDirection
  trendLabel?: string
  className?: string
}

const trendColorClasses: Record<TrendDirection, string> = {
  up: 'text-accent-green',
  down: 'text-accent-red',
  neutral: 'text-neutral-mid',
}

export default function StatCard({
  title,
  value,
  icon,
  iconBgColor = 'bg-primary-100',
  iconColor = 'text-primary-600',
  trendValue,
  trendDirection = 'neutral',
  trendLabel,
  className,
}: StatCardProps) {
  const hasTrend = trendValue !== undefined

  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-card p-5 hover:shadow-card-hover transition-shadow duration-300',
        className
      )}
    >
      <div className="flex items-start">
        <div
          className={cn(
            'flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center',
            iconBgColor,
            iconColor
          )}
        >
          {icon}
        </div>
        <div className="ml-4 flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-mid truncate">{title}</p>
          <p className="mt-1 text-2xl font-bold text-neutral-dark">{value}</p>
          {hasTrend && (
            <div className="mt-2 flex items-center text-xs">
              {trendDirection === 'up' && (
                <TrendingUp className="w-3 h-3 mr-1 text-accent-green" />
              )}
              {trendDirection === 'down' && (
                <TrendingDown className="w-3 h-3 mr-1 text-accent-red" />
              )}
              <span
                className={cn(
                  'font-medium',
                  trendColorClasses[trendDirection]
                )}
              >
                {trendValue}
              </span>
              {trendLabel && (
                <span className="ml-1 text-neutral-mid">{trendLabel}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
