// src/components/ui/BillingClient.tsx
'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Check, X, Loader2, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

type PlanKey = 'FREE' | 'PRO' | 'BUSINESS'
type Plans = Record<PlanKey, {
  name: string; price: number; links: number; clicks: number;
  features: string[]; priceId: string | null | undefined
}>

type Props = {
  currentPlan: PlanKey
  periodEnd: string | null
  hasSubscription: boolean
  plans: Plans
}

const PLAN_UNAVAILABLE_FEATURES: Record<PlanKey, string[]> = {
  FREE: ['Custom slugs', 'API access', 'Team members'],
  PRO: ['Team members'],
  BUSINESS: [],
}

export function BillingClient({ currentPlan, periodEnd, hasSubscription, plans }: Props) {
  const [loading, setLoading] = useState<string | null>(null)

  async function handleUpgrade(planKey: PlanKey) {
    const plan = plans[planKey]
    if (!plan.priceId) return
    setLoading(planKey)
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: plan.priceId }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else toast.error(data.error || 'Failed to start checkout')
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  async function handlePortal() {
    setLoading('portal')
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else toast.error('Failed to open billing portal')
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  const planOrder: PlanKey[] = ['FREE', 'PRO', 'BUSINESS']

  return (
    <div>
      {/* Current plan banner */}
      {hasSubscription && periodEnd && (
        <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">
              <Zap className="inline w-3.5 h-3.5 mr-1 text-primary" />
              You're on the <span className="text-primary">{plans[currentPlan].name}</span> plan
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Renews {format(new Date(periodEnd), 'MMMM d, yyyy')}
            </p>
          </div>
          <button
            onClick={handlePortal}
            disabled={loading === 'portal'}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            {loading === 'portal' ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            Manage billing →
          </button>
        </div>
      )}

      {/* Plan cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {planOrder.map(planKey => {
          const plan = plans[planKey]
          const isCurrent = currentPlan === planKey
          const unavailable = PLAN_UNAVAILABLE_FEATURES[planKey]
          const isUpgrade = planOrder.indexOf(planKey) > planOrder.indexOf(currentPlan)

          return (
            <div key={planKey} className={cn(
              'bg-card border rounded-xl p-5 relative flex flex-col',
              isCurrent ? 'border-primary shadow-sm shadow-primary/10' : 'border-border',
              planKey === 'PRO' && !isCurrent ? 'ring-2 ring-primary/30' : ''
            )}>
              {planKey === 'PRO' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wide">
                  Most Popular
                </div>
              )}
              {isCurrent && (
                <div className="absolute -top-3 right-4 bg-green-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wide">
                  Current
                </div>
              )}

              <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{plan.name}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
              </div>

              <ul className="space-y-2 flex-1 mb-5">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs">
                    <Check className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
                {unavailable.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <X className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <button disabled className="w-full h-9 rounded-lg border border-border text-sm font-semibold text-muted-foreground cursor-default bg-muted">
                  Current Plan
                </button>
              ) : isUpgrade ? (
                <button
                  onClick={() => handleUpgrade(planKey)}
                  disabled={!!loading}
                  className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                >
                  {loading === planKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Upgrade to {plan.name}
                </button>
              ) : (
                <button
                  onClick={handlePortal}
                  disabled={!!loading}
                  className="w-full h-9 rounded-lg border border-border text-sm font-semibold hover:bg-muted transition-colors"
                >
                  Downgrade
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
