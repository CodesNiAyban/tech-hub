import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import db from "@/lib/db";

const cooldown = 300;
const dailyPerClient = 5;
const dailyTotal = 50;

export async function reserveGuestQuiz(headers: Headers) {
  // Only trust the platform's address. Local runs share one quota.
  const ip = process.env.VERCEL ? headers.get("x-vercel-forwarded-for") : "127.0.0.1";
  const key = process.env.GROQ_API_KEY;
  if (!ip || !isIP(ip) || !key) throw new Error("Guest quiz unavailable");
  const client = createHmac("sha256", key).update("guest-quiz:" + ip).digest("hex");

  return db.$transaction(async tx => {
    // Serialize admission across serverless instances. Release before calling Groq.
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(913247, 1)`;
    const now = Date.now();
    const day = new Date(now);
    day.setUTCHours(0, 0, 0, 0);
    const reset = Math.ceil((day.getTime() + 86400000 - now) / 1000);
    const recent = new Date(now - cooldown * 1000);
    // Keep attempts just before midnight until their cooldown ends.
    const cutoff = new Date(Math.min(day.getTime(), recent.getTime()));
    await tx.guestQuizAttempt.deleteMany({ where: { createdAt: { lt: cutoff } } });
    const attempts = await tx.guestQuizAttempt.findMany({
      orderBy: { createdAt: "desc" }, select: { client: true, createdAt: true },
    });
    const today = attempts.filter(a => a.createdAt >= day);
    const mine = today.filter(a => a.client === client);
    const last = attempts.find(a => a.client === client);
    const wait = last ? Math.ceil((last.createdAt.getTime() - recent.getTime()) / 1000) : 0;
    const full = mine.length >= dailyPerClient || today.length >= dailyTotal;
    if (full || wait > 0) return { allowed: false, seconds: full ? Math.max(wait, reset) : wait };
    await tx.guestQuizAttempt.create({ data: { client, createdAt: new Date(now) } });
    const reachedLimit = mine.length + 1 >= dailyPerClient || today.length + 1 >= dailyTotal;
    return { allowed: true, seconds: reachedLimit ? Math.max(cooldown, reset) : cooldown };
  }, { timeout: 10000 });
}
