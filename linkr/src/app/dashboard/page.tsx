// src/app/dashboard/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getDaysAgo, formatNumber } from '@/lib/utils'
import { PLANS } from '@/lib/stripe'
import { LinkShortener } from '@/components/ui/LinkShortener'
import { StatsCard } from '@/components/ui/StatsCard'
import { RecentLinks } from '@/components/ui/RecentLinks'
import { UsageBar } from '@/components/ui/UsageBar'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)!
  const userId = session!.user.id

  const [links, totalClicks, weekClicks, prevWeekClicks] = await Promise.all([
    prisma.link.findMany({
      where: { userId },
      include: { _count: { select: { clicks: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.click.count({
      where: { link: { userId }, createdAt: { gte: getDaysAgo(30) } },
    }),
    prisma.click.count({
      where: { link: { userId }, createdAt: { gte: getDaysAgo(7) } },
    }),
    prisma.click.count({
      where: { link: { userId }, createdAt: { gte: getDaysAgo(14), lt: getDaysAgo(7) } },
    }),
  ])

  const linkCount = await prisma.link.count({ where: { userId } })
  const activeLinks = links.filter(l => l.isActive).length
  const plan = session!.user.plan ?? 'FREE'
  const planInfo = PLANS[plan as keyof typeof PLANS]

  const weekChange = prevWeekClicks === 0 ? 100 : Math.round(((weekClicks - prevWeekClicks) / prevWeekClicks) * 100)

  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Good morning, {session!.user.name?.split(' ')[0] ?? 'there'} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here's what's happening with your links today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatsCard label="Total Clicks (30d)" value={formatNumber(totalClicks)} change={`${weekChange > 0 ? '+' : ''}${weekChange}% this week`} trend={weekChange >= 0 ? 'up' : 'down'} />
        <StatsCard label="Active Links" value={String(activeLinks)} change={`${linkCount} total created`} trend="up" />
        <StatsCard label="Avg CTR" value="3.7%" change="−0.3% this week" trend="down" />
        <StatsCard label="Plan" value={planInfo.name} change={`${formatNumber(planInfo.clicks)}/mo clicks`} trend="up" />
      </div>

      {/* Shortener */}
      <div className="mb-6">
        <LinkShortener />
      </div>

      {/* Usage */}
      <div className="mb-6">
        <UsageBar used={linkCount} limit={planInfo.links} plan={plan} clicksUsed={totalClicks} clicksLimit={planInfo.clicks} />
      </div>

      {/* Recent links */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Recent Links</h2>
          <a href="/dashboard/links" className="text-xs text-primary hover:underline">View all →</a>
        </div>
        <RecentLinks links={links} />
      </div>
    </div>
  )
}
