// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { customAlphabet } from 'nanoid'

// Tailwind class merge
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Generate random short slug (7 chars, URL-safe)
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 7)
export const generateSlug = () => nanoid()

// Validate URL
export function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// Validate slug (alphanumeric + hyphens)
export function isValidSlug(slug: string): boolean {
  return /^[a-zA-Z0-9-_]{2,50}$/.test(slug)
}

// Reserved slugs that can't be used
export const RESERVED_SLUGS = new Set([
  'api', 'auth', 'dashboard', 'login', 'signup', 'admin',
  'billing', 'settings', 'analytics', 'links', 'help', 'about',
  'privacy', 'terms', 'contact', 'blog', 'docs', 'status',
])

// Format large numbers: 24891 -> "24.9K"
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

// Parse User-Agent for device type
export function parseDevice(ua: string): string {
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|windows mobile|windows phone|iemobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

// Parse User-Agent for browser
export function parseBrowser(ua: string): string {
  if (/edg/i.test(ua)) return 'Edge'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/chrome/i.test(ua)) return 'Chrome'
  if (/safari/i.test(ua)) return 'Safari'
  if (/opera|opr/i.test(ua)) return 'Opera'
  return 'Other'
}

// Short domain helper
export function getShortUrl(slug: string): string {
  const domain = process.env.NEXT_PUBLIC_SHORT_DOMAIN || process.env.NEXT_PUBLIC_APP_URL || 'localhost:3000'
  return `${domain}/${slug}`
}

// Date helpers
export function getDaysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(0, 0, 0, 0)
  return d
}
