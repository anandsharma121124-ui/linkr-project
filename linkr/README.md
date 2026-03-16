# Linkr — Full-Stack URL Shortener SaaS

A production-ready URL shortener built with Next.js 14, Prisma, Stripe, and NextAuth.

---

## 🗂 Project Structure

```
linkr/
├── prisma/
│   ├── schema.prisma          # Database schema (User, Link, Click, ApiKey)
│   └── seed.ts                # Demo data seeder
├── src/
│   ├── app/
│   │   ├── [slug]/route.ts    # ⚡ URL redirect + click tracking
│   │   ├── api/
│   │   │   ├── auth/          # NextAuth + register
│   │   │   ├── links/         # CRUD for links
│   │   │   ├── analytics/     # Analytics aggregation
│   │   │   ├── billing/       # Stripe checkout, portal, webhook
│   │   │   └── settings/      # Profile + API key management
│   │   ├── auth/signin/       # Login / register page
│   │   ├── dashboard/
│   │   │   ├── page.tsx       # Dashboard home
│   │   │   ├── links/         # Links management
│   │   │   ├── analytics/     # Charts & analytics
│   │   │   ├── billing/       # Plan management
│   │   │   └── settings/      # Profile & API keys
│   │   ├── layout.tsx
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   └── Providers.tsx
│   │   └── ui/
│   │       ├── LinkShortener.tsx
│   │       ├── LinksTable.tsx
│   │       ├── RecentLinks.tsx
│   │       ├── AnalyticsCharts.tsx
│   │       ├── BillingClient.tsx
│   │       ├── SettingsClient.tsx
│   │       ├── StatsCard.tsx
│   │       └── UsageBar.tsx
│   ├── lib/
│   │   ├── auth.ts            # NextAuth config
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── stripe.ts          # Stripe helpers + plan config
│   │   └── utils.ts           # Slug gen, URL validation, helpers
│   ├── middleware.ts           # Route protection
│   └── types/index.ts         # TypeScript types
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
└── package.json
```

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd linkr
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

### 3. Set up the database

**Option A: Local PostgreSQL with Docker**
```bash
docker run --name linkr-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=linkr -p 5432:5432 -d postgres
```

**Option B: Free cloud DB**
- [Neon](https://neon.tech) — serverless PostgreSQL, free tier
- [Supabase](https://supabase.com) — PostgreSQL, free tier
- [Railway](https://railway.app) — easy deployment

### 4. Run migrations and seed

```bash
npm run db:push       # Push schema to database
npm run db:seed       # Seed demo user + links
```

### 5. Set up Stripe

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Create products in Stripe Dashboard, then add price IDs to .env.local
# Or use test mode price IDs from: https://dashboard.stripe.com/test/products

# Forward webhooks locally
stripe listen --forward-to localhost:3000/api/billing/webhook
```

### 6. Set up OAuth (optional but recommended)

**Google:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Add `http://localhost:3000/api/auth/callback/google` as redirect URI

**GitHub:**
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Set callback URL: `http://localhost:3000/api/auth/callback/github`

### 7. Run the development server

```bash
npm run dev
# App: http://localhost:3000
# Prisma Studio: npm run db:studio
```

**Demo credentials:** `demo@linkr.io` / `password123`

---

## 🏗 Architecture

### URL Redirects
- Route: `src/app/[slug]/route.ts`
- Handles redirect + async click tracking
- Uses Vercel geo headers (`x-vercel-ip-country`) for country detection
- Returns 301 with `Cache-Control: no-store` to ensure clicks are counted

### Authentication
- Credentials (email/password with bcrypt)
- Google OAuth
- GitHub OAuth
- JWT sessions with plan info attached

### Billing (Stripe)
Three plans: **Free** ($0) → **Pro** ($19/mo) → **Business** ($79/mo)

Webhook events handled:
- `checkout.session.completed` — upgrade user plan
- `invoice.payment_succeeded` — renew subscription period
- `customer.subscription.deleted` — downgrade to free
- `customer.subscription.updated` — handle plan changes

### Analytics
Click data stored per-request with: country, city, device, browser, OS, referrer, user agent.
Aggregated server-side with Prisma `groupBy` queries.

---

## 🚢 Deployment (Vercel + Railway)

### Database (Railway)
```bash
# 1. Create PostgreSQL on Railway
# 2. Copy DATABASE_URL to Vercel env vars
```

### App (Vercel)
```bash
npm i -g vercel
vercel

# Set all env vars in Vercel Dashboard > Settings > Environment Variables
# Important: set NEXTAUTH_URL to your production domain
```

### Stripe Webhooks (Production)
1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/billing/webhook`
3. Select events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.deleted`, `customer.subscription.updated`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

---

## 🔌 REST API

The app exposes a REST API usable with API keys.

```bash
# List links
GET /api/links
Authorization: Bearer sk_live_...

# Create link
POST /api/links
{ "originalUrl": "https://example.com", "slug": "my-link" }

# Delete link
DELETE /api/links/:id

# Analytics
GET /api/analytics?days=30
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL (Prisma ORM) |
| Auth | NextAuth.js v4 |
| Billing | Stripe |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Notifications | Sonner |
| Deployment | Vercel + Railway |

---

## 📈 Scaling Notes

- **Redirects**: Move to Edge middleware for ~50ms global redirects
- **Analytics**: Replace PostgreSQL click storage with ClickHouse or Tinybird for 100M+ events
- **Rate limiting**: Add Upstash Redis for API rate limiting
- **Caching**: Cache analytics queries with Redis (TTL: 5 min)
- **CDN**: Put Cloudflare in front for DDoS protection and caching
