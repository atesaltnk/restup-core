![Rest-Up Core — MULTI-TENANT RESTAURANT PLATFORM — fc8753](.github/readme-cover.svg)

# Rest-Up

Rest-Up is a production-oriented multi-tenant restaurant platform built with Next.js, PostgreSQL, and Neon-ready infrastructure.

It includes:

- A premium public restaurant website
- A protected admin dashboard
- A tenant-aware Postgres schema
- Reservations, ordering, content, inventory, staff, and reporting modules

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS v4
- Drizzle ORM
- Neon PostgreSQL
- Server Actions
- JWT cookie sessions with `jose`

## Product Structure

- Public tenant website routes are served through `src/proxy.ts` (the Next.js 16 successor to `middleware.ts`)
- The visible public URLs stay clean (`/`, `/menu`, `/events`, etc.)
- Those requests are rewritten internally to `/sites/[slug]/...`
- Tenant slug resolution: subdomain (e.g. `client-a.yourdomain.com`, when `TENANT_BASE_DOMAIN` is set) with a safe fallback to `DEFAULT_RESTAURANT_SLUG`
- Admin routes live under `/admin` and require a JWT session cookie
- Protected admin pages live in `src/app/admin/(panel)`

## Included Modules

- Public pages: Home, Menu, About, Reservation, Order Online, Blog, Announcements, Events, Contact (with responsive mobile nav, TR/EN locale switcher)
- Admin pages: Overview, Orders (search + status filter), Reservations (search + status filter), Menu, Inventory, Staff, Reports, Content (full CRUD on posts/announcements/events)
- Database tables:
  - `restaurants`
  - `users`
  - `menu_categories`
  - `menu_items`
  - `orders`
  - `order_items`
  - `reservations`
  - `inventory`
  - `staff`
  - `attendance`
  - `blog_posts`
  - `announcements`
  - `events`
  - `daily_reports`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env values:

```bash
cp .env.example .env.local
```

3. Set these variables:

```env
DATABASE_URL=your_neon_connection_string
SESSION_SECRET=replace_with_a_long_random_secret
DEFAULT_RESTAURANT_SLUG=rest-up-client
NEXT_PUBLIC_APP_URL=http://localhost:3000
TENANT_BASE_DOMAIN=
```

4. Generate and apply the schema:

```bash
npm run db:generate
npm run db:push
```

5. Seed the default tenant:

```bash
npm run db:seed
```

6. Start the app:

```bash
npm run dev
```

`TENANT_BASE_DOMAIN` is optional. Set it only when you want tenant resolution from subdomains such as `client-a.yourdomain.com`. If it is empty, Rest-Up safely falls back to `DEFAULT_RESTAURANT_SLUG`.

## Default Seed Tenant

- Restaurant: `Rest-Up Client`
- Admin email: `owner@restupclient.com`
- Admin password: `restup-admin`

If `DATABASE_URL` is not configured, the app still renders the seeded tenant in read-only preview mode so the product can be reviewed locally before Neon is connected.

## Verification

Validated in this repo with:

- `npm run lint`
- `npm run build`
- `npm run db:generate`

## Notes

- The schema is tenant-aware: operational tables include `restaurant_id`
- Public and admin experiences are intentionally separated
- Database clients are lazily initialized for build safety
- `next.config.ts` pins the Turbopack root to this repo to avoid workspace-root ambiguity
