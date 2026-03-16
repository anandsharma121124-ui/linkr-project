// src/app/api/settings/api-keys/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { customAlphabet } from 'nanoid'

const genKey = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 32)

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { name } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Name required' }, { status: 400 })

  const count = await prisma.apiKey.count({ where: { userId: session.user.id } })
  if (count >= 5) return NextResponse.json({ error: 'Maximum 5 API keys allowed' }, { status: 403 })

  const apiKey = await prisma.apiKey.create({
    data: { userId: session.user.id, name, key: `sk_live_${genKey()}` },
  })

  return NextResponse.json({ apiKey }, { status: 201 })
}
