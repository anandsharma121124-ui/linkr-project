// src/components/ui/StatsCard.tsx
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

type Props = {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
}

export function StatsCard({ label, value, change, trend }: Props) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-bold tracking-tight mb-1">{value}</p>
      <div className={cn('flex items-center gap-1 text-xs font-medium',
        trend === 'up' ? 'text-green-600 dark:text-green-400' :
        trend === 'down' ? 'text-red-500' : 'text-muted-foreground'
      )}>
        {trend === 'up' && <TrendingUp className="w-3 h-3" />}
        {trend === 'down' && <TrendingDown className="w-3 h-3" />}
        {change}
      </div>
    </div>
  )
}
