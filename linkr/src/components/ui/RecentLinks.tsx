// src/components/ui/RecentLinks.tsx
'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Copy, Pause, Play, Trash2, ExternalLink } from 'lucide-react'
import { formatNumber } from '@/lib/utils'
import { cn } from '@/lib/utils'

type Link = {
  id: string
  slug: string
  originalUrl: string
  title: string | null
  isActive: boolean
  createdAt: Date
  _count: { clicks: number }
}

export function RecentLinks({ links: initialLinks }: { links: Link[] }) {
  const router = useRouter()
  const [links, setLinks] = useState(initialLinks)
  const shortDomain = process.env.NEXT_PUBLIC_SHORT_DOMAIN || 'lnkr.io'

  function copyLink(slug: string) {
    navigator.clipboard.writeText(`https://${shortDomain}/${slug}`)
    toast.success('Copied!')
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

  if (links.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground text-sm">
        No links yet. Create your first one above!
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="grid grid-cols-[2fr_3fr_80px_90px_90px_100px] gap-3 px-4 py-2.5 border-b border-border bg-muted/50">
        {['Short URL', 'Original URL', 'Clicks', 'Status', 'Created', 'Actions'].map(h => (
          <span key={h} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{h}</span>
        ))}
      </div>

      {links.map(link => (
        <div key={link.id} className="grid grid-cols-[2fr_3fr_80px_90px_90px_100px] gap-3 px-4 py-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors items-center">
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
            {new Date(link.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>

          <div className="flex items-center gap-1">
            <button onClick={() => copyLink(link.slug)} title="Copy" className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Copy className="w-3.5 h-3.5" />
            </button>
            <a href={link.originalUrl} target="_blank" rel="noopener noreferrer" title="Open" className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button onClick={() => toggleActive(link.id, link.isActive)} title="Toggle" className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              {link.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button onClick={() => deleteLink(link.id)} title="Delete" className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors text-muted-foreground hover:text-red-600">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
