# GameWoz - Social Network for Builders

## Overview
GameWoz is a brutalist-styled social network for builders featuring neighborhoods, posts, direct messaging, notifications, wallet/credits system, and bounties. Full-stack application with PostgreSQL, Express backend, and React frontend.

## Recent Changes
- **Feb 14, 2026**: Full-stack conversion from frontend prototype
  - PostgreSQL database with Drizzle ORM
  - Express API with passport session-based auth
  - Gemini AI content moderation (safety scoring)
  - Rate limiting (60/min GET, 5/min POST)
  - Soft-delete pattern for users and posts
  - All frontend pages wired to real API endpoints
  - TanStack Query for data fetching with cache invalidation

## Architecture

### Stack
- **Frontend**: React + Vite, TanStack Query, wouter routing, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Passport.js (session-based auth), bcrypt
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Gemini 2.5 Flash via Replit AI Integrations for content moderation

### Key Files
- `shared/schema.ts` - Database schema and Zod validation schemas
- `server/routes.ts` - API endpoints with auth, rate limiting
- `server/storage.ts` - Database CRUD operations
- `server/ai-moderation.ts` - Gemini AI content safety scoring
- `client/src/lib/auth.tsx` - Auth context provider
- `client/src/pages/` - All page components

### Database Models
- users, neighborhoods, posts, postLikes, directMessages, notifications, ledger, bounties

### API Endpoints
- Auth: register, login, logout, me, check-username
- Neighborhoods: list, get, join, leave
- Posts: list (with hood/user filter), create (AI moderated), like, delete (soft)
- Messages: partners, thread, send
- Notifications: list, mark read
- Wallet: balance + ledger
- Bounties: list, claim

### Features
- Brutalist/dark UI design with font-display headings
- Guest browsing mode (read-only)
- WozBucks economy with genesis grant (500 on signup)
- Seed data: 3 demo users, 6 neighborhoods, 3 posts, 4 bounties

## User Preferences
- Brutalist design aesthetic
- Dark theme default
- Font-display uppercase headings
- Mono font for system/technical text
