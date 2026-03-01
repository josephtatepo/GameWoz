import { db } from "./db";
import { eq, desc, and, or, sql, ne } from "drizzle-orm";
import {
  users, neighborhoods, posts, postLikes, directMessages,
  notifications, ledger, bounties, pulseMessages, friendships, follows,
  type User, type Post,
  type Neighborhood, type DirectMessage, type Notification,
  type LedgerEntry, type Bounty, type PostLike, type PulseMessage,
  type Friendship, type Follow,
} from "@shared/schema";

type CreateUserInput = {
  supabaseId: string;
  username: string;
  displayName: string;
  email?: string | null;
  avatar?: string | null;
};

export interface IStorage {
  createUser(data: CreateUserInput): Promise<User>;
  getUserById(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByHandle(handle: string): Promise<User | undefined>;
  getUserBySupabaseId(supabaseId: string): Promise<User | undefined>;
  updateUser(id: number, data: Partial<User>): Promise<User | undefined>;

  getNeighborhoods(): Promise<Neighborhood[]>;
  getNeighborhood(id: string): Promise<Neighborhood | undefined>;
  createNeighborhood(data: Neighborhood): Promise<Neighborhood>;
  updateNeighborhood(id: string, data: Partial<Neighborhood>): Promise<Neighborhood | undefined>;
  joinNeighborhood(userId: number, hoodId: string): Promise<void>;
  leaveNeighborhood(userId: number, hoodId: string): Promise<void>;
  getNeighborhoodMembers(hoodId: string): Promise<User[]>;
  kickMember(userId: number, hoodId: string): Promise<void>;

  createPost(authorId: number, data: { content: string; neighborhoodId: string; image?: string | null }, safetyScore?: number): Promise<Post>;
  getPosts(neighborhoodId?: string, limit?: number): Promise<(Post & { author: User })[]>;
  getPostsByUser(userId: number): Promise<Post[]>;
  getPost(id: number): Promise<(Post & { author: User }) | undefined>;
  deletePost(id: number): Promise<void>;
  likePost(postId: number, userId: number): Promise<boolean>;
  isPostLiked(postId: number, userId: number): Promise<boolean>;
  getLikedPosts(userId: number): Promise<Post[]>;

  getDirectMessages(userId: number, otherId: number): Promise<DirectMessage[]>;
  sendDirectMessage(senderId: number, receiverId: number, content: string): Promise<DirectMessage>;
  getConversationPartners(userId: number): Promise<User[]>;

  getNotifications(userId: number): Promise<(Notification & { actor?: User })[]>;
  createNotification(userId: number, type: string, content: string, actorId?: number): Promise<Notification>;
  markNotificationsRead(userId: number): Promise<void>;

  getLedger(userId: number): Promise<LedgerEntry[]>;
  addLedgerEntry(userId: number, amount: number, reason: string): Promise<LedgerEntry>;

  getBounties(): Promise<Bounty[]>;
  getBounty(id: number): Promise<Bounty | undefined>;
  createBounty(data: { title: string; description: string; reward: number; difficulty: string; total: number; expiresAt: string; createdBy?: number }): Promise<Bounty>;
  claimBounty(bountyId: number, userId: number): Promise<Bounty | undefined>;
  submitBounty(bountyId: number, userId: number, note: string): Promise<Bounty | undefined>;
  completeBounty(bountyId: number): Promise<Bounty | undefined>;
  cancelBounty(bountyId: number): Promise<Bounty | undefined>;
  searchUsers(query: string, currentUserId: number): Promise<User[]>;

  getAllUsers(): Promise<User[]>;
  getUserByEmail(email: string): Promise<User | undefined>;
  banUser(userId: number): Promise<User | undefined>;
  unbanUser(userId: number): Promise<User | undefined>;
  deleteUserAdmin(userId: number): Promise<void>;

  createPulseMessage(senderId: number, senderName: string, content: string): Promise<PulseMessage>;
  getPulseMessages(limit?: number): Promise<PulseMessage[]>;

  sendFriendRequest(requesterId: number, receiverId: number): Promise<Friendship>;
  acceptFriendRequest(friendshipId: number, userId: number): Promise<Friendship | undefined>;
  rejectFriendRequest(friendshipId: number, userId: number): Promise<Friendship | undefined>;
  removeFriend(userId: number, friendId: number): Promise<void>;
  getFriendship(userId1: number, userId2: number): Promise<Friendship | undefined>;
  getFriends(userId: number): Promise<User[]>;
  getPendingFriendRequests(userId: number): Promise<(Friendship & { requester: User })[]>;
  areFriends(userId1: number, userId2: number): Promise<boolean>;

  followUser(followerId: number, followingId: number): Promise<Follow>;
  unfollowUser(followerId: number, followingId: number): Promise<void>;
  isFollowing(followerId: number, followingId: number): Promise<boolean>;
  getFollowers(userId: number): Promise<User[]>;
  getFollowing(userId: number): Promise<User[]>;
  getFollowerCount(userId: number): Promise<number>;
  getFollowingCount(userId: number): Promise<number>;
}

class DatabaseStorage implements IStorage {
  async createUser(data: CreateUserInput): Promise<User> {
    const [user] = await db.insert(users).values({
      supabaseId: data.supabaseId,
      username: data.username,
      displayName: data.displayName,
      email: data.email || null,
      avatar: data.avatar || "",
      password: "",
    }).returning();
    return user;
  }

  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(and(eq(users.id, id), eq(users.deleted, false)));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(and(eq(users.username, username), eq(users.deleted, false)));
    return user;
  }

  async getUserByHandle(handle: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(and(eq(users.handle, handle), eq(users.deleted, false)));
    return user;
  }

  async getUserBySupabaseId(supabaseId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(and(eq(users.supabaseId, supabaseId), eq(users.deleted, false)));
    return user;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async getNeighborhoods(): Promise<Neighborhood[]> {
    return db.select().from(neighborhoods).where(eq(neighborhoods.status, "active"));
  }

  async getNeighborhood(id: string): Promise<Neighborhood | undefined> {
    const [hood] = await db.select().from(neighborhoods).where(eq(neighborhoods.id, id));
    return hood;
  }

  async createNeighborhood(data: Neighborhood): Promise<Neighborhood> {
    const [hood] = await db.insert(neighborhoods).values(data).returning();
    return hood;
  }

  async updateNeighborhood(id: string, data: Partial<Neighborhood>): Promise<Neighborhood | undefined> {
    const [hood] = await db.update(neighborhoods).set(data).where(eq(neighborhoods.id, id)).returning();
    return hood;
  }

  async joinNeighborhood(userId: number, hoodId: string): Promise<void> {
    const user = await this.getUserById(userId);
    if (!user) return;
    if (user.joinedHoods.includes(hoodId)) return;

    await db.update(users).set({
      joinedHoods: [...user.joinedHoods, hoodId],
    }).where(eq(users.id, userId));

    await db.update(neighborhoods).set({
      memberCount: sql`${neighborhoods.memberCount} + 1`,
    }).where(eq(neighborhoods.id, hoodId));
  }

  async leaveNeighborhood(userId: number, hoodId: string): Promise<void> {
    if (hoodId === "gamewoz-fans") return;
    const user = await this.getUserById(userId);
    if (!user) return;

    await db.update(users).set({
      joinedHoods: user.joinedHoods.filter(h => h !== hoodId),
    }).where(eq(users.id, userId));

    await db.update(neighborhoods).set({
      memberCount: sql`GREATEST(${neighborhoods.memberCount} - 1, 0)`,
    }).where(eq(neighborhoods.id, hoodId));
  }

  async getNeighborhoodMembers(hoodId: string): Promise<User[]> {
    return db.select().from(users)
      .where(and(
        sql`${hoodId} = ANY(${users.joinedHoods})`,
        eq(users.deleted, false)
      ));
  }

  async kickMember(userId: number, hoodId: string): Promise<void> {
    if (hoodId === "gamewoz-fans") return;
    await this.leaveNeighborhood(userId, hoodId);
  }

  async createPost(authorId: number, data: { content: string; neighborhoodId: string; image?: string | null }, safetyScore?: number): Promise<Post> {
    const [post] = await db.insert(posts).values({
      authorId,
      content: data.content,
      neighborhoodId: data.neighborhoodId,
      image: data.image || null,
      safetyScore: safetyScore ?? 1.0,
    }).returning();
    return post;
  }

  async getPosts(neighborhoodId?: string, limit = 50): Promise<(Post & { author: User })[]> {
    let query = db.select().from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.deleted, false))
      .orderBy(desc(posts.createdAt))
      .limit(limit);

    if (neighborhoodId && neighborhoodId !== "all") {
      query = db.select().from(posts)
        .innerJoin(users, eq(posts.authorId, users.id))
        .where(and(eq(posts.deleted, false), eq(posts.neighborhoodId, neighborhoodId)))
        .orderBy(desc(posts.createdAt))
        .limit(limit);
    }

    const results = await query;
    return results.map(r => ({ ...r.posts, author: r.users }));
  }

  async getPostsByUser(userId: number): Promise<Post[]> {
    return db.select().from(posts)
      .where(and(eq(posts.authorId, userId), eq(posts.deleted, false)))
      .orderBy(desc(posts.createdAt));
  }

  async getPost(id: number): Promise<(Post & { author: User }) | undefined> {
    const [result] = await db.select().from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.id, id));
    if (!result) return undefined;
    return { ...result.posts, author: result.users };
  }

  async deletePost(id: number): Promise<void> {
    await db.update(posts).set({ deleted: true }).where(eq(posts.id, id));
  }

  async likePost(postId: number, userId: number): Promise<boolean> {
    const existing = await db.select().from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));

    if (existing.length > 0) {
      await db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
      await db.update(posts).set({ likes: sql`GREATEST(${posts.likes} - 1, 0)` }).where(eq(posts.id, postId));
      return false;
    } else {
      await db.insert(postLikes).values({ postId, userId });
      await db.update(posts).set({ likes: sql`${posts.likes} + 1` }).where(eq(posts.id, postId));
      return true;
    }
  }

  async isPostLiked(postId: number, userId: number): Promise<boolean> {
    const existing = await db.select().from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
    return existing.length > 0;
  }

  async getLikedPosts(userId: number): Promise<Post[]> {
    const liked = await db.select({ postId: postLikes.postId })
      .from(postLikes)
      .where(eq(postLikes.userId, userId));
    if (liked.length === 0) return [];
    const likedIds = liked.map(l => l.postId);
    return db.select().from(posts)
      .where(and(
        sql`${posts.id} = ANY(${likedIds})`,
        eq(posts.deleted, false)
      ))
      .orderBy(desc(posts.createdAt));
  }

  async getDirectMessages(userId: number, otherId: number): Promise<DirectMessage[]> {
    return db.select().from(directMessages)
      .where(or(
        and(eq(directMessages.senderId, userId), eq(directMessages.receiverId, otherId)),
        and(eq(directMessages.senderId, otherId), eq(directMessages.receiverId, userId))
      ))
      .orderBy(directMessages.createdAt);
  }

  async sendDirectMessage(senderId: number, receiverId: number, content: string): Promise<DirectMessage> {
    const [msg] = await db.insert(directMessages).values({ senderId, receiverId, content }).returning();
    return msg;
  }

  async getConversationPartners(userId: number): Promise<User[]> {
    const sent = await db.selectDistinct({ id: directMessages.receiverId })
      .from(directMessages)
      .where(eq(directMessages.senderId, userId));
    const received = await db.selectDistinct({ id: directMessages.senderId })
      .from(directMessages)
      .where(eq(directMessages.receiverId, userId));

    const idSet = new Set([...sent.map(s => s.id), ...received.map(r => r.id)]);
    const partnerIds = Array.from(idSet);
    if (partnerIds.length === 0) return [];

    const partners = await db.select().from(users)
      .where(and(
        sql`${users.id} = ANY(${partnerIds})`,
        eq(users.deleted, false)
      ));
    return partners;
  }

  async getNotifications(userId: number): Promise<(Notification & { actor?: User })[]> {
    const notifs = await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    const results: (Notification & { actor?: User })[] = [];
    for (const n of notifs) {
      let actor: User | undefined;
      if (n.actorId) {
        actor = await this.getUserById(n.actorId);
      }
      results.push({ ...n, actor });
    }
    return results;
  }

  async createNotification(userId: number, type: string, content: string, actorId?: number): Promise<Notification> {
    const [notif] = await db.insert(notifications).values({
      userId, type, content, actorId: actorId || null,
    }).returning();
    return notif;
  }

  async markNotificationsRead(userId: number): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.userId, userId));
  }

  async getLedger(userId: number): Promise<LedgerEntry[]> {
    return db.select().from(ledger)
      .where(eq(ledger.userId, userId))
      .orderBy(desc(ledger.createdAt))
      .limit(50);
  }

  async addLedgerEntry(userId: number, amount: number, reason: string): Promise<LedgerEntry> {
    const [entry] = await db.insert(ledger).values({ userId, amount, reason }).returning();
    await db.update(users).set({
      balance: sql`${users.balance} + ${amount}`,
    }).where(eq(users.id, userId));
    return entry;
  }

  async getBounties(): Promise<Bounty[]> {
    return db.select().from(bounties).orderBy(desc(bounties.id));
  }

  async getBounty(id: number): Promise<Bounty | undefined> {
    const [b] = await db.select().from(bounties).where(eq(bounties.id, id));
    return b;
  }

  async createBounty(data: { title: string; description: string; reward: number; difficulty: string; total: number; expiresAt: string; createdBy?: number }): Promise<Bounty> {
    const [b] = await db.insert(bounties).values({
      title: data.title,
      description: data.description,
      reward: data.reward,
      difficulty: data.difficulty,
      total: data.total,
      expiresAt: data.expiresAt,
      createdBy: data.createdBy || null,
    }).returning();
    return b;
  }

  async claimBounty(bountyId: number, userId: number): Promise<Bounty | undefined> {
    const bounty = await this.getBounty(bountyId);
    if (!bounty || bounty.status !== "available") return undefined;
    if (bounty.assignedUserId) return undefined;
    const [b] = await db.update(bounties).set({
      assignedUserId: userId,
      status: "active",
    }).where(eq(bounties.id, bountyId)).returning();
    return b;
  }

  async submitBounty(bountyId: number, userId: number, note: string): Promise<Bounty | undefined> {
    const bounty = await this.getBounty(bountyId);
    if (!bounty || bounty.assignedUserId !== userId || bounty.status !== "active") return undefined;
    const [b] = await db.update(bounties).set({
      submissionNote: note,
      status: "submitted",
    }).where(eq(bounties.id, bountyId)).returning();
    return b;
  }

  async completeBounty(bountyId: number): Promise<Bounty | undefined> {
    const bounty = await this.getBounty(bountyId);
    if (!bounty || bounty.status !== "submitted") return undefined;
    const [b] = await db.update(bounties).set({
      status: "completed",
      progress: bounty.total,
    }).where(eq(bounties.id, bountyId)).returning();
    if (bounty.assignedUserId) {
      await this.addLedgerEntry(bounty.assignedUserId, bounty.reward, `Bounty completed: ${bounty.title}`);
    }
    return b;
  }

  async cancelBounty(bountyId: number): Promise<Bounty | undefined> {
    const bounty = await this.getBounty(bountyId);
    if (!bounty || bounty.status === "completed") return undefined;
    const [b] = await db.update(bounties).set({
      status: "available",
      assignedUserId: null,
      submissionNote: null,
    }).where(eq(bounties.id, bountyId)).returning();
    return b;
  }

  async searchUsers(query: string, currentUserId: number): Promise<User[]> {
    return db.select().from(users)
      .where(and(
        eq(users.deleted, false),
        ne(users.id, currentUserId),
        or(
          sql`LOWER(${users.username}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${users.displayName}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${users.handle}) LIKE ${`%${query.toLowerCase()}%`}`
        )
      ))
      .limit(10);
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async banUser(userId: number): Promise<User | undefined> {
    const [user] = await db.update(users).set({ role: "banned" }).where(eq(users.id, userId)).returning();
    return user;
  }

  async unbanUser(userId: number): Promise<User | undefined> {
    const [user] = await db.update(users).set({ role: "citizen" }).where(eq(users.id, userId)).returning();
    return user;
  }

  async deleteUserAdmin(userId: number): Promise<void> {
    await db.update(users).set({ deleted: true }).where(eq(users.id, userId));
  }

  async createPulseMessage(senderId: number, senderName: string, content: string): Promise<PulseMessage> {
    const [msg] = await db.insert(pulseMessages).values({ senderId, senderName, content }).returning();
    return msg;
  }

  async getPulseMessages(limit = 50): Promise<PulseMessage[]> {
    return db.select().from(pulseMessages).orderBy(desc(pulseMessages.createdAt)).limit(limit);
  }

  async sendFriendRequest(requesterId: number, receiverId: number): Promise<Friendship> {
    const [f] = await db.insert(friendships).values({ requesterId, receiverId, status: "pending" }).returning();
    return f;
  }

  async acceptFriendRequest(friendshipId: number, userId: number): Promise<Friendship | undefined> {
    const [f] = await db.update(friendships)
      .set({ status: "accepted" })
      .where(and(eq(friendships.id, friendshipId), eq(friendships.receiverId, userId), eq(friendships.status, "pending")))
      .returning();
    return f;
  }

  async rejectFriendRequest(friendshipId: number, userId: number): Promise<Friendship | undefined> {
    const [f] = await db.update(friendships)
      .set({ status: "rejected" })
      .where(and(eq(friendships.id, friendshipId), eq(friendships.receiverId, userId), eq(friendships.status, "pending")))
      .returning();
    return f;
  }

  async removeFriend(userId: number, friendId: number): Promise<void> {
    await db.delete(friendships).where(
      and(
        eq(friendships.status, "accepted"),
        or(
          and(eq(friendships.requesterId, userId), eq(friendships.receiverId, friendId)),
          and(eq(friendships.requesterId, friendId), eq(friendships.receiverId, userId))
        )
      )
    );
  }

  async getFriendship(userId1: number, userId2: number): Promise<Friendship | undefined> {
    const [f] = await db.select().from(friendships).where(
      or(
        and(eq(friendships.requesterId, userId1), eq(friendships.receiverId, userId2)),
        and(eq(friendships.requesterId, userId2), eq(friendships.receiverId, userId1))
      )
    );
    return f;
  }

  async getFriends(userId: number): Promise<User[]> {
    const accepted = await db.select().from(friendships).where(
      and(
        eq(friendships.status, "accepted"),
        or(eq(friendships.requesterId, userId), eq(friendships.receiverId, userId))
      )
    );
    const friendIds = accepted.map(f => f.requesterId === userId ? f.receiverId : f.requesterId);
    if (friendIds.length === 0) return [];
    return db.select().from(users).where(and(sql`${users.id} = ANY(${friendIds})`, eq(users.deleted, false)));
  }

  async getPendingFriendRequests(userId: number): Promise<(Friendship & { requester: User })[]> {
    const pending = await db.select().from(friendships).where(
      and(eq(friendships.receiverId, userId), eq(friendships.status, "pending"))
    ).orderBy(desc(friendships.createdAt));
    const results: (Friendship & { requester: User })[] = [];
    for (const f of pending) {
      const requester = await this.getUserById(f.requesterId);
      if (requester) results.push({ ...f, requester });
    }
    return results;
  }

  async areFriends(userId1: number, userId2: number): Promise<boolean> {
    const f = await this.getFriendship(userId1, userId2);
    return f?.status === "accepted";
  }

  async followUser(followerId: number, followingId: number): Promise<Follow> {
    const [f] = await db.insert(follows).values({ followerId, followingId }).returning();
    return f;
  }

  async unfollowUser(followerId: number, followingId: number): Promise<void> {
    await db.delete(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
  }

  async isFollowing(followerId: number, followingId: number): Promise<boolean> {
    const [f] = await db.select().from(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return !!f;
  }

  async getFollowers(userId: number): Promise<User[]> {
    const rows = await db.select({ id: follows.followerId }).from(follows).where(eq(follows.followingId, userId));
    if (rows.length === 0) return [];
    const ids = rows.map(r => r.id);
    return db.select().from(users).where(and(sql`${users.id} = ANY(${ids})`, eq(users.deleted, false)));
  }

  async getFollowing(userId: number): Promise<User[]> {
    const rows = await db.select({ id: follows.followingId }).from(follows).where(eq(follows.followerId, userId));
    if (rows.length === 0) return [];
    const ids = rows.map(r => r.id);
    return db.select().from(users).where(and(sql`${users.id} = ANY(${ids})`, eq(users.deleted, false)));
  }

  async getFollowerCount(userId: number): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, userId));
    return result?.count ?? 0;
  }

  async getFollowingCount(userId: number): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followerId, userId));
    return result?.count ?? 0;
  }

}

export const storage = new DatabaseStorage();
