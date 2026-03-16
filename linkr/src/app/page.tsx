// src/app/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Zap, BarChart2, Link2, Shield } from 'lucide-react'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="h-14 border-b border-border flex items-center px-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-lg">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          Linkr
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/auth/signin" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
          <Link href="/auth/signin" className="h-8 px-4 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 flex items-center transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Zap className="w-3 h-3" /> Now with advanced analytics
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-4 leading-tight">
          Shorten, share, and<br />
          <span className="text-primary">track every click</span>
        </h1>
        <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
          Linkr gives you powerful link management with real-time analytics, custom slugs, and team collaboration — all in one place.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/auth/signin" className="h-11 px-6 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 flex items-center transition-colors">
            Start for free →
          </Link>
          <Link href="/auth/signin" className="h-11 px-6 border border-border font-semibold rounded-xl hover:bg-muted flex items-center transition-colors text-sm">
            View demo
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-6 pb-20 grid grid-cols-3 gap-6">
        {[
          { icon: Link2, title: 'Smart Short Links', desc: 'Create branded short links with custom slugs. Password protection and expiry dates included.' },
          { icon: BarChart2, title: 'Deep Analytics', desc: 'Track clicks by country, device, browser, and referrer. Real-time charts and trends.' },
          { icon: Shield, title: 'Secure & Reliable', desc: '99.9% uptime with edge-based redirects. Enterprise-grade security for all plans.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-card border border-border rounded-xl p-5">
            <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-semibold mb-1.5">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
