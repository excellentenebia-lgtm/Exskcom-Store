# Exskcom Store — Production Roadmap

This roadmap preserves the complete approved scope. Build and release in controlled phases; do not load every module on the public homepage.

## Product and business rules
- Owner is the sole initial Super Admin. No public admin registration.
- Owner uploads and controls every marketplace product; affiliates cannot upload products or create storefronts.
- Buyers may purchase without joining the affiliate programme.
- Owner manually sets old price, current price and product-specific affiliate commission rate.
- Discount percentage and savings are calculated by the system. Affiliate commission is based on the actual verified sale price.
- Affiliate attribution uses last-click tracking with a 7-day attribution window.
- Customer referral rewards remain separate from affiliate commissions.
- NGN is the launch currency; design data and reporting for future currencies without promising unsupported payment settlement.
- Product files are private. Downloads require a verified purchase and short-lived signed URLs.
- Product updates preserve existing customer entitlements.
- Paystack payments must be verified server-side and reconciled against webhooks before fulfilment.

## Phase 1 — Foundation and core commerce
- Lightweight mobile-first storefront and product catalogue
- Node.js/Next.js application, TypeScript and Tailwind CSS
- Supabase PostgreSQL, Auth and private Storage
- Customer registration, login, account recovery and customer profile
- Owner-only initial account provisioning
- Product categories, product upload, pricing, discount calculation and publishing states
- Product detail pages, cart and checkout
- Paystack integration, server verification, webhook signature verification and idempotency
- Orders, purchase history, private downloads and digital library
- Basic order emails, receipts and transactional audit events
- Row-level security and database constraints

## Phase 2 — Affiliate and financial operations
- Affiliate registration, owner approval and dashboard
- Product-specific commissions, affiliate links and click attribution
- 7-day last-click attribution, conversion tracking and fraud flags
- Pending/approved commissions, withdrawal requests and owner approvals
- Affiliate leaderboard, bonuses and statements
- Financial ledger, transaction reconciliation, refunds and downloadable invoices
- Customer referral rewards, separate from affiliate commissions

## Phase 3 — Customer experience and merchandising
- Advanced product search and filters
- Wishlist, product comparison and recently viewed products
- Flash sales and countdowns
- Upselling, cross-selling, bundles and related products
- Trending and best-selling products
- Verified reviews, ratings and product Q&A
- Free sample downloads and gift purchases
- Waitlists and product launch announcements
- Customer notification centre, support tickets and status tracking
- Abandoned checkout tracking and recovery reminders
- Social sharing, email marketing, unsubscribe controls and email templates
- Product version history and scheduled publishing
- Customer data export and privacy/cookie preferences

## Phase 4 — Owner operations and growth
- Granular owner-created sub-admin accounts and backend-enforced permissions
- Temporary credentials, forced password change, revocation and account suspension
- Two-factor authentication, login activity, device/session management and security alerts
- Complete audit history for sensitive actions
- Advanced sales, product, conversion and affiliate analytics
- Profit/expense tracking, tax and transaction reports, CSV exports
- Product storage usage, upload failure monitoring and system health dashboard
- Services and portfolio sections
- Owner-controlled AdSense placements on eligible public pages only
- Central store settings and email template management

## Phase 5 — Reliability, security and optimization
- Rate limiting, bot protection and suspicious activity detection
- Emergency maintenance mode
- Database indexes, query optimization and safe public-data caching
- Background jobs for email, notifications, reports and recovery reminders
- Error monitoring and operational alerts
- Automated backups appropriate to the Supabase plan, plus verified restore drills
- SEO metadata, canonical URLs, structured data, robots.txt and sitemap
- Multi-currency data readiness; enable additional checkout currencies only after provider and settlement support are confirmed
- Performance budgets, mobile testing and accessibility checks

## Performance rules
- Server-render public pages and keep client JavaScript minimal.
- Lazy-load dashboard-only and advanced features.
- No autoplay video backgrounds, carousels, heavy animation libraries or unnecessary 3D.
- Use optimized WebP/AVIF assets, lightweight fonts and CSS effects.
- Paginate product listings and analytics.
- Use background processing for slow work.
- Do not store critical business records in localStorage or rely on offline-only state.

## Security and release gates
- Never expose service-role or payment secrets to the browser.
- Enforce authorization in server code and PostgreSQL RLS policies.
- Validate prices and commissions on the server; never trust browser totals.
- Verify Paystack signatures and transaction status server-side.
- Make payment webhooks idempotent.
- Test purchase, refund, download, affiliate attribution and withdrawal flows before live launch.
- Do not claim production readiness until environment setup, database migrations, security policies, tests and deployment checks have passed.

## External configuration still required
- Supabase project and production credentials
- Paystack account and API/webhook credentials
- Vercel project and production domain
- Transactional email provider and sender-domain verification
- AdSense publisher approval and publisher ID, if/when enabled
- Monitoring and backup plan appropriate to selected service tiers
