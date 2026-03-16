// src/app/[slug]/route.ts
// This handles the actual URL redirects: lnkr.io/my-link -> originalUrl
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseDevice, parseBrowser } from '@/lib/utils'

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const { slug } = params

  // Find the link
  const link = await prisma.link.findUnique({
    where: { slug },
  })

  // Not found
  if (!link) {
    return NextResponse.redirect(new URL('/not-found', req.url))
  }

  // Link is paused
  if (!link.isActive) {
    return NextResponse.redirect(new URL('/link-paused', req.url))
  }

  // Link has expired
  if (link.expiresAt && link.expiresAt < new Date()) {
    return NextResponse.redirect(new URL('/link-expired', req.url))
  }

  // Track the click (async, don't block redirect)
  const userAgent = req.headers.get('user-agent') || ''
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ||
    req.headers.get('x-real-ip') || null
  const referer = req.headers.get('referer') || 'Direct'

  // Fire and forget - don't await
  prisma.click.create({
    data: {
      linkId: link.id,
      ip,
      userAgent,
      device: parseDevice(userAgent),
      browser: parseBrowser(userAgent),
      referer: referer === 'Direct' ? 'Direct' : new URL(referer).hostname,
      // country: would use GeoIP here (e.g. Vercel's geo headers)
      country: req.headers.get('x-vercel-ip-country') || null,
      city: req.headers.get('x-vercel-ip-city') || null,
    },
  }).catch(console.error)

  // Redirect to original URL
  return NextResponse.redirect(link.originalUrl, {
    status: 301,
    headers: {
      // Prevent caching so clicks are always tracked
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  })
}
