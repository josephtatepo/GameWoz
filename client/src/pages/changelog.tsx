import { Layout } from "@/components/layout";
import { Calendar, Sparkles, Shield, Palette, Users, Coins, Map, MessageSquare, Crosshair, Smartphone, Settings as SettingsIcon, Database } from "lucide-react";

const changelog = [
  {
    date: "March 1, 2026",
    title: "Friends, Follows & Comms Privacy",
    icon: Users,
    entries: [
      "Friend request system: send, accept, reject, and remove friends",
      "Follow system: follow and unfollow other users",
      "User profiles show Add Friend, Follow, and Accept Request buttons",
      "Follower and following counts on profiles",
      "Comms (direct messages) now require friendship — friends only",
      "AI content moderation applied to all direct messages",
      "God role can message anyone without friendship requirement",
      "Notifications for friend requests, friend accepted, and follows",
      "Accept/decline friend requests directly from notifications",
      "GitHub and Spotify added as OAuth provider options",
    ],
  },
  {
    date: "March 1, 2026",
    title: "Multi-Step Onboarding & Identity",
    icon: Users,
    entries: [
      "Multi-step onboarding flow: Login → Profile Setup → Interests → Theme",
      "Gender options: Male, Female, Croissant, Other",
      "Builder type options: Artist, Developer, Musician, Photographer, Writer, Game Dev, Architect, Creator",
      "Interest picker with 10 categories",
      "Theme selection step with 6 theme previews",
      "Skip buttons on each step for quick setup",
      "Settings page: new Identity section with gender and builder type",
      "Auto-detects returning users who haven't completed onboarding",
    ],
  },
  {
    date: "March 1, 2026",
    title: "Friendlier UI & Themes",
    icon: Palette,
    entries: [
      "Theme selector on landing page — preview different vibes before signing up",
      "Softer default theme: near-black background, rounded corners, title case text",
      "Landing page redesigned: warmer copy, color accents, artist-friendly messaging",
      "\"Made for Every Kind of Builder\" section with creator tags",
      "Colorful gradient hover effects on feature cards",
      "Rounded avatars, buttons, and cards throughout",
      "Changelog page with dated sections for every update",
    ],
  },
  {
    date: "March 1, 2026",
    title: "Database Security & Performance",
    icon: Shield,
    entries: [
      "Enabled Row Level Security on all 9 application tables",
      "Added security policy for backend database connections",
      "Fixed schema mismatch — added missing user profile columns",
      "Added 21 performance indexes across all tables",
      "Added duplicate-like prevention at the database level",
    ],
  },
  {
    date: "February 28, 2026",
    title: "Messages & Bounties",
    icon: MessageSquare,
    entries: [
      "User search for starting new conversations",
      "\"New Message\" button with user search modal",
      "\"Message\" button on user profiles navigates to Comms",
      "Last message preview and timestamp in conversation list",
      "Contact list filter and empty state prompt",
      "Full bounty completion flow: claim → submit work → approval → payout",
      "Submit, approve, and reject endpoints with authorization",
      "Creator info on bounty cards, assignee info on active bounties",
      "Status filter tabs: All, Available, Active, Review, Completed",
      "\"Pending Your Approval\" section for bounty creators",
      "\"Your Active Bounties\" section with submit work UI",
      "8 starter bounties seeded for new users",
      "Security: prevent self-messaging, self-claiming, input validation",
    ],
  },
  {
    date: "February 28, 2026",
    title: "Mobile & Responsive Overhaul",
    icon: Smartphone,
    entries: [
      "Responsive hero text and layout on landing page",
      "Compact post cards on mobile with smaller avatars",
      "Mobile chat panel with back button for messages",
      "Responsive profile and user profile pages",
      "Responsive neighborhood pages",
      "Mobile navigation with labels and safe-area padding",
    ],
  },
  {
    date: "February 28, 2026",
    title: "UI Polish & Settings",
    icon: SettingsIcon,
    entries: [
      "Renamed UI labels for clarity (Likes, Replies, Repost, Tip)",
      "Profile page: Posts and Likes tabs now functional",
      "Settings page with theme/dark mode and privacy toggle",
      "\"Show WozBucks to Public\" privacy setting",
      "Added favicon",
    ],
  },
  {
    date: "February 17, 2026",
    title: "Neighborhoods Overhaul",
    icon: Map,
    entries: [
      "Fixed neighborhood creation with validation and auto-join",
      "Interactive neighborhoods page with search and status badges",
      "Sidebar shows joined and discoverable neighborhoods",
      "Create Neighborhood dialog with icon picker",
      "GameWoz Fans is the official hub — all users auto-join",
      "Neighborhood configuration for owners (settings + members)",
      "Members tab: view all members, kick non-owners",
      "Access mode: open or closed neighborhoods",
      "Real wallet balance and trending neighborhoods in right panel",
    ],
  },
  {
    date: "February 17, 2026",
    title: "WozBucks Economy",
    icon: Coins,
    entries: [
      "Earn WozBucks: +10 per post, +5 when liked, +2 for liking",
      "500 WozBucks genesis grant on signup",
      "Create bounties funded from your wallet",
      "Tip other users from their profile page",
      "Admin can grant WozBucks to any user",
      "5 starter bounties seeded",
    ],
  },
  {
    date: "February 17, 2026",
    title: "Profiles & Image Uploads",
    icon: Users,
    entries: [
      "Unique handles — auto-assigned from username, editable",
      "Public profile pages at /users/:id",
      "Profile avatar and cover photo uploads via Object Storage",
      "Neighborhood cover image uploads for founders",
      "Author names in posts link to public profiles",
    ],
  },
  {
    date: "February 17, 2026",
    title: "Admin System",
    icon: Shield,
    entries: [
      "God role for platform administration",
      "Admin Panel with user management, ban/unban/delete",
      "Pulse broadcast system for global messages",
      "GameWoz Fans default neighborhood — auto-joined by all",
      "God can delete any post and edit any user",
      "Email/password auth added alongside OAuth",
    ],
  },
  {
    date: "February 16, 2026",
    title: "Supabase Migration",
    icon: Database,
    entries: [
      "Migrated database to Supabase PostgreSQL",
      "Supabase OAuth with Google, Apple, X/Twitter, Discord",
      "JWT-based authentication replacing session cookies",
      "Auto-creates user profile on first OAuth login",
    ],
  },
  {
    date: "February 14, 2026",
    title: "Full-Stack Foundation",
    icon: Sparkles,
    entries: [
      "PostgreSQL database with Drizzle ORM",
      "Express API with auth and rate limiting",
      "Gemini AI content moderation",
      "All frontend pages wired to real API endpoints",
      "TanStack Query for data fetching with cache invalidation",
    ],
  },
];

export default function Changelog() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border p-5">
        <h1 className="text-2xl font-bold font-display tracking-tight" data-testid="text-changelog-title">
          Changelog
        </h1>
        <p className="text-sm text-muted-foreground mt-1" data-testid="text-changelog-subtitle">What's new and improved in GameWoz</p>
      </header>

      <div className="p-5 pb-20 space-y-8">
        {changelog.map((release, i) => (
          <div key={i} data-testid={`card-changelog-${i}`} className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                <release.icon className="w-4 h-4 text-white/70" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-display tracking-tight" data-testid={`text-changelog-title-${i}`}>{release.title}</h2>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span data-testid={`text-changelog-date-${i}`}>{release.date}</span>
                </div>
              </div>
            </div>
            <ul className="space-y-2 pl-12">
              {release.entries.map((entry, j) => (
                <li key={j} className="text-sm text-foreground/80 leading-relaxed flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 mt-1.5 shrink-0" />
                  {entry}
                </li>
              ))}
            </ul>
            {i < changelog.length - 1 && (
              <div className="border-b border-border mt-8" />
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
