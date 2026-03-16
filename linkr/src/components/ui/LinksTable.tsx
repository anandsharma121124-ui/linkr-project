// src/components/ui/LinksTable.tsx
'use client'
import { useState, useTransition } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { toast } from 'sonner'
import { Copy, Pause, Play, Trash2, ExternalLink, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatNumber, cn } from '@/lib/utils'

type Link = {
  id: string
  slug: string
  originalUrl: string
  title: string | null
  isActive: boolean
  createdAt: Date
  _count: { clicks: number }
}

type Props = {
  links: Link[]
  total: number
  page: number
  limit: number
  search: string
}

export function LinksTable({ links: initialLinks, total, page, limit, search: initialSearch }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [links, setLinks] = useState(initialLinks)
  const [search, setSearch] = useState(initialSearch)
  const [isPending, startTransition] = useTransition()
  const shortDomain = process.env.NEXT_PUBLIC_SHORT_DOMAIN || 'lnkr.io'
  const totalPages = Math.ceil(total / limit)

  function handleSearch(value: string) {
    setSearch(value)
    startTransition(() => {
      const params = new URLSearchParams()
      if (value) params.set('search', value)
      params.set('page', '1')
      router.push(`${pathname}?${params.toString()}`)
    })
  }

  function goToPage(p: number) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    params.set('page', String(p))
    router.push(`${pathname}?${params.toString()}`)
  }

  function copyLink(slug: string) {
    navigator.clipboard.writeText(`https://${shortDomain}/${slug}`)
    toast.success('Copied to clipboard!')
  }

  async function toggleActive(id: string, current: boolean) {
    const res = await fetch(`/api/links/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) {
      setLinks(prev => prev.map(l => l.id === id ? { ...l, isActive: !current } : l))
      toast.success(current ? 'Link paused' : 'Link activated')
    }
  }

  async function deleteLink(id: string) {
    if (!confirm('Delete this link? All click data will be lost.')) return
    const res = await fetch(`/api/links/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setLinks(prev => prev.filter(l => l.id !== id))
      toast.success('Link deleted')
      router.refresh()
    }
  }

  return (
    <div>
      {/* Search bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search links..."
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        {isPending && <span className="text-xs text-muted-foreground">Searching...</span>}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-[2fr_3fr_80px_90px_90px_120px] gap-3 px-4 py-2.5 border-b border-border bg-muted/50">
          {['Short URL', 'Original URL', 'Clicks', 'Status', 'Created', 'Actions'].map(h => (
            <span key={h} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{h}</span>
          ))}
        </div>

        {links.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            {search ? `No links matching "${search}"` : 'No links yet. Create your first one!'}
          </div>
        ) : links.map(link => (
          <div key={link.id} className="grid grid-cols-[2fr_3fr_80px_90px_90px_120px] gap-3 px-4 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors items-center">
            <div className="min-w-0">
              <span className="font-mono text-xs text-primary font-medium truncate block">
                {shortDomain}/{link.slug}
              </span>
              {link.title && <span className="text-[10px] text-muted-foreground truncate block">{link.title}</span>}
            </div>

            <span className="text-xs text-muted-foreground truncate">{link.originalUrl}</span>
            <span className="text-sm font-semibold">{formatNumber(link._count.clicks)}</span>

            <span>
              <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full',
                link.isActive
                  ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
              )}>
                {link.isActive ? '● Active' : '⏸ Paused'}
              </span>
            </span>

            <span className="text-xs text-muted-foreground">
              {new Date(link.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>

            <div className="flex items-center gap-1">
              <button onClick={() => copyLink(link.slug)} title="Copy" className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <Copy className="w-3.5 h-3.5" />
              </button>
              <a href={link.originalUrl} target="_blank" rel="noopener" title="Open" className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button onClick={() => toggleActive(link.id, link.isActive)} title="Toggle" className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                {link.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => deleteLink(link.id)} title="Delete" className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-950/50 text-muted-foreground hover:text-red-600 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-muted-foreground">
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
          </span>
          <div className="flex items-center gap-1">
            <button onClick={() => goToPage(page - 1)} disabled={page === 1}
              className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => goToPage(p)}
                className={cn('w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                  p === page ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted'
                )}>
                {p}
              </button>
            ))}
            <button onClick={() => goToPage(page + 1)} disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
