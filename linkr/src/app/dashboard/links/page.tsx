// src/app/dashboard/links/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { LinkShortener } from '@/components/ui/LinkShortener'
import { LinksTable } from '@/components/ui/LinksTable'

export default async function LinksPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string }
}) {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id
  const page = parseInt(searchParams.page || '1')
  const search = searchParams.search || ''
  const limit = 20

  const where = {
    userId,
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

  return (
    <div className="p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Links</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {total} link{total !== 1 ? 's' : ''} total
        </p>
      </div>

      <div className="mb-6">
        <LinkShortener />
      </div>

      <LinksTable links={links} total={total} page={page} limit={limit} search={search} />
    </div>
  )
}
