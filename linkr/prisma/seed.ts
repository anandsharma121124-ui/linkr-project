// prisma/seed.ts
import { PrismaClient, Plan } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create demo user
  const hashedPassword = await bcrypt.hash('password123', 12)

  const user = await prisma.user.upsert({
    where: { email: 'demo@linkr.io' },
    update: {},
    create: {
      email: 'demo@linkr.io',
      name: 'Jane Smith',
      password: hashedPassword,
      plan: Plan.PRO,
      stripeCurrentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  console.log('✅ Created user:', user.email)

  // Create sample links
  const links = [
    { slug: 'product-hunt', originalUrl: 'https://producthunt.com/posts/linkr', title: 'Product Hunt Launch' },
    { slug: 'launch-video', originalUrl: 'https://youtube.com/watch?v=demo', title: 'Launch Video' },
    { slug: 'pricing-page', originalUrl: 'https://linkr.io/pricing', title: 'Pricing Page' },
    { slug: 'docs-api', originalUrl: 'https://docs.linkr.io/api', title: 'API Docs' },
    { slug: 'blog-post', originalUrl: 'https://linkr.io/blog/scaling', title: 'Blog Post' },
  ]

  for (const linkData of links) {
    const link = await prisma.link.upsert({
      where: { slug: linkData.slug },
      update: {},
      create: { ...linkData, userId: user.id },
    })

    // Seed click data for analytics (last 30 days)
    const clickData = []
    for (let d = 0; d < 30; d++) {
      const date = new Date()
      date.setDate(date.getDate() - d)
      const dailyClicks = Math.floor(Math.random() * 200) + 50

      for (let c = 0; c < dailyClicks; c++) {
        const clickDate = new Date(date)
        clickDate.setHours(Math.floor(Math.random() * 24))
        clickDate.setMinutes(Math.floor(Math.random() * 60))

        clickData.push({
          linkId: link.id,
          country: ['US', 'GB', 'DE', 'CA', 'IN', 'FR', 'AU'][Math.floor(Math.random() * 7)],
          device: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)],
          browser: ['Chrome', 'Safari', 'Firefox', 'Edge'][Math.floor(Math.random() * 4)],
          referer: ['direct', 'twitter.com', 'linkedin.com', 'google.com', 'reddit.com'][Math.floor(Math.random() * 5)],
          createdAt: clickDate,
        })
      }
    }

    await prisma.click.createMany({ data: clickData })
    console.log(`✅ Created link: ${linkData.slug} with ${clickData.length} clicks`)
  }

  // Create API key
  await prisma.apiKey.upsert({
    where: { key: 'sk_live_demo_key_12345' },
    update: {},
    create: {
      userId: user.id,
      name: 'Default Key',
      key: 'sk_live_demo_key_12345',
    },
  })

  console.log('✅ Seed complete!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
