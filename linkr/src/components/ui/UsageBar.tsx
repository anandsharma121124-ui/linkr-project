// src/components/ui/UsageBar.tsx
import { cn } from '@/lib/utils'
import { formatNumber } from '@/lib/utils'
import Link from 'next/link'

type Props = {
  used: number
  limit: number
  plan: string
  clicksUsed: number
  clicksLimit: number
}

export function UsageBar({ used, limit, plan, clicksUsed, clicksLimit }: Props) {
  const linkPct = limit === Infinity ? 0 : Math.min(100, Math.round((used / limit) * 100))
  const clickPct = clicksLimit === Infinity ? 0 : Math.min(100, Math.round((clicksUsed / clicksLimit) * 100))

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">Plan Usage</h3>
        <Link href="/dashboard/billing" className="text-xs text-primary hover:underline">
          Manage plan →
        </Link>
      </div>

      <div className="space-y-3">
        {/* Links */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Short links</span>
            <span>{used} / {limit === Infinity ? '∞' : limit}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', linkPct > 80 ? 'bg-destructive' : 'bg-primary')}
              style={{ width: `${linkPct}%` }}
            />
          </div>
        </div>

        {/* Clicks */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Monthly clicks</span>
            <span>{formatNumber(clicksUsed)} / {clicksLimit === Infinity ? '∞' : formatNumber(clicksLimit)}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', clickPct > 80 ? 'bg-amber-500' : 'bg-green-500')}
              style={{ width: `${clickPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
