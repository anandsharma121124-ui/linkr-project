// src/app/api/links/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const updateSchema = z.object({
  title: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
  originalUrl: z.string().url().optional(),
})

// PATCH /api/links/[id] — update a link
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Verify ownership
    const link = await prisma.link.findFirst({
      where: { id: params.id, userId: session.user.id },
    })
    if (!link) return NextResponse.json({ error: 'Link not found' }, { status: 404 })

    const body = await req.json()
    const data = updateSchema.parse(body)

    const updated = await prisma.link.update({
      where: { id: params.id },
      data,
      include: { _count: { select: { clicks: true } } },
    })

    return NextResponse.json({ link: updated })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to update link' }, { status: 500 })
  }
}

// DELETE /api/links/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const link = await prisma.link.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!link) return NextResponse.json({ error: 'Link not found' }, { status: 404 })

  await prisma.link.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}

// GET /api/links/[id] — get link with full analytics
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const link = await prisma.link.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      _count: { select: { clicks: true } },
      clicks: {
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: { country: true, device: true, browser: true, referer: true, createdAt: true },
      },
    },
  })

  if (!link) return NextResponse.json({ error: 'Link not found' }, { status: 404 })
  return NextResponse.json({ link })
}
