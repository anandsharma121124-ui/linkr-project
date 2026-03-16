// src/types/index.ts
import { Plan } from '@prisma/client'

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      plan: Plan
      stripeCurrentPeriodEnd?: Date | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
  }
}

// API response types
export type ApiResponse<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string }

// Link with click count
export type LinkWithStats = {
  id: string
  slug: string
  originalUrl: string
  title: string | null
  isActive: boolean
  createdAt: Date
  _count: { clicks: number }
}

// Analytics data
export type ClicksByDay = {
  date: string
  clicks: number
}

export type AnalyticsData = {
  totalClicks: number
  uniqueClicks: number
  clicksByDay: ClicksByDay[]
  topLinks: { slug: string; clicks: number }[]
  byCountry: { country: string; clicks: number }[]
  byDevice: { device: string; clicks: number }[]
  byBrowser: { browser: string; clicks: number }[]
  byReferer: { referer: string; clicks: number }[]
}

// Plan types
export type PlanKey = 'FREE' | 'PRO' | 'BUSINESS'

export type PlanInfo = {
  name: string
  price: number
  links: number
  clicks: number
  features: string[]
  priceId: string | null | undefined
}
