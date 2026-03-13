import { Router } from "express";
import { db, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response } from "express";

const router = Router();

router.get("/profile", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, userId)).limit(1);
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    res.json({
      id: profile.id,
      email: profile.email,
      tier: profile.tier,
      dailyCredits: profile.dailyCredits,
      referralCode: profile.referralCode,
      whopCustomerId: profile.whopCustomerId,
      createdAt: profile.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/profile", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const { email } = req.body;
    const [profile] = await db.update(profilesTable)
      .set({ email, updatedAt: new Date() })
      .where(eq(profilesTable.id, userId))
      .returning();
    res.json({
      id: profile.id,
      email: profile.email,
      tier: profile.tier,
      dailyCredits: profile.dailyCredits,
      referralCode: profile.referralCode,
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
