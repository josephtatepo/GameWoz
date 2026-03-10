import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPostSchema, insertDirectMessageSchema } from "@shared/schema";
import { moderateContent } from "./ai-moderation";
import { createClient } from "@supabase/supabase-js";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;
const GOD_EMAIL = "kaisan786oioioi@gmail.com";
const DEFAULT_HOOD = "gamewoz-fans";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}-${req.path}`;
    const now = Date.now();
    const entry = rateLimitMap.get(key);

    if (!entry || now > entry.resetAt) {
      rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      res.status(429).json({ error: "Rate limit exceeded" });
      return;
    }

    entry.count++;
    next();
  };
}

async function supabaseAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    (req as any).supabaseUser = null;
    return next();
  }

  const token = authHeader.replace("Bearer ", "");
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      (req as any).supabaseUser = null;
      return next();
    }
    (req as any).supabaseUser = user;

    const appUser = await storage.getUserBySupabaseId(user.id);
    if (appUser) {
      (req as any).appUser = appUser;
    }
    next();
  } catch {
    (req as any).supabaseUser = null;
    next();
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!(req as any).appUser) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}

function requireGod(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).appUser;
  if (!user || user.role !== "god") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(supabaseAuth);
  registerObjectStorageRoutes(app);

  app.get("/api/config", (_req: Request, res: Response) => {
    res.json({
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    const supabaseUser = (req as any).supabaseUser;
    if (!supabaseUser) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    let appUser = (req as any).appUser;
    if (!appUser) {
      const email = supabaseUser.email || "";
      const name = supabaseUser.user_metadata?.full_name ||
                   supabaseUser.user_metadata?.name ||
                   supabaseUser.user_metadata?.preferred_username ||
                   email.split("@")[0] || "citizen";
      const avatar = supabaseUser.user_metadata?.avatar_url ||
                     supabaseUser.user_metadata?.picture || "";

      let username = name.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20);
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        username = `${username}_${Date.now().toString(36).slice(-4)}`;
      }

      appUser = await storage.createUser({
        supabaseId: supabaseUser.id,
        username,
        displayName: name,
        email,
        avatar,
      });
      await storage.updateUser(appUser.id, { handle: username });
      await storage.addLedgerEntry(appUser.id, 500, "Genesis Grant");

      if (email.toLowerCase() === GOD_EMAIL) {
        appUser = (await storage.updateUser(appUser.id, { role: "god", displayName: "Kaisan", balance: 999999999 }))!;
        await storage.addLedgerEntry(appUser.id, 999999499, "God Mode - Infinite WozBucks");
      }

      const defaultHood = await storage.getNeighborhood(DEFAULT_HOOD);
      if (defaultHood) {
        await storage.joinNeighborhood(appUser.id, DEFAULT_HOOD);
      }
      appUser = (await storage.getUserById(appUser.id))!;
    } else {
      if (appUser.email?.toLowerCase() === GOD_EMAIL) {
        if (appUser.role !== "god" || appUser.balance < 999999999) {
          appUser = (await storage.updateUser(appUser.id, { role: "god", balance: 999999999 }))!;
        }
      }
    }

    const { password, ...safeUser } = appUser;
    res.json(safeUser);
  });

  app.get("/api/neighborhoods", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    const hoods = await storage.getNeighborhoods();
    res.json(hoods);
  });

  app.get("/api/neighborhoods/:id", rateLimit(60, 60000), async (req: Request, res: Response) => {
    const hood = await storage.getNeighborhood(req.params.id as string);
    if (!hood) {
      res.status(404).json({ error: "Neighborhood not found" });
      return;
    }
    res.json(hood);
  });

  app.patch("/api/neighborhoods/:id", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const hood = await storage.getNeighborhood(req.params.id as string);
    if (!hood) {
      res.status(404).json({ error: "Neighborhood not found" });
      return;
    }
    if (hood.founderId !== user.id && user.role !== "god") {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    const { cover, icon, description, name, accessMode, vibeRules } = req.body;
    const updates: any = {};
    if (cover !== undefined) updates.cover = cover;
    if (icon !== undefined) updates.icon = icon;
    if (description !== undefined) updates.description = description;
    if (name !== undefined) updates.name = name;
    if (accessMode !== undefined) updates.accessMode = accessMode;
    if (vibeRules !== undefined) updates.vibeRules = vibeRules;
    const updated = await storage.updateNeighborhood(req.params.id as string, updates);
    res.json(updated);
  });

  app.post("/api/neighborhoods/:id/join", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    await storage.joinNeighborhood(user.id, req.params.id as string);
    const updated = await storage.getUserById(user.id);
    const { password, ...safeUser } = updated!;
    res.json(safeUser);
  });

  app.post("/api/neighborhoods/:id/leave", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const hoodId = req.params.id as string;
    if (hoodId === DEFAULT_HOOD) {
      res.status(400).json({ error: "Cannot leave the official GameWoz Fans hub" });
      return;
    }
    const user = (req as any).appUser;
    await storage.leaveNeighborhood(user.id, hoodId);
    const updated = await storage.getUserById(user.id);
    const { password, ...safeUser } = updated!;
    res.json(safeUser);
  });

  app.post("/api/neighborhoods", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const { name, description, icon, accessMode } = req.body;
    if (!name || !description) {
      res.status(400).json({ error: "Name and description are required" });
      return;
    }
    if (name.length < 2 || name.length > 50) {
      res.status(400).json({ error: "Name must be 2-50 characters" });
      return;
    }
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    if (!id) {
      res.status(400).json({ error: "Invalid neighborhood name" });
      return;
    }
    const existing = await storage.getNeighborhood(id);
    if (existing) {
      res.status(400).json({ error: "A neighborhood with a similar name already exists" });
      return;
    }
    const hood = await storage.createNeighborhood({
      id,
      name,
      description,
      icon: icon || "🏘️",
      cover: "",
      founderId: user.id,
      vibeRules: "",
      status: "active",
      accessMode: accessMode || "open",
      maxMembers: 0,
      memberCount: 1,
    });
    await storage.joinNeighborhood(user.id, id);
    res.status(201).json(hood);
  });

  app.get("/api/neighborhoods/:id/members", rateLimit(30, 60000), async (req: Request, res: Response) => {
    const members = await storage.getNeighborhoodMembers(req.params.id as string);
    const safe = members.map(m => {
      const { password, ...rest } = m;
      return rest;
    });
    res.json(safe);
  });

  app.post("/api/neighborhoods/:id/kick", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const hoodId = req.params.id as string;
    const { userId: targetId } = req.body;
    if (hoodId === DEFAULT_HOOD) {
      res.status(400).json({ error: "Cannot kick from the official hub" });
      return;
    }
    const hood = await storage.getNeighborhood(hoodId);
    if (!hood) {
      res.status(404).json({ error: "Neighborhood not found" });
      return;
    }
    if (hood.founderId !== user.id && user.role !== "god") {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    await storage.kickMember(targetId, hoodId);
    res.json({ ok: true });
  });

  app.get("/api/posts", rateLimit(60, 60000), async (req: Request, res: Response) => {
    const neighborhoodId = req.query.hood as string | undefined;
    const userIdParam = req.query.userId as string | undefined;

    if (userIdParam) {
      const userPosts = await storage.getPostsByUser(parseInt(userIdParam));
      res.json(userPosts.map(p => ({ ...p, liked: false, author: null })));
      return;
    }

    const postsData = await storage.getPosts(neighborhoodId);
    const userId = (req as any).appUser?.id;

    const postsWithLikes = await Promise.all(postsData.map(async (post) => {
      const liked = userId ? await storage.isPostLiked(post.id, userId) : false;
      const { password, ...safeAuthor } = post.author;
      return { ...post, author: safeAuthor, liked };
    }));

    res.json(postsWithLikes);
  });

  app.post("/api/posts", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    try {
      const parsed = insertPostSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const user = (req as any).appUser;
      const safetyScore = await moderateContent(parsed.data.content);

      if (safetyScore < 0.3) {
        res.status(400).json({ error: "Content flagged by safety system. Please revise your post." });
        return;
      }

      const post = await storage.createPost(user.id, parsed.data, safetyScore);
      await storage.addLedgerEntry(user.id, 10, "Posted in neighborhood");
      res.status(201).json(post);
    } catch (error) {
      console.error("Post creation error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.post("/api/posts/:id/like", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const postId = parseInt(req.params.id as string);
    const liked = await storage.likePost(postId, user.id);

    if (liked) {
      const post = await storage.getPost(postId);
      if (post && post.authorId !== user.id) {
        await storage.createNotification(post.authorId, "tip", `acknowledged your post`, user.id);
        await storage.addLedgerEntry(post.authorId, 5, "Your post was liked");
        await storage.addLedgerEntry(user.id, 2, "Liked a post");
      }
    }

    res.json({ liked });
  });

  app.delete("/api/posts/:id", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const postId = parseInt(req.params.id as string);
    const post = await storage.getPost(postId);
    if (!post || (post.authorId !== user.id && user.role !== "god")) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    await storage.deletePost(postId);
    res.json({ ok: true });
  });

  app.get("/api/posts/liked", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const liked = await storage.getLikedPosts(user.id);
    res.json(liked);
  });

  app.get("/api/users/search", requireAuth, rateLimit(30, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const q = (req.query.q as string || "").trim();
    if (!q || q.length < 1 || q.length > 50) {
      res.json([]);
      return;
    }
    const results = await storage.searchUsers(q, user.id);
    const safe = results.map(u => {
      const { password, ...s } = u;
      return s;
    });
    res.json(safe);
  });

  app.get("/api/messages/partners", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const partners = await storage.getConversationPartners(user.id);
    const partnersWithLastMsg = await Promise.all(partners.map(async (p) => {
      const { password, ...safe } = p;
      const msgs = await storage.getDirectMessages(user.id, p.id);
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      return { ...safe, lastMessage: lastMsg?.content || null, lastMessageAt: lastMsg?.createdAt || null };
    }));
    partnersWithLastMsg.sort((a, b) => {
      if (!a.lastMessageAt && !b.lastMessageAt) return 0;
      if (!a.lastMessageAt) return 1;
      if (!b.lastMessageAt) return -1;
      return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
    });
    res.json(partnersWithLastMsg);
  });

  app.get("/api/messages/:userId", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const otherId = parseInt(req.params.userId as string);
    if (isNaN(otherId)) {
      res.status(400).json({ error: "Invalid user ID" });
      return;
    }
    const msgs = await storage.getDirectMessages(user.id, otherId);
    res.json(msgs);
  });

  app.post("/api/messages", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const parsed = insertDirectMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0].message });
      return;
    }
    if (parsed.data.receiverId === user.id) {
      res.status(400).json({ error: "Cannot send messages to yourself" });
      return;
    }
    const receiver = await storage.getUserById(parsed.data.receiverId);
    if (!receiver) {
      res.status(404).json({ error: "Recipient not found" });
      return;
    }
    const friends = await storage.areFriends(user.id, parsed.data.receiverId);
    if (!friends && user.role !== "god") {
      res.status(403).json({ error: "You can only message friends. Send a friend request first!" });
      return;
    }
    const safetyScore = await moderateContent(parsed.data.content);
    if (safetyScore < 0.3) {
      res.status(400).json({ error: "Message flagged by safety system. Please revise." });
      return;
    }
    const msg = await storage.sendDirectMessage(user.id, parsed.data.receiverId, parsed.data.content);
    await storage.createNotification(parsed.data.receiverId, "reply", `sent you a message`, user.id);
    res.status(201).json(msg);
  });

  // === FRIENDS ===

  app.post("/api/friends/request/:userId", requireAuth, rateLimit(10, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId) || targetId === user.id) {
      res.status(400).json({ error: "Invalid user" });
      return;
    }
    const target = await storage.getUserById(targetId);
    if (!target) { res.status(404).json({ error: "User not found" }); return; }
    const existing = await storage.getFriendship(user.id, targetId);
    if (existing) {
      if (existing.status === "accepted") { res.status(400).json({ error: "Already friends" }); return; }
      if (existing.status === "pending") { res.status(400).json({ error: "Friend request already pending" }); return; }
      if (existing.status === "rejected") {
        await storage.removeFriend(user.id, targetId);
      }
    }
    const friendship = await storage.sendFriendRequest(user.id, targetId);
    await storage.createNotification(targetId, "friend_request", `sent you a friend request`, user.id);
    res.status(201).json(friendship);
  });

  app.post("/api/friends/accept/:requestId", requireAuth, rateLimit(10, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const requestId = parseInt(req.params.requestId);
    if (isNaN(requestId)) { res.status(400).json({ error: "Invalid request" }); return; }
    const f = await storage.acceptFriendRequest(requestId, user.id);
    if (!f) { res.status(404).json({ error: "Friend request not found or already handled" }); return; }
    await storage.createNotification(f.requesterId, "friend_accepted", `accepted your friend request`, user.id);
    res.json(f);
  });

  app.post("/api/friends/reject/:requestId", requireAuth, rateLimit(10, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const requestId = parseInt(req.params.requestId);
    if (isNaN(requestId)) { res.status(400).json({ error: "Invalid request" }); return; }
    const f = await storage.rejectFriendRequest(requestId, user.id);
    if (!f) { res.status(404).json({ error: "Friend request not found or already handled" }); return; }
    res.json(f);
  });

  app.delete("/api/friends/:userId", requireAuth, rateLimit(10, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const friendId = parseInt(req.params.userId);
    if (isNaN(friendId)) { res.status(400).json({ error: "Invalid user" }); return; }
    await storage.removeFriend(user.id, friendId);
    res.json({ ok: true });
  });

  app.get("/api/friends", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const friends = await storage.getFriends(user.id);
    res.json(friends.map(f => { const { password, ...safe } = f; return safe; }));
  });

  app.get("/api/friends/requests", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const requests = await storage.getPendingFriendRequests(user.id);
    res.json(requests.map(r => {
      const { password, ...safeRequester } = r.requester;
      return { ...r, requester: safeRequester };
    }));
  });

  app.get("/api/friends/status/:userId", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId)) { res.status(400).json({ error: "Invalid user" }); return; }
    const friendship = await storage.getFriendship(user.id, targetId);
    res.json({
      status: friendship?.status || "none",
      friendshipId: friendship?.id || null,
      isRequester: friendship?.requesterId === user.id,
    });
  });

  // === FOLLOWS ===

  app.post("/api/follow/:userId", requireAuth, rateLimit(30, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId) || targetId === user.id) { res.status(400).json({ error: "Invalid user" }); return; }
    const target = await storage.getUserById(targetId);
    if (!target) { res.status(404).json({ error: "User not found" }); return; }
    const already = await storage.isFollowing(user.id, targetId);
    if (already) { res.status(400).json({ error: "Already following" }); return; }
    const follow = await storage.followUser(user.id, targetId);
    await storage.createNotification(targetId, "follow", `started following you`, user.id);
    res.status(201).json(follow);
  });

  app.delete("/api/follow/:userId", requireAuth, rateLimit(30, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId)) { res.status(400).json({ error: "Invalid user" }); return; }
    await storage.unfollowUser(user.id, targetId);
    res.json({ ok: true });
  });

  app.get("/api/follow/status/:userId", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId)) { res.status(400).json({ error: "Invalid user" }); return; }
    const isFollowing = await storage.isFollowing(user.id, targetId);
    const isFollowedBy = await storage.isFollowing(targetId, user.id);
    res.json({ isFollowing, isFollowedBy });
  });

  app.get("/api/followers/:userId", rateLimit(60, 60000), async (req: Request, res: Response) => {
    const targetId = parseInt(req.params.userId);
    if (isNaN(targetId)) { res.status(400).json({ error: "Invalid user" }); return; }
    const count = await storage.getFollowerCount(targetId);
    const followingCount = await storage.getFollowingCount(targetId);
    res.json({ followers: count, following: followingCount });
  });

  // === NOTIFICATIONS ===

  app.get("/api/notifications", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const notifs = await storage.getNotifications(user.id);
    const safe = notifs.map(n => {
      if (n.actor) {
        const { password, ...safeActor } = n.actor;
        return { ...n, actor: safeActor };
      }
      return n;
    });
    res.json(safe);
  });

  app.post("/api/notifications/read", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    await storage.markNotificationsRead(user.id);
    res.json({ ok: true });
  });

  app.get("/api/wallet", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const entries = await storage.getLedger(user.id);
    const freshUser = await storage.getUserById(user.id);
    res.json({ balance: freshUser?.balance || 0, entries });
  });

  app.get("/api/bounties", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    const b = await storage.getBounties();
    res.json(b);
  });

  app.post("/api/bounties", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const { title, description, reward, difficulty, total, expiresAt } = req.body;
    if (!title || !description || !reward || !difficulty || !total) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const rewardNum = parseInt(reward);
    if (rewardNum < 10 || rewardNum > 100000) {
      res.status(400).json({ error: "Reward must be between 10 and 100,000 WozBucks" });
      return;
    }
    const freshUser = await storage.getUserById(user.id);
    if (!freshUser || freshUser.balance < rewardNum) {
      res.status(400).json({ error: "Not enough WozBucks to fund this bounty" });
      return;
    }
    await storage.addLedgerEntry(user.id, -rewardNum, `Funded bounty: ${title}`);
    const b = await storage.createBounty({
      title, description, reward: rewardNum, difficulty,
      total: parseInt(total), expiresAt: expiresAt || "No expiry",
      createdBy: user.id,
    });
    res.status(201).json(b);
  });

  app.post("/api/bounties/:id/claim", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const bountyId = parseInt(req.params.id as string);
    if (isNaN(bountyId)) {
      res.status(400).json({ error: "Invalid bounty ID" });
      return;
    }
    const bounty = await storage.getBounty(bountyId);
    if (!bounty) {
      res.status(404).json({ error: "Bounty not found" });
      return;
    }
    if (bounty.status !== "available") {
      res.status(400).json({ error: "Bounty is not available" });
      return;
    }
    if (bounty.createdBy === user.id) {
      res.status(400).json({ error: "Cannot claim your own bounty" });
      return;
    }
    const b = await storage.claimBounty(bountyId, user.id);
    if (!b) {
      res.status(404).json({ error: "Failed to claim bounty" });
      return;
    }
    if (bounty.createdBy) {
      await storage.createNotification(bounty.createdBy, "bounty", `claimed your bounty: ${bounty.title}`, user.id);
    }
    res.json(b);
  });

  app.post("/api/bounties/:id/submit", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const bountyId = parseInt(req.params.id as string);
    if (isNaN(bountyId)) {
      res.status(400).json({ error: "Invalid bounty ID" });
      return;
    }
    const { note } = req.body;
    if (!note || !note.trim()) {
      res.status(400).json({ error: "Submission note is required" });
      return;
    }
    const b = await storage.submitBounty(bountyId, user.id, note.trim());
    if (!b) {
      res.status(400).json({ error: "Cannot submit this bounty" });
      return;
    }
    const bounty = await storage.getBounty(bountyId);
    if (bounty?.createdBy) {
      await storage.createNotification(bounty.createdBy, "bounty", `submitted work for bounty: ${bounty.title}`, user.id);
    }
    res.json(b);
  });

  app.post("/api/bounties/:id/approve", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const bountyId = parseInt(req.params.id as string);
    if (isNaN(bountyId)) {
      res.status(400).json({ error: "Invalid bounty ID" });
      return;
    }
    const bounty = await storage.getBounty(bountyId);
    if (!bounty) {
      res.status(404).json({ error: "Bounty not found" });
      return;
    }
    if (bounty.createdBy !== user.id && user.role !== "god") {
      res.status(403).json({ error: "Only the bounty creator can approve" });
      return;
    }
    if (bounty.status !== "submitted") {
      res.status(400).json({ error: "Bounty is not pending approval" });
      return;
    }
    const b = await storage.completeBounty(bountyId);
    if (!b) {
      res.status(400).json({ error: "Failed to complete bounty" });
      return;
    }
    if (bounty.assignedUserId) {
      await storage.createNotification(bounty.assignedUserId, "bounty", `approved your bounty submission: ${bounty.title} — ${bounty.reward} WB earned!`, user.id);
    }
    res.json(b);
  });

  app.post("/api/bounties/:id/reject", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const bountyId = parseInt(req.params.id as string);
    if (isNaN(bountyId)) {
      res.status(400).json({ error: "Invalid bounty ID" });
      return;
    }
    const bounty = await storage.getBounty(bountyId);
    if (!bounty) {
      res.status(404).json({ error: "Bounty not found" });
      return;
    }
    if (bounty.createdBy !== user.id && user.role !== "god") {
      res.status(403).json({ error: "Only the bounty creator can reject" });
      return;
    }
    if (bounty.status !== "submitted" && bounty.status !== "active") {
      res.status(400).json({ error: "Bounty cannot be rejected in its current state" });
      return;
    }
    const b = await storage.cancelBounty(bountyId);
    if (!b) {
      res.status(400).json({ error: "Failed to reject bounty" });
      return;
    }
    if (bounty.assignedUserId) {
      await storage.createNotification(bounty.assignedUserId, "bounty", `rejected your submission for: ${bounty.title}`, user.id);
    }
    res.json(b);
  });

  app.post("/api/users/:id/tip", requireAuth, rateLimit(10, 60000), async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const targetId = parseInt(req.params.id as string);
    const { amount } = req.body;
    const tipAmount = parseInt(amount);

    if (!tipAmount || tipAmount < 1 || tipAmount > 10000) {
      res.status(400).json({ error: "Tip amount must be between 1 and 10,000" });
      return;
    }
    if (targetId === user.id) {
      res.status(400).json({ error: "Cannot tip yourself" });
      return;
    }
    const freshUser = await storage.getUserById(user.id);
    if (!freshUser || freshUser.balance < tipAmount) {
      res.status(400).json({ error: "Not enough WozBucks" });
      return;
    }
    const target = await storage.getUserById(targetId);
    if (!target) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    await storage.addLedgerEntry(user.id, -tipAmount, `Tipped @${target.handle || target.username}`);
    await storage.addLedgerEntry(targetId, tipAmount, `Tip from @${freshUser.handle || freshUser.username}`);
    await storage.createNotification(targetId, "tip", `tipped you ${tipAmount} WozBucks`, user.id);
    res.json({ ok: true });
  });

  app.get("/api/users/:id", rateLimit(60, 60000), async (req: Request, res: Response) => {
    const id = parseInt(req.params.id as string);
    const user = await storage.getUserById(id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const { password, ...safeUser } = user;
    res.json(safeUser);
  });

  app.patch("/api/users/me", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const { displayName, bio, interests, handle, avatar, coverPhoto, showWozBucks, gender, builderType } = req.body;
    const updates: any = {};
    if (displayName) updates.displayName = displayName;
    if (bio !== undefined) updates.bio = bio;
    if (interests) updates.interests = interests;
    if (avatar !== undefined) updates.avatar = avatar;
    if (coverPhoto !== undefined) updates.coverPhoto = coverPhoto;
    if (showWozBucks !== undefined) updates.showWozBucks = !!showWozBucks;
    if (gender !== undefined) updates.gender = gender;
    if (builderType !== undefined) updates.builderType = builderType;
    if (handle !== undefined) {
      const cleaned = handle.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30);
      if (cleaned.length < 2) {
        res.status(400).json({ error: "Handle must be at least 2 characters" });
        return;
      }
      const existing = await storage.getUserByHandle(cleaned);
      if (existing && existing.id !== user.id) {
        res.status(400).json({ error: "Handle already taken" });
        return;
      }
      updates.handle = cleaned;
    }
    const updated = await storage.updateUser(user.id, updates);
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const { password, ...safeUser } = updated;
    res.json(safeUser);
  });

  app.get("/api/admin/users", requireAuth, requireGod, async (_req: Request, res: Response) => {
    const allUsers = await storage.getAllUsers();
    const safe = allUsers.map(u => {
      const { password, ...rest } = u;
      return rest;
    });
    res.json(safe);
  });

  app.post("/api/admin/users/:id/ban", requireAuth, requireGod, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id as string);
    const target = await storage.getUserById(userId);
    if (!target) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    if (target.role === "god") {
      res.status(403).json({ error: "Cannot ban a god user" });
      return;
    }
    const updated = await storage.banUser(userId);
    res.json(updated);
  });

  app.post("/api/admin/users/:id/unban", requireAuth, requireGod, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id as string);
    const updated = await storage.unbanUser(userId);
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(updated);
  });

  app.delete("/api/admin/users/:id", requireAuth, requireGod, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id as string);
    const target = await storage.getUserById(userId);
    if (!target) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    if (target.role === "god") {
      res.status(403).json({ error: "Cannot delete a god user" });
      return;
    }
    await storage.deleteUserAdmin(userId);
    res.json({ ok: true });
  });

  app.patch("/api/admin/users/:id", requireAuth, requireGod, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id as string);
    const { displayName, bio, role } = req.body;
    const updates: any = {};
    if (displayName !== undefined) updates.displayName = displayName;
    if (bio !== undefined) updates.bio = bio;
    if (role !== undefined) updates.role = role;
    const updated = await storage.updateUser(userId, updates);
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const { password, ...safeUser } = updated;
    res.json(safeUser);
  });

  app.post("/api/admin/users/:id/grant", requireAuth, requireGod, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id as string);
    const { amount, reason } = req.body;
    const grantAmount = parseInt(amount);
    if (!grantAmount || grantAmount < 1 || grantAmount > 1000000) {
      res.status(400).json({ error: "Amount must be between 1 and 1,000,000" });
      return;
    }
    const target = await storage.getUserById(userId);
    if (!target) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    await storage.addLedgerEntry(userId, grantAmount, reason || `Admin grant from Kaisan`);
    const updated = await storage.getUserById(userId);
    const { password, ...safeUser } = updated!;
    res.json(safeUser);
  });

  app.post("/api/admin/pulse", requireAuth, requireGod, async (req: Request, res: Response) => {
    const user = (req as any).appUser;
    const { content } = req.body;
    if (!content || typeof content !== "string" || content.trim().length === 0) {
      res.status(400).json({ error: "Content is required" });
      return;
    }
    const msg = await storage.createPulseMessage(user.id, "Kaisan", content.trim());
    res.status(201).json(msg);
  });

  app.get("/api/pulse", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    const messages = await storage.getPulseMessages();
    res.json(messages);
  });

  app.delete("/api/admin/posts/:id", requireAuth, requireGod, async (req: Request, res: Response) => {
    const postId = parseInt(req.params.id as string);
    await storage.deletePost(postId);
    res.json({ ok: true });
  });

  app.get("/api/admin/stats", requireAuth, requireGod, async (_req: Request, res: Response) => {
    const allUsers = await storage.getAllUsers();
    const allPosts = await storage.getPosts(undefined, 9999);
    const hoods = await storage.getNeighborhoods();
    res.json({
      totalUsers: allUsers.filter(u => !u.deleted).length,
      totalPosts: allPosts.length,
      totalNeighborhoods: hoods.length,
      bannedUsers: allUsers.filter(u => u.role === "banned").length,
    });
  });

  // ─── BloxPulse Routes ─────────────────────────────────────────
  const bloxpulse = await import("./bloxpulse");

  app.get("/api/bloxpulse/overview", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    try {
      const overview = await bloxpulse.getOverview();
      res.json(overview);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/platform-ccu", rateLimit(60, 60000), async (req: Request, res: Response) => {
    try {
      const range = (req.query.range as string) || "24h";
      const history = await bloxpulse.getPlatformCcuHistory(range);
      res.json(history);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/rankings", rateLimit(60, 60000), async (req: Request, res: Response) => {
    try {
      const sort = (req.query.sort as string) || "ccu";
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const rankings = await bloxpulse.getRankings(sort, page, limit);
      res.json(rankings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/game/:universeId", rateLimit(60, 60000), async (req: Request, res: Response) => {
    try {
      const game = await bloxpulse.getGameDetail(req.params.universeId);
      if (!game) {
        res.status(404).json({ error: "Game not found" });
        return;
      }
      res.json(game);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/game/:universeId/history", rateLimit(60, 60000), async (req: Request, res: Response) => {
    try {
      const range = (req.query.range as string) || "24h";
      const history = await bloxpulse.getCcuHistory(req.params.universeId, range);
      res.json(history);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/game/:universeId/servers", rateLimit(30, 60000), async (req: Request, res: Response) => {
    try {
      const game = await bloxpulse.getGameDetail(req.params.universeId);
      const placeId = (game as any)?.placeId || (game as any)?.rootPlaceId;
      if (!placeId) {
        res.json([]);
        return;
      }
      const servers = await bloxpulse.fetchGameServers(String(placeId));
      res.json(servers);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/search", rateLimit(30, 60000), async (req: Request, res: Response) => {
    try {
      const q = (req.query.q as string) || "";
      if (q.length < 2) {
        res.json([]);
        return;
      }
      const results = await bloxpulse.searchGames(q);
      res.json(results);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/bloxpulse/trending", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    try {
      const trending = await bloxpulse.getTrending();
      res.json(trending);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return httpServer;
}
