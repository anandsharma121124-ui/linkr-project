// src/app/not-found.tsx
import Link from 'next/link'
import { Zap } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-primary/10 items-center justify-center mb-4">
          <Zap className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-2">404</h1>
        <p className="text-muted-foreground mb-6">This short link doesn't exist or has been removed.</p>
        <Link href="/" className="h-10 px-5 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 inline-flex items-center transition-colors text-sm">
          Go home →
        </Link>
      </div>
    </div>
  )
}
