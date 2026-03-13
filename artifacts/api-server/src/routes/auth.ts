import { Router } from "express";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { db, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response } from "express";

const router = Router();

function formatProfile(p: typeof profilesTable.$inferSelect) {
  return {
    id: p.id,
    email: p.email,
    tier: p.tier,
    dailyCredits: p.dailyCredits,
    referralCode: p.referralCode,
    whopCustomerId: p.whopCustomerId,
    createdAt: p.createdAt,
  };
}

router.post("/auth/signup", async (req: Request, res: Response) => {
  try {
    const { email, password, referralCode: usedCode } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }

    const existing = await db.select().from(profilesTable).where(eq(profilesTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const referralCode = nanoid(8).toUpperCase();

    const [profile] = await db.insert(profilesTable).values({
      email,
      passwordHash,
      referralCode,
      tier: "free",
      dailyCredits: 3,
    }).returning();

    if (usedCode && profile) {
      const referrer = await db.select().from(profilesTable).where(eq(profilesTable.referralCode, usedCode)).limit(1);
      if (referrer.length > 0) {
        const { referralsTable } = await import("@workspace/db");
        await db.insert(referralsTable).values({ referrerId: referrer[0].id, referredId: profile.id });
      }
    }

    (req.session as any).userId = profile.id;
    res.status(201).json(formatProfile(profile));
  } catch (err) {
    console.error("signup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }

    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.email, email)).limit(1);
    if (!profile) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, profile.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const now = new Date();
    const resetAt = new Date(profile.creditsResetAt);
    const hoursSinceReset = (now.getTime() - resetAt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceReset >= 24 && profile.tier === "free") {
      await db.update(profilesTable)
        .set({ dailyCredits: 3, creditsResetAt: now })
        .where(eq(profilesTable.id, profile.id));
      profile.dailyCredits = 3;
    }

    (req.session as any).userId = profile.id;
    res.json(formatProfile(profile));
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/auth/me", async (req: Request, res: Response) => {
  try {
    const userId = (req.session as any)?.userId;
    if (!userId) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, userId)).limit(1);
    if (!profile) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    const now = new Date();
    const resetAt = new Date(profile.creditsResetAt);
    const hoursSinceReset = (now.getTime() - resetAt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceReset >= 24 && profile.tier === "free") {
      await db.update(profilesTable)
        .set({ dailyCredits: 3, creditsResetAt: now })
        .where(eq(profilesTable.id, profile.id));
      profile.dailyCredits = 3;
    }

    res.json(formatProfile(profile));
  } catch (err) {
    console.error("auth/me error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

export default router;
