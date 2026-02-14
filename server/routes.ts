import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, insertPostSchema, insertDirectMessageSchema } from "@shared/schema";
import { moderateContent } from "./ai-moderation";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";

const PgSession = connectPgSimple(session);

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

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      store: new PgSession({
        pool: pool as any,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "gamewoz-secret-key-change-in-prod",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 14 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) return done(null, false, { message: "User not found" });
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return done(null, false, { message: "Invalid password" });
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUserById(id);
      done(null, user || null);
    } catch (err) {
      done(err);
    }
  });

  await storage.seedData();

  app.post("/api/auth/register", rateLimit(5, 60000), async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        res.status(409).json({ error: "Username already taken" });
        return;
      }

      const user = await storage.createUser(parsed.data);
      await storage.addLedgerEntry(user.id, 500, "Genesis Grant");

      req.login(user, (err) => {
        if (err) {
          res.status(500).json({ error: "Login failed after registration" });
          return;
        }
        const { password, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", rateLimit(5, 60000), (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        res.status(401).json({ error: info?.message || "Invalid credentials" });
        return;
      }
      req.login(user, (err) => {
        if (err) return next(err);
        const { password, ...safeUser } = user;
        res.json(safeUser);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.logout(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (!req.isAuthenticated()) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    const user = req.user as any;
    const { password, ...safeUser } = user;
    res.json(safeUser);
  });

  app.get("/api/auth/check-username/:username", async (req: Request, res: Response) => {
    const username = req.params.username as string;
    const existing = await storage.getUserByUsername(username);
    res.json({ available: !existing });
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

  app.post("/api/neighborhoods/:id/join", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    await storage.joinNeighborhood(user.id, req.params.id as string);
    const updated = await storage.getUserById(user.id);
    const { password, ...safeUser } = updated!;
    res.json(safeUser);
  });

  app.post("/api/neighborhoods/:id/leave", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    await storage.leaveNeighborhood(user.id, req.params.id as string);
    const updated = await storage.getUserById(user.id);
    const { password, ...safeUser } = updated!;
    res.json(safeUser);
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

    let userId: number | undefined;
    if (req.isAuthenticated()) {
      userId = (req.user as any).id;
    }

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

      const user = req.user as any;
      const safetyScore = await moderateContent(parsed.data.content);

      if (safetyScore < 0.3) {
        res.status(400).json({ error: "Content flagged by safety system. Please revise your post." });
        return;
      }

      const post = await storage.createPost(user.id, parsed.data, safetyScore);
      res.status(201).json(post);
    } catch (error) {
      console.error("Post creation error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.post("/api/posts/:id/like", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const postId = parseInt(req.params.id as string);
    const liked = await storage.likePost(postId, user.id);

    if (liked) {
      const post = await storage.getPost(postId);
      if (post && post.authorId !== user.id) {
        await storage.createNotification(post.authorId, "tip", `acknowledged your post`, user.id);
      }
    }

    res.json({ liked });
  });

  app.delete("/api/posts/:id", requireAuth, async (req: Request, res: Response) => {
    const user = req.user as any;
    const postId = parseInt(req.params.id as string);
    const post = await storage.getPost(postId);
    if (!post || post.authorId !== user.id) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    await storage.deletePost(postId);
    res.json({ ok: true });
  });

  app.get("/api/messages/partners", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const partners = await storage.getConversationPartners(user.id);
    const safePartners = partners.map(p => {
      const { password, ...safe } = p;
      return safe;
    });
    res.json(safePartners);
  });

  app.get("/api/messages/:userId", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const otherId = parseInt(req.params.userId as string);
    const msgs = await storage.getDirectMessages(user.id, otherId);
    res.json(msgs);
  });

  app.post("/api/messages", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const parsed = insertDirectMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0].message });
      return;
    }
    const msg = await storage.sendDirectMessage(user.id, parsed.data.receiverId, parsed.data.content);
    await storage.createNotification(parsed.data.receiverId, "reply", `sent you a message`, user.id);
    res.status(201).json(msg);
  });

  app.get("/api/notifications", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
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
    const user = req.user as any;
    await storage.markNotificationsRead(user.id);
    res.json({ ok: true });
  });

  app.get("/api/wallet", requireAuth, rateLimit(60, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const entries = await storage.getLedger(user.id);
    const freshUser = await storage.getUserById(user.id);
    res.json({ balance: freshUser?.balance || 0, entries });
  });

  app.get("/api/bounties", rateLimit(60, 60000), async (_req: Request, res: Response) => {
    const b = await storage.getBounties();
    res.json(b);
  });

  app.post("/api/bounties/:id/claim", requireAuth, rateLimit(5, 60000), async (req: Request, res: Response) => {
    const user = req.user as any;
    const bountyId = parseInt(req.params.id as string);
    const b = await storage.claimBounty(bountyId, user.id);
    if (!b) {
      res.status(404).json({ error: "Bounty not found" });
      return;
    }
    res.json(b);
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
    const user = req.user as any;
    const { displayName, bio, interests } = req.body;
    const updated = await storage.updateUser(user.id, {
      ...(displayName && { displayName }),
      ...(bio !== undefined && { bio }),
      ...(interests && { interests }),
    });
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const { password, ...safeUser } = updated;
    res.json(safeUser);
  });

  return httpServer;
}
