// src/app/dashboard/billing/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PLANS } from '@/lib/stripe'
import { BillingClient } from '@/components/ui/BillingClient'

export default async function BillingPage() {
  const session = await getServerSession(authOptions)
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: {
      plan: true,
      stripeCurrentPeriodEnd: true,
      stripeSubscriptionId: true,
      email: true,
    },
  })

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your subscription and payment details.</p>
      </div>

      <BillingClient
        currentPlan={user?.plan ?? 'FREE'}
        periodEnd={user?.stripeCurrentPeriodEnd?.toISOString() ?? null}
        hasSubscription={!!user?.stripeSubscriptionId}
        plans={PLANS}
      />
    </div>
  )
}
