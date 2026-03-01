# GameWoz - Social Network for Builders

## Overview
GameWoz is a social network for builders featuring neighborhoods, posts, direct messaging, notifications, wallet/credits system, and bounties. Full-stack application with Supabase PostgreSQL, Express backend, and React frontend with Supabase OAuth authentication.

## Recent Changes
- **Mar 1, 2026**: Multi-Step Onboarding & Profile Identity
  - Multi-step onboarding flow: Login → Profile Setup (name, handle, gender, builder type) → Interests → Theme
  - Gender options: Male, Female, Croissant, Other — stored in `gender` column on users table
  - Builder type options: Artist, Developer, Musician, Photographer, Writer, Game Dev, Architect, Creator — stored in `builder_type` column
  - Interests picker with 10 categories (Art, Programming, Music, Photography, Writing, Game Dev, Design, Video, 3D, Crafts)
  - Theme selection step with 6 theme previews (Default, Creamy, Dracula, Nord, AfroKaviar, Cyberpunk)
  - Skip buttons on each step for users who want to set up later
  - Settings page: new "Identity" section with gender and builder type selectors (changeable anytime)
  - Auto-detects returning users who haven't completed onboarding and redirects to profile setup
- **Mar 1, 2026**: UI Friendliness Overhaul & Changelog Page
  - Created /changelog page with dated sections documenting all platform changes
  - Softened default theme: near-black (#0a0a0a) background instead of pure black, increased border radius to 0.75rem
  - Replaced all-caps/uppercase typography with title case throughout (sidebar, landing, feed, mobile nav)
  - Rounded avatars (was square), rounded buttons, rounded cards, rounded mobile create button
  - Softer active states (bg-white/10 instead of bg-white text-black)
  - Friendlier copy: "Enter System" → "Get Started", "Explore Guest" → "Browse as Guest", system jargon removed
  - Removed grayscale filters from avatars and images
  - Landing page: softer hero text, friendlier nav labels, rounded CTAs
  - Changelog accessible from sidebar and mobile nav
  - Theme selector on landing page nav (Palette icon) — visitors can preview all themes before signing up
  - Landing page redesigned with artist-friendly messaging and colorful gradient hover effects
  - "Made for Every Kind of Builder" section with creator type tags (Artists, Developers, Musicians, etc.)
  - Feature cards use colored gradients (violet, sky, amber, emerald, pink) on hover
  - Warmer copy throughout: "Built for Creators", "Join Your People", "Ready to find your people?"
  - Renamed nav label "Communities" → "Hoods"
- **Mar 1, 2026**: Database architecture hardening
  - Enabled RLS on all 9 application tables (users, neighborhoods, posts, post_likes, direct_messages, notifications, ledger, bounties, pulse_messages)
  - Added RLS policy granting full access to postgres role (backend connection); no policy for anon/authenticated = blocked by default
  - Fixed schema mismatch: added missing columns to users table (supabase_id, handle, email, cover_photo)
  - Added 21 performance indexes across all tables (author_id, sender_id, receiver_id, user_id, etc.)
  - Added unique constraint enforcement on post_likes (post_id, user_id) to prevent duplicate likes
- **Feb 28, 2026**: Comms & Bounties fully functional, database reset
  - Reset all user data (truncated users, posts, messages, notifications, ledger, bounties, post_likes)
  - Comms: User search endpoint (GET /api/users/search?q=), "New Message" button with user search modal
  - Comms: "Message" button on user profiles navigates to /messages?to=userId
  - Comms: Last message preview + timestamp in conversation partner list, sorted by recency
  - Comms: Contact list filter, empty state with "start a new conversation" prompt
  - Bounties: Full completion flow — claim → submit work (with note) → creator approval → auto-pay WozBucks
  - Bounties: Submit/approve/reject API endpoints with proper authorization checks
  - Bounties: Creator info shown on bounty cards, assignee info on active bounties
  - Bounties: Status filter tabs (All/Available/Active/Review/Completed), status badges
  - Bounties: "Pending Your Approval" section for bounty creators to review submissions
  - Bounties: "Your Active Bounties" section with submit work UI
  - Bounties: createdBy field tracked on bounty creation
  - Seeded 8 doable bounties: First Post, Neighborhood Explorer, Social Butterfly, Start a Conversation, Profile Setup, Community Builder, Content Creator, Generous Tipper
  - Security fixes: prevent self-messaging, self-claiming bounties, NaN param validation, search query length limit, receiver existence check, bounty status guards
- **Feb 28, 2026**: Full mobile/responsive UI overhaul across all pages
  - Landing: responsive hero text (12vw mobile → 8vw desktop), stacking buttons, scaled marquee
  - Home feed: compact PostCard on mobile (smaller avatar, tighter padding, icon-only action bar)
  - Messages: mobile chat panel with back button, conditional show/hide of contact list vs chat
  - Profile & User Profile: smaller cover/avatar on mobile, responsive stat cards, tip UI stacks vertically
  - Neighborhood page: smaller cover/icon/title on mobile, compact post cards
  - Map/Explore: responsive headers and content padding
  - Bounties: already mobile-ready, minor tweaks
  - Admin: responsive tab bar, smaller stat cards on mobile
  - Mobile Nav: tighter spacing, labels under icons, removed floating ThemeStore, safe-area padding
  - Added CSS safe-bottom utility for iOS safe area
- **Feb 28, 2026**: UI label renames, Profile tabs, Settings page, favicon
  - Renamed UI labels: Acks→Likes, Resp→Replies, Echo→Repost, Val→Tip, Init Post→Post, System V2.0.4→v0.1.0
  - Profile page: Posts and Likes tabs now functional (Likes tab fetches liked posts from /api/posts/liked)
  - Settings page: functional with navigation links, "Show WozBucks to Public" privacy toggle, theme/dark mode
  - Added `showWozBucks` boolean field to users table (default true)
  - Public user profiles respect showWozBucks setting (hides balance when false)
  - Added favicon from attached image
  - Added `createdBy`, `createdAt`, `submissionNote` fields to bounties table
- **Feb 17, 2026**: Neighborhoods overhaul
  - Fixed neighborhood creation: POST /api/neighborhoods endpoint with validation, auto-join, persist to DB
  - Interactive neighborhoods page at /map: real API-driven grid with search, status badges, citizen counts
  - Sidebar shows joined hoods + discoverable hoods with status, member count, owner badge
  - Create Neighborhood dialog on /map page with icon picker, name, description, access mode
  - GameWoz Fans (gamewoz-fans) is special unleaveable official hub, auto-joined by all users
  - GameWoz Fans owned by Kaisan (userId=1), shows "Official hub — can't leave!" on the page
  - Leave prevention: server blocks leaving gamewoz-fans, storage blocks it, client hides leave button
  - Neighborhood configuration for owners: gear icon opens config modal with Settings/Members tabs
  - Settings tab: edit name, description, toggle open/closed access mode
  - Members tab: view all members, kick non-owners (not from gamewoz-fans)
  - Right panel: shows real wallet balance and real trending hoods from API
  - Landing page: removed fake placeholder neighborhoods
  - Explore page: shows real neighborhoods from API with search
  - Schema: added accessMode (open/closed) and maxMembers to neighborhoods table
  - User IDs reset: Kaisan is userId=1, new registrations start from 2
- **Feb 17, 2026**: WozBucks economy system made functional
  - God user (kaisan786oioioi@gmail.com) gets 999,999,999 WozBucks (infinite), auto-topped up on each login
  - Earn WozBucks: +10 per post, +5 when your post is liked, +2 for liking posts, +500 genesis grant on signup
  - Spend WozBucks: Create bounties (costs reward amount from wallet), tip other users
  - Tipping system: Visit any user profile to tip them WozBucks (1-10,000 range)
  - Create bounties: Any user can post bounties funded from their wallet
  - Admin grant: God can grant WozBucks to any user from admin panel
  - 5 starter bounties seeded (Welcome Builders, Community Guide, Report Bugs, Build Bot, Daily Poster)
  - Bounty completion rewards the assigned user automatically
- **Feb 17, 2026**: User profiles, handles, and image uploads
  - Added `handle` field to users (unique, auto-assigned from username on signup, editable)
  - Added `coverPhoto` field to users for profile cover images
  - Public profile pages at /users/:id showing user info, handle, posts, stats
  - Image upload via Replit Object Storage (presigned URL flow)
  - Profile avatar upload (hover over avatar to change)
  - Profile cover photo upload (hover over cover to change)
  - Neighborhood cover image upload (god/founder can edit via hover button)
  - Author names in posts now link to public profiles
  - Handle shown as @handle on profiles and in post authors
- **Feb 17, 2026**: Admin system and god permissions
  - God role for kaisan786oioioi@gmail.com (auto-assigned on first login)
  - Admin Panel at /admin (god-only access) with user management, ban/unban/delete, stats
  - Pulse broadcast system: god user sends global messages as "Kaisan" visible in Pulse tab
  - Default neighborhood: "GameWoz Fans" (id: gamewoz-fans) - all new users auto-join
  - All old neighborhoods deleted; gamewoz-fans is the only neighborhood
  - God can delete any post, edit any user via admin API
  - Email/password auth added alongside OAuth
  - WebGL check added to hero-3d.tsx to prevent crashes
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
- users (with supabaseId UUID, handle, coverPhoto, role: citizen/god/banned), neighborhoods, posts, postLikes, directMessages, notifications, ledger, bounties, pulseMessages

### API Endpoints
- Auth: me (auto-creates user from JWT, auto-joins gamewoz-fans, auto-assigns god role), config (Supabase URL/key)
- Neighborhoods: list, get, join, leave, update (cover/icon/name/desc - god/founder only)
- Posts: list (with hood/user filter), create (AI moderated), like, delete (soft, god can delete any)
- Messages: partners, thread, send
- Notifications: list, mark read
- Wallet: balance + ledger
- Bounties: list, claim
- Pulse: list global broadcast messages
- Admin (god-only): list users, ban/unban/delete user, edit user, send pulse broadcast, get stats, delete any post

### Environment Variables
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anon/public key (safe for client)
- `SUPABASE_DATABASE_URL` - PostgreSQL connection string via pooler

### Features
- Brutalist/dark UI design with font-display headings
- Guest browsing mode (read-only)
- Social OAuth login (Google, Discord active; Apple, X/Twitter coming soon)
- Email/password authentication
- WozBucks economy with genesis grant (500 on signup)
- Default neighborhood: GameWoz Fans (auto-join on signup)
- God role admin system with full platform control
- Pulse broadcast system (god sends global messages as "Kaisan")
- Admin panel with user management, ban/unban/delete, platform stats

## User Preferences
- Brutalist design aesthetic
- Dark theme default
- Font-display uppercase headings
- Mono font for system/technical text
