import { db } from "./db";
import { eq, desc, and, or, sql, ne } from "drizzle-orm";
import {
  users, neighborhoods, posts, postLikes, directMessages,
  notifications, ledger, bounties,
  type User, type Post,
  type Neighborhood, type DirectMessage, type Notification,
  type LedgerEntry, type Bounty, type PostLike,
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
  getUserBySupabaseId(supabaseId: string): Promise<User | undefined>;
  updateUser(id: number, data: Partial<User>): Promise<User | undefined>;

  getNeighborhoods(): Promise<Neighborhood[]>;
  getNeighborhood(id: string): Promise<Neighborhood | undefined>;
  createNeighborhood(data: Neighborhood): Promise<Neighborhood>;
  joinNeighborhood(userId: number, hoodId: string): Promise<void>;
  leaveNeighborhood(userId: number, hoodId: string): Promise<void>;

  createPost(authorId: number, data: { content: string; neighborhoodId: string; image?: string | null }, safetyScore?: number): Promise<Post>;
  getPosts(neighborhoodId?: string, limit?: number): Promise<(Post & { author: User })[]>;
  getPostsByUser(userId: number): Promise<Post[]>;
  getPost(id: number): Promise<(Post & { author: User }) | undefined>;
  deletePost(id: number): Promise<void>;
  likePost(postId: number, userId: number): Promise<boolean>;
  isPostLiked(postId: number, userId: number): Promise<boolean>;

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
  claimBounty(bountyId: number, userId: number): Promise<Bounty | undefined>;
  updateBountyProgress(bountyId: number, progress: number): Promise<Bounty | undefined>;

  seedData(): Promise<void>;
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
    const user = await this.getUserById(userId);
    if (!user) return;

    await db.update(users).set({
      joinedHoods: user.joinedHoods.filter(h => h !== hoodId),
    }).where(eq(users.id, userId));

    await db.update(neighborhoods).set({
      memberCount: sql`GREATEST(${neighborhoods.memberCount} - 1, 0)`,
    }).where(eq(neighborhoods.id, hoodId));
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

  async claimBounty(bountyId: number, userId: number): Promise<Bounty | undefined> {
    const [b] = await db.update(bounties).set({
      assignedUserId: userId,
      status: "active",
    }).where(eq(bounties.id, bountyId)).returning();
    return b;
  }

  async updateBountyProgress(bountyId: number, progress: number): Promise<Bounty | undefined> {
    const bounty = await this.getBounty(bountyId);
    if (!bounty) return undefined;

    const newStatus = progress >= bounty.total ? "completed" : bounty.status;
    const [b] = await db.update(bounties).set({
      progress,
      status: newStatus,
    }).where(eq(bounties.id, bountyId)).returning();

    if (newStatus === "completed" && bounty.assignedUserId) {
      await this.addLedgerEntry(bounty.assignedUserId, bounty.reward, `Bounty completed: ${bounty.title}`);
    }
    return b;
  }

  async seedData(): Promise<void> {
    const existingHoods = await db.select().from(neighborhoods);
    if (existingHoods.length > 0) return;

    await db.insert(neighborhoods).values([
      { id: "systems", name: "Systems Engineering", description: "Infrastructure, backend architecture, and distributed systems. The backbone of the new web.", icon: "🔌", cover: "/assets/server-room.jpg", memberCount: 12400, status: "active" },
      { id: "voxel", name: "Voxel Architects", description: "Building the metaverse one cube at a time. Structure, form, and digital concrete.", icon: "🏗️", cover: "/assets/brutalist-arch.jpg", memberCount: 8200, status: "active" },
      { id: "logic", name: "Logic Gates", description: "Algorithms, competitive programming, and pure logic. If it compiles, it is truth.", icon: "💾", cover: "/assets/code-matrix.jpg", memberCount: 15100, status: "active" },
      { id: "pixel", name: "Pixel Art", description: "Low-res masterpieces and sprite work. Every pixel counts.", icon: "👾", cover: "", memberCount: 12400, status: "active" },
      { id: "shader", name: "Shader Dev", description: "GLSL wizardry and math art. Rendering reality from equations.", icon: "💻", cover: "", memberCount: 8200, status: "active" },
      { id: "cozy", name: "Cozy UI", description: "Soft interfaces and warm gradients. Design for comfort.", icon: "☕", cover: "", memberCount: 15100, status: "active" },
    ]);

    await db.insert(users).values([
      { username: "sys_admin_01", password: "", displayName: "sys_admin_01", bio: "Root access granted. Infrastructure is my passion.", avatar: "/assets/circuit-board.jpg", role: "admin", balance: 5000, interests: ["systems", "logic"], joinedHoods: ["systems", "logic"] },
      { username: "voxel_builder", password: "", displayName: "voxel_builder", bio: "Building digital architecture one block at a time.", avatar: "/assets/brutalist-arch.jpg", role: "citizen", balance: 3000, interests: ["voxel", "pixel"], joinedHoods: ["voxel", "pixel"] },
      { username: "logic_gate_keeper", password: "", displayName: "logic_gate_keeper", bio: "Boolean is truth. Everything else is undefined.", avatar: "/assets/code-matrix.jpg", role: "citizen", balance: 8000, interests: ["logic", "systems"], joinedHoods: ["logic", "systems"] },
    ]);

    const allUsers = await db.select().from(users);
    const sysAdmin = allUsers.find(u => u.username === "sys_admin_01");
    const voxelBuilder = allUsers.find(u => u.username === "voxel_builder");
    const logicKeeper = allUsers.find(u => u.username === "logic_gate_keeper");

    if (sysAdmin && voxelBuilder && logicKeeper) {
      await db.insert(posts).values([
        { authorId: sysAdmin.id, neighborhoodId: "systems", content: "Deployed the new mesh network protocol. Latency dropped by 40%. The swarm intelligence is finally synchronizing correctly. [LOG_ID: 8472]", image: "/assets/server-room.jpg", likes: 420, replyCount: 23 },
        { authorId: voxelBuilder.id, neighborhoodId: "voxel", content: "Optimizing the rendering pipeline for the new mega-structure. We're hitting polygon limits on the legacy clusters. Need advice on culling strategies.", likes: 128, replyCount: 45 },
        { authorId: logicKeeper.id, neighborhoodId: "logic", content: "Just refactored the entire state machine. The new truth tables are cleaner than my apartment. 01101001 01100110.", image: "/assets/circuit-board.jpg", likes: 1024, replyCount: 64 },
      ]);

      await db.insert(bounties).values([
        { title: "Curate the Cozy Corner", description: "Post 5 high-quality examples of cozy UI interfaces in the #CozyUI neighborhood.", reward: 500, difficulty: "Easy", status: "available", progress: 0, total: 5, expiresAt: "2d left" },
        { title: "Bug Hunter: Beta", description: "Report 3 valid bugs in the new Isometric Engine preview build.", reward: 1500, difficulty: "Hard", status: "available", progress: 0, total: 3, expiresAt: "5d left" },
        { title: "Community Greeter", description: "Welcome 10 new users in the Onboarding channel.", reward: 300, difficulty: "Easy", status: "completed", progress: 10, total: 10, expiresAt: "Completed" },
        { title: "Shader Wizardry", description: "Create a shader that runs under 60fps on mobile and share the code.", reward: 2000, difficulty: "Expert", status: "available", progress: 0, total: 1, expiresAt: "1w left" },
      ]);
    }
  }
}

export const storage = new DatabaseStorage();
