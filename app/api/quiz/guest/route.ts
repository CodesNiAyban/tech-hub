import { NextResponse } from "next/server";
import { z } from "zod";
import { reserveGuestQuiz } from "@/lib/guest-quota";
import { generateQuestions } from "@/lib/quiz-generator";

const schema = z.object({
  topic: z.string().trim().min(2).max(64).regex(/^[\p{L}\p{N} .+#&()'\-/,]+$/u),
  level: z.enum(["Easy", "Medium", "Hard"]),
}).strict();

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 1024) {
    return NextResponse.json({ error: "Use a short topic." }, { status: 400 });
  }
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({ error: "Enter a topic in 2–64 characters, like C++ or SQL joins." }, { status: 400 });
  }
  let seconds = 0;
  try {
    const quota = await reserveGuestQuiz(request.headers);
    seconds = quota.seconds;
    if (!quota.allowed) {
      return NextResponse.json({ error: "Guest limit reached. Try a ready-made quiz while you wait." },
        { status: 429, headers: { "Retry-After": String(seconds) } });
    }
    const rows = await generateQuestions({ ...input.data, amount: 3, type: "mcq" }, true);
    const questions = rows.map(row => {
      if (!("options" in row)) throw new Error("Missing options");
      return { question: row.question, answer: row.answer, options: JSON.parse(row.options) };
    });
    return NextResponse.json({ questions, seconds });
  } catch {
    return NextResponse.json({ error: "Quiz generation is unavailable. Try a ready-made quiz." },
      { status: 503, headers: { "Retry-After": String(seconds || 30) } });
  }
}
