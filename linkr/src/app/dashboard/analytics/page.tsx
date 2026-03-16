// src/app/dashboard/analytics/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getDaysAgo } from '@/lib/utils'
import { format, eachDayOfInterval } from 'date-fns'
import { AnalyticsCharts } from '@/components/ui/AnalyticsCharts'
import { StatsCard } from '@/components/ui/StatsCard'
import { formatNumber } from '@/lib/utils'

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id

  const startDate = getDaysAgo(30)

  const userLinks = await prisma.link.findMany({
    where: { userId },
    select: { id: true, slug: true },
  })
  const linkIds = userLinks.map(l => l.id)

  if (linkIds.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Analytics</h1>
        <p className="text-muted-foreground text-sm">Create some links to see your analytics.</p>
      </div>
    )
  }

  const clickWhere = { linkId: { in: linkIds }, createdAt: { gte: startDate } }
  const prevWhere = { linkId: { in: linkIds }, createdAt: { gte: getDaysAgo(60), lt: startDate } }

  const [totalClicks, prevClicks, allClicks, byCountry, byDevice, byBrowser, byReferer, topLinks] =
    await Promise.all([
      prisma.click.count({ where: clickWhere }),
      prisma.click.count({ where: prevWhere }),
      prisma.click.findMany({ where: clickWhere, select: { createdAt: true } }),
      prisma.click.groupBy({ by: ['country'], where: clickWhere, _count: true, orderBy: { _count: { country: 'desc' } }, take: 8 }),
      prisma.click.groupBy({ by: ['device'], where: clickWhere, _count: true }),
      prisma.click.groupBy({ by: ['browser'], where: clickWhere, _count: true, orderBy: { _count: { browser: 'desc' } }, take: 5 }),
      prisma.click.groupBy({ by: ['referer'], where: clickWhere, _count: true, orderBy: { _count: { referer: 'desc' } }, take: 6 }),
      prisma.link.findMany({
        where: { userId },
        include: { _count: { select: { clicks: true } } },
        orderBy: { clicks: { _count: 'desc' } },
        take: 5,
      }),
    ])

  // Build daily series
  const interval = eachDayOfInterval({ start: startDate, end: new Date() })
  const clickMap = new Map<string, number>()
  allClicks.forEach(c => {
    const key = format(c.createdAt, 'yyyy-MM-dd')
    clickMap.set(key, (clickMap.get(key) || 0) + 1)
  })
  const clicksByDay = interval.map(date => ({
    date: format(date, 'MMM d'),
    clicks: clickMap.get(format(date, 'yyyy-MM-dd')) || 0,
  }))

  const change = prevClicks === 0 ? 100 : Math.round(((totalClicks - prevClicks) / prevClicks) * 100)

  return (
    <div className="p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Last 30 days</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatsCard label="Total Clicks" value={formatNumber(totalClicks)} change={`${change >= 0 ? '+' : ''}${change}% vs prev 30d`} trend={change >= 0 ? 'up' : 'down'} />
        <StatsCard label="Active Links" value={String(linkIds.length)} change="all time" trend="neutral" />
        <StatsCard label="Top Country" value={byCountry[0]?.country || '—'} change={`${byCountry[0]?._count || 0} clicks`} trend="neutral" />
        <StatsCard label="Top Browser" value={byBrowser[0]?.browser || '—'} change={`${byBrowser[0]?._count || 0} clicks`} trend="neutral" />
      </div>

      <AnalyticsCharts
        clicksByDay={clicksByDay}
        byCountry={byCountry.map(r => ({ country: r.country || 'Unknown', clicks: r._count }))}
        byDevice={byDevice.map(r => ({ device: r.device || 'Unknown', clicks: r._count }))}
        byBrowser={byBrowser.map(r => ({ browser: r.browser || 'Unknown', clicks: r._count }))}
        byReferer={byReferer.map(r => ({ referer: r.referer || 'Direct', clicks: r._count }))}
        topLinks={topLinks.map(l => ({ slug: l.slug, clicks: l._count.clicks }))}
      />
    </div>
  )
}
