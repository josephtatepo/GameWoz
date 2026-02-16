# GameWoz - Social Network for Builders

## Overview
GameWoz is a brutalist-styled social network for builders featuring neighborhoods, posts, direct messaging, notifications, wallet/credits system, and bounties. Full-stack application with Supabase PostgreSQL, Express backend, and React frontend with Supabase OAuth authentication.

## Recent Changes
- **Feb 16, 2026**: Migrated to Supabase
  - Database: Supabase PostgreSQL via connection pooler (replaces Replit built-in)
  - Auth: Supabase OAuth with social login (Google, Apple, X/Twitter, Discord)
  - Replaced Passport.js session auth with Supabase JWT verification middleware
  - Added supabaseId (UUID) to users table for linking Supabase auth users
  - All API calls use Bearer token auth instead of cookies
  - Auto-creates app user on first OAuth login via /api/auth/me
  - drizzle.config.ts uses DATABASE_URL - override with `DATABASE_URL="$SUPABASE_DATABASE_URL"` when running db:push
  - Password field in connection string requires URL-encoding (# -> %23)
- **Feb 14, 2026**: Full-stack conversion from frontend prototype
  - PostgreSQL database with Drizzle ORM
  - Express API with auth, rate limiting
  - Gemini AI content moderation (safety scoring)
  - Soft-delete pattern for users and posts
  - All frontend pages wired to real API endpoints
  - TanStack Query for data fetching with cache invalidation

## Architecture

### Stack
- **Frontend**: React + Vite, TanStack Query, wouter routing, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Supabase JWT auth middleware
- **Database**: Supabase PostgreSQL with Drizzle ORM (via pooler)
- **Auth**: Supabase OAuth (Google, Apple, X/Twitter, Discord)
- **AI**: Gemini 2.5 Flash via Replit AI Integrations for content moderation

### Key Files
- `shared/schema.ts` - Database schema and Zod validation schemas
- `server/routes.ts` - API endpoints with JWT auth, rate limiting
- `server/storage.ts` - Database CRUD operations
- `server/supabase.ts` - Supabase client and JWT auth middleware
- `server/db.ts` - Drizzle database connection with URL encoding fix
- `server/ai-moderation.ts` - Gemini AI content safety scoring
- `client/src/lib/auth.tsx` - Supabase auth context provider
- `client/src/lib/supabase.ts` - Supabase client initialization
- `client/src/lib/queryClient.ts` - API helpers with Bearer token auth
- `client/src/pages/onboarding.tsx` - Social login buttons
- `client/src/pages/` - All page components

### Database Models
- users (with supabaseId UUID field), neighborhoods, posts, postLikes, directMessages, notifications, ledger, bounties

### API Endpoints
- Auth: me (auto-creates user from JWT), check-username, config (Supabase URL/key)
- Neighborhoods: list, get, join, leave
- Posts: list (with hood/user filter), create (AI moderated), like, delete (soft)
- Messages: partners, thread, send
- Notifications: list, mark read
- Wallet: balance + ledger
- Bounties: list, claim

### Environment Variables
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anon/public key (safe for client)
- `SUPABASE_DATABASE_URL` - PostgreSQL connection string via pooler

### Features
- Brutalist/dark UI design with font-display headings
- Guest browsing mode (read-only)
- Social OAuth login (Google, Apple, X/Twitter, Discord)
- WozBucks economy with genesis grant (500 on signup)
- Seed data: 3 demo users, 6 neighborhoods, 3 posts, 4 bounties

## User Preferences
- Brutalist design aesthetic
- Dark theme default
- Font-display uppercase headings
- Mono font for system/technical text
