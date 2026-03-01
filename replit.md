# GameWoz - Social Network for Builders

## Overview
GameWoz is a full-stack social network for builders, designed to foster community and collaboration. It features neighborhoods, posts, direct messaging, notifications, a wallet/credits system (WozBucks), and bounties for tasks. The platform aims to provide a dedicated space for creators across various disciplines to connect, share work, and engage in a gamified environment. Key capabilities include multi-step onboarding, robust user profiles with identity customization, and a comprehensive set of social interaction features.

## User Preferences
- Brutalist design aesthetic
- Dark theme default
- Font-display uppercase headings
- Mono font for system/technical text

## System Architecture

### Stack
- **Frontend**: React + Vite, TanStack Query, wouter routing, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Supabase JWT auth middleware
- **Database**: Supabase PostgreSQL with Drizzle ORM
- **Auth**: Supabase OAuth (Google, Apple, X/Twitter, Discord, GitHub, Spotify), Email/Password
- **AI**: Gemini 2.5 Flash via Replit AI Integrations for content moderation

### Design Patterns & Core Features
- **UI/UX**: Features a "softened" brutalist design with a dark theme, rounded elements, and title case typography for improved friendliness. Multi-step onboarding and theme selection are provided. Responsive design is implemented across all pages.
- **Authentication & Authorization**: Supabase OAuth and email/password are used. A `god` role provides administrative privileges, including user management, content deletion, and global pulse broadcasts. Row-Level Security (RLS) is enabled across all tables, with policies granting access only to the `postgres` role (backend).
- **Social Features**: Includes friendship management (requests, accepts, rejections), following, direct messaging with AI content moderation, and a notification system for social interactions.
- **Community Structure**: Organized around "Neighborhoods," where users can join, create, and interact. A special "GameWoz Fans" neighborhood serves as an unleaveable official hub.
- **Economic System**: "WozBucks" currency allows for earning (posting, liking, genesis grant), spending (creating bounties, tipping), and is integrated into user profiles and bounties.
- **Content Management**: Posts include AI moderation. User profiles display posts, likes, and stats. Image uploads are supported for avatars and cover photos.
- **Bounties**: A full bounty system allows users to claim, submit work, and receive WozBucks upon approval. Creators can review submissions.
- **Admin System**: A dedicated admin panel provides user management, content control, and platform statistics for `god` users.

### Database Models
- `users` (includes `supabaseId`, `handle`, `coverPhoto`, `role`, `gender`, `builder_type`, `showWozBucks`)
- `neighborhoods` (includes `accessMode`, `maxMembers`)
- `posts`, `post_likes`, `direct_messages`, `notifications`, `ledger`, `bounties`, `pulse_messages`
- `friendships` (with `status` and unique `requester_id`/`receiver_id` index)
- `follows` (with unique `follower_id`/`following_id` index)

## External Dependencies
- **Supabase**: PostgreSQL database, Authentication (OAuth, Email/Password), RLS, JWT verification.
- **Replit AI Integrations**: Gemini 2.5 Flash for content moderation.
- **Replit Object Storage**: Used for image uploads (avatars, cover photos).