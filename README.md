# Exskcom Store

A lightweight, online-first digital products marketplace.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, Auth, private Storage)
- Paystack (server-side payment verification)
- Vercel deployment

## Requirements
- Node.js 20.9+
- A Supabase project
- Paystack account and API keys for live payments

## Local development
1. Copy `.env.example` to `.env.local`.
2. Fill in the Supabase project URL and anon key.
3. Install dependencies with `npm install`.
4. Start with `npm run dev`.

The public storefront is designed to render primarily on the server. Dashboard features should be loaded only in the relevant dashboard routes. Do not put secrets in `NEXT_PUBLIC_*` variables.

## Important
This is the initial application foundation. Payment processing, privileged owner provisioning, storage policies, and production integrations must be configured and tested before accepting real orders.