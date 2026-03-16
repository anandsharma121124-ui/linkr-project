// src/app/api/analytics/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getDaysAgo } from '@/lib/utils'
import { format, eachDayOfInterval, subDays } from 'date-fns'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const days = parseInt(searchParams.get('days') || '30')
  const linkId = searchParams.get('linkId') // optional filter by link

  const startDate = getDaysAgo(days)

  // Get user's link IDs
  const userLinks = await prisma.link.findMany({
    where: { userId: session.user.id },
    select: { id: true, slug: true },
  })
  const linkIds = userLinks.map((l) => l.id)

  if (linkIds.length === 0) {
    return NextResponse.json({
      totalClicks: 0,
      clicksByDay: [],
      topLinks: [],
      byCountry: [],
      byDevice: [],
      byBrowser: [],
      byReferer: [],
    })
  }

  const clickWhere = {
    linkId: linkId ? linkId : { in: linkIds },
    createdAt: { gte: startDate },
  }

  // Parallel analytics queries
  const [totalClicks, clicksByDay, byCountry, byDevice, byBrowser, byReferer, topLinks] =
    await Promise.all([
      // Total clicks
      prisma.click.count({ where: clickWhere }),

      // Clicks per day
      prisma.click.findMany({
        where: clickWhere,
        select: { createdAt: true },
        orderBy: { createdAt: 'asc' },
      }),

      // By country
      prisma.click.groupBy({
        by: ['country'],
        where: clickWhere,
        _count: true,
        orderBy: { _count: { country: 'desc' } },
        take: 10,
      }),

      // By device
      prisma.click.groupBy({
        by: ['device'],
        where: clickWhere,
        _count: true,
      }),

      // By browser
      prisma.click.groupBy({
        by: ['browser'],
        where: clickWhere,
        _count: true,
        orderBy: { _count: { browser: 'desc' } },
        take: 5,
      }),

      // By referer
      prisma.click.groupBy({
        by: ['referer'],
        where: clickWhere,
        _count: true,
        orderBy: { _count: { referer: 'desc' } },
        take: 8,
      }),

      // Top links by clicks
      prisma.link.findMany({
        where: { userId: session.user.id },
        include: { _count: { select: { clicks: true } } },
        orderBy: { clicks: { _count: 'desc' } },
        take: 5,
      }),
    ])

  // Build day-by-day series (fill gaps with 0)
  const interval = eachDayOfInterval({ start: startDate, end: new Date() })
  const clickMap = new Map<string, number>()
  clicksByDay.forEach((c) => {
    const key = format(c.createdAt, 'yyyy-MM-dd')
    clickMap.set(key, (clickMap.get(key) || 0) + 1)
  })
  const clickSeries = interval.map((date) => ({
    date: format(date, 'MMM d'),
    clicks: clickMap.get(format(date, 'yyyy-MM-dd')) || 0,
  }))

  return NextResponse.json({
    totalClicks,
    clicksByDay: clickSeries,
    byCountry: byCountry.map((r) => ({ country: r.country || 'Unknown', clicks: r._count })),
    byDevice: byDevice.map((r) => ({ device: r.device || 'Unknown', clicks: r._count })),
    byBrowser: byBrowser.map((r) => ({ browser: r.browser || 'Unknown', clicks: r._count })),
    byReferer: byReferer.map((r) => ({ referer: r.referer || 'Direct', clicks: r._count })),
    topLinks: topLinks.map((l) => ({ slug: l.slug, title: l.title, clicks: l._count.clicks })),
  })
}
