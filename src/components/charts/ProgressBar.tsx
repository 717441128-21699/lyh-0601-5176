import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export type ProgressColor = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export interface ProgressBarProps {
  value: number
  max?: number
  color?: ProgressColor
  showLabel?: boolean
  labelPosition?: 'inside' | 'outside' | 'right'
  height?: number
  className?: string
  animated?: boolean
}

const colorClasses: Record<ProgressColor, string> = {
  primary: 'bg-primary-500',
  success: 'bg-accent-green',
  warning: 'bg-accent-orange',
  danger: 'bg-accent-red',
  info: 'bg-accent-blue',
}

export default function ProgressBar({
  value,
  max = 100,
  color = 'primary',
  showLabel = true,
  labelPosition = 'right',
  height = 8,
  className,
  animated = true,
}: ProgressBarProps) {
  const [displayValue, setDisplayValue] = useState(0)

  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setDisplayValue(percentage)
      }, 50)
      return () => clearTimeout(timer)
    } else {
      setDisplayValue(percentage)
    }
  }, [percentage, animated])

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center w-full">
        <div
          className={cn(
            'relative flex-1 rounded-full bg-neutral-light overflow-hidden',
            labelPosition === 'inside' && 'h-6'
          )}
          style={{ height: labelPosition === 'inside' ? 24 : height }}
        >
          <div
            className={cn(
              'h-full rounded-full transition-all ease-out',
              colorClasses[color],
              animated && 'duration-1000'
            )}
            style={{ width: `${displayValue}%` }}
          />
          {labelPosition === 'inside' && showLabel && (
            <span
              className={cn(
                'absolute inset-0 flex items-center justify-center text-xs font-medium',
                displayValue > 50 ? 'text-white' : 'text-neutral-dark'
              )}
            >
              {percentage.toFixed(0)}%
            </span>
          )}
        </div>
        {labelPosition === 'right' && showLabel && (
          <span className="ml-3 text-sm font-medium text-neutral-dark min-w-12 text-right">
            {percentage.toFixed(0)}%
          </span>
        )}
      </div>
      {labelPosition === 'outside' && showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-neutral-mid">0</span>
          <span className="text-xs font-medium text-neutral-dark">
            {percentage.toFixed(0)}%
          </span>
          <span className="text-xs text-neutral-mid">{max}</span>
        </div>
      )}
    </div>
  )
}
