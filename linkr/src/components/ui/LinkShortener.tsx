// src/components/ui/LinkShortener.tsx
'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Link2, Copy, Check, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function LinkShortener() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ slug: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const shortDomain = process.env.NEXT_PUBLIC_SHORT_DOMAIN || 'lnkr.io'

  async function handleShorten(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return

    setLoading(true)
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl: url, slug: slug || undefined }),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to create link')
        return
      }

      setResult({ slug: data.link.slug })
      setUrl('')
      setSlug('')
      toast.success('Link created!')
      router.refresh()
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function copyShortUrl() {
    if (!result) return
    navigator.clipboard.writeText(`https://${shortDomain}/${result.slug}`)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Link2 className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm">Shorten a URL</h3>
      </div>

      <form onSubmit={handleShorten} className="flex gap-2">
        <input
          type="url"
          placeholder="https://your-very-long-url.com/with/a/long/path"
          value={url}
          onChange={e => setUrl(e.target.value)}
          required
          className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          type="text"
          placeholder="custom-slug"
          value={slug}
          onChange={e => setSlug(e.target.value)}
          className="w-36 h-9 px-3 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono"
        />
        <button
          type="submit"
          disabled={loading || !url}
          className="h-9 px-4 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
          Shorten
        </button>
      </form>

      {result && (
        <div className="mt-3 flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
          <span className="text-sm font-mono text-green-700 dark:text-green-400 flex-1">
            https://{shortDomain}/{result.slug}
          </span>
          <button
            onClick={copyShortUrl}
            className="flex items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400 hover:text-green-900 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
    </div>
  )
}
