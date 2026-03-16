// src/app/api/links/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { checkPlanLimits } from '@/lib/stripe'
import { generateSlug, isValidUrl, isValidSlug, RESERVED_SLUGS } from '@/lib/utils'

const createLinkSchema = z.object({
  originalUrl: z.string().url('Please enter a valid URL'),
  slug: z.string().optional(),
  title: z.string().max(100).optional(),
})

// GET /api/links — list user's links
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const search = searchParams.get('search') || ''

  const where = {
    userId: session.user.id,
    ...(search && {
      OR: [
        { slug: { contains: search, mode: 'insensitive' as const } },
        { originalUrl: { contains: search, mode: 'insensitive' as const } },
        { title: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  }

  const [links, total] = await Promise.all([
    prisma.link.findMany({
      where,
      include: { _count: { select: { clicks: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.link.count({ where }),
  ])

  return NextResponse.json({ links, total, page, limit })
}

// POST /api/links — create a link
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { originalUrl, slug: customSlug, title } = createLinkSchema.parse(body)

    // Check plan limits
    const limits = await checkPlanLimits(session.user.id)
    if (!limits.canCreateLink) {
      return NextResponse.json(
        { error: `You've reached your plan limit of ${limits.linksLimit} links. Please upgrade.` },
        { status: 403 }
      )
    }

    // Handle custom slug
    let slug = customSlug?.toLowerCase().trim()

    if (slug) {
      // Validate custom slug (Pro+ only)
      if (session.user.plan === 'FREE') {
        return NextResponse.json({ error: 'Custom slugs require a Pro plan' }, { status: 403 })
      }
      if (!isValidSlug(slug)) {
        return NextResponse.json({ error: 'Slug must be 2-50 alphanumeric characters, hyphens, or underscores' }, { status: 400 })
      }
      if (RESERVED_SLUGS.has(slug)) {
        return NextResponse.json({ error: 'This slug is reserved' }, { status: 400 })
      }
      const existing = await prisma.link.findUnique({ where: { slug } })
      if (existing) {
        return NextResponse.json({ error: 'This slug is already taken' }, { status: 409 })
      }
    } else {
      // Generate unique slug
      let attempts = 0
      do {
        slug = generateSlug()
        const existing = await prisma.link.findUnique({ where: { slug } })
        if (!existing) break
        attempts++
      } while (attempts < 5)
    }

    const link = await prisma.link.create({
      data: {
        slug: slug!,
        originalUrl,
        title: title || null,
        userId: session.user.id,
      },
      include: { _count: { select: { clicks: true } } },
    })

    return NextResponse.json({ link }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Create link error:', error)
    return NextResponse.json({ error: 'Failed to create link' }, { status: 500 })
  }
}
