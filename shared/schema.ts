import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, serial, real, jsonb, bigint, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  supabaseId: text("supabase_id").unique(),
  username: text("username").notNull().unique(),
  handle: text("handle").unique(),
  password: text("password").default("").notNull(),
  email: text("email"),
  displayName: text("display_name").notNull(),
  bio: text("bio").default(""),
  avatar: text("avatar").default(""),
  coverPhoto: text("cover_photo").default(""),
  role: text("role").default("citizen").notNull(),
  balance: integer("balance").default(500).notNull(),
  interests: text("interests").array().default(sql`ARRAY[]::text[]`).notNull(),
  joinedHoods: text("joined_hoods").array().default(sql`ARRAY[]::text[]`).notNull(),
  gender: text("gender").default(""),
  builderType: text("builder_type").default(""),
  showWozBucks: boolean("show_woz_bucks").default(true).notNull(),
  deleted: boolean("deleted").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const neighborhoods = pgTable("neighborhoods", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  cover: text("cover").default(""),
  founderId: integer("founder_id"),
  vibeRules: text("vibe_rules").default(""),
  status: text("status").default("active").notNull(),
  accessMode: text("access_mode").default("open").notNull(),
  maxMembers: integer("max_members").default(0).notNull(),
  memberCount: integer("member_count").default(0).notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  authorId: integer("author_id").notNull(),
  neighborhoodId: text("neighborhood_id").notNull(),
  content: text("content").notNull(),
  image: text("image"),
  mediaPayload: jsonb("media_payload"),
  safetyScore: real("safety_score").default(1.0),
  likes: integer("likes").default(0).notNull(),
  replyCount: integer("reply_count").default(0).notNull(),
  deleted: boolean("deleted").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const postLikes = pgTable("post_likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: integer("user_id").notNull(),
});

export const directMessages = pgTable("direct_messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(),
  actorId: integer("actor_id"),
  content: text("content").notNull(),
  read: boolean("read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ledger = pgTable("ledger", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: integer("amount").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bounties = pgTable("bounties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  reward: integer("reward").notNull(),
  difficulty: text("difficulty").notNull(),
  status: text("status").default("available").notNull(),
  progress: integer("progress").default(0).notNull(),
  total: integer("total").notNull(),
  expiresAt: text("expires_at").notNull(),
  assignedUserId: integer("assigned_user_id"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  submissionNote: text("submission_note"),
});

export const pulseMessages = pgTable("pulse_messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  senderName: text("sender_name").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const friendships = pgTable("friendships", {
  id: serial("id").primaryKey(),
  requesterId: integer("requester_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  status: text("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const follows = pgTable("follows", {
  id: serial("id").primaryKey(),
  followerId: integer("follower_id").notNull(),
  followingId: integer("following_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const robloxGames = pgTable("roblox_games", {
  universeId: varchar("universe_id", { length: 50 }).primaryKey(),
  placeId: varchar("place_id", { length: 50 }),
  name: text("name").notNull(),
  creatorName: text("creator_name").default(""),
  creatorType: text("creator_type").default("User"),
  genre: text("genre").default(""),
  description: text("description").default(""),
  iconUrl: text("icon_url").default(""),
  thumbnailUrl: text("thumbnail_url").default(""),
  currentPlaying: integer("current_playing").default(0).notNull(),
  visits: bigint("visits", { mode: "number" }).default(0).notNull(),
  favorites: integer("favorites").default(0).notNull(),
  upVotes: integer("up_votes").default(0).notNull(),
  downVotes: integer("down_votes").default(0).notNull(),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const robloxCcuHistory = pgTable("roblox_ccu_history", {
  id: serial("id").primaryKey(),
  universeId: varchar("universe_id", { length: 50 }).notNull(),
  playing: integer("playing").default(0).notNull(),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
}, (table) => [
  index("idx_ccu_universe_time").on(table.universeId, table.recordedAt),
]);

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  displayName: true,
  supabaseId: true,
  email: true,
  avatar: true,
});

export const insertPostSchema = createInsertSchema(posts).pick({
  content: true,
  neighborhoodId: true,
  image: true,
});

export const insertDirectMessageSchema = createInsertSchema(directMessages).pick({
  receiverId: true,
  content: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type DirectMessage = typeof directMessages.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type LedgerEntry = typeof ledger.$inferSelect;
export type Bounty = typeof bounties.$inferSelect;
export type Neighborhood = typeof neighborhoods.$inferSelect;
export type PostLike = typeof postLikes.$inferSelect;
export type PulseMessage = typeof pulseMessages.$inferSelect;
export type Friendship = typeof friendships.$inferSelect;
export type Follow = typeof follows.$inferSelect;
export type RobloxGame = typeof robloxGames.$inferSelect;
export type RobloxCcuHistory = typeof robloxCcuHistory.$inferSelect;
