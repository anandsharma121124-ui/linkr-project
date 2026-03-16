// src/lib/stripe.ts
import Stripe from 'stripe'
import { prisma } from './prisma'
import { Plan } from '@prisma/client'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
  typescript: true,
})

export const PLANS = {
  FREE: {
    name: 'Starter',
    price: 0,
    links: 10,
    clicks: 1000,
    features: ['10 short links', '1,000 clicks/month', 'Basic analytics'],
    priceId: null,
  },
  PRO: {
    name: 'Pro',
    price: 19,
    links: 500,
    clicks: 100_000,
    features: ['500 short links', '100K clicks/month', 'Advanced analytics', 'Custom slugs', 'API access'],
    priceId: process.env.STRIPE_PRO_PRICE_ID,
  },
  BUSINESS: {
    name: 'Business',
    price: 79,
    links: Infinity,
    clicks: 1_000_000,
    features: ['Unlimited links', '1M clicks/month', 'Advanced analytics', 'Custom slugs', 'Priority API', '10 team members'],
    priceId: process.env.STRIPE_BUSINESS_PRICE_ID,
  },
} as const

// Get or create Stripe customer
export async function getOrCreateStripeCustomer(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new Error('User not found')

  if (user.stripeCustomerId) return user.stripeCustomerId

  const customer = await stripe.customers.create({
    email: user.email!,
    name: user.name ?? undefined,
    metadata: { userId },
  })

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  })

  return customer.id
}

// Create checkout session
export async function createCheckoutSession(userId: string, priceId: string) {
  const customerId = await getOrCreateStripeCustomer(userId)

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?canceled=true`,
    metadata: { userId },
    subscription_data: { metadata: { userId } },
  })

  return session
}

// Create billing portal session
export async function createPortalSession(userId: string) {
  const customerId = await getOrCreateStripeCustomer(userId)

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
  })

  return session
}

// Map Stripe price ID to plan
export function getPlanFromPriceId(priceId: string): Plan {
  if (priceId === process.env.STRIPE_PRO_PRICE_ID) return Plan.PRO
  if (priceId === process.env.STRIPE_BUSINESS_PRICE_ID) return Plan.BUSINESS
  return Plan.FREE
}

// Check if user is within plan limits
export async function checkPlanLimits(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { _count: { select: { links: true } } },
  })
  if (!user) throw new Error('User not found')

  const plan = PLANS[user.plan]
  const linkCount = user._count.links

  return {
    canCreateLink: linkCount < plan.links,
    linksUsed: linkCount,
    linksLimit: plan.links,
    plan: user.plan,
  }
}
