import { canView, plan, previousComplete } from "@/lib/subscription";
import { getChapter } from "@/actions/get-chapter";
import { chapterQuizSchema, endGameSchema } from "@/app/(dashboard)/(routes)/teacher/courses/_components/_utils/form-validation";
import db from "@/lib/db";
import { generateQuestions } from "@/lib/quiz-generator";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ZodError } from "zod";

export async function POST(
    req: Request,
    { params }: { params: Promise<{ chapterId: string; courseId: string }> }
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { chapterId, courseId } = await params;
        const enrollment = await db.enrollees.findUnique({
            where: { userId_courseId: { userId, courseId } },
        });
        if (!enrollment) return NextResponse.json({ error: "Enrollment required" }, { status: 403 });
        const [{ chapter: lesson, course, purchase }, customer] = await Promise.all([
            getChapter({ userId, courseId, chapterId }),
            db.stripeCustomer.findUnique({ where: { userId } }),
        ]);
        if (!lesson?.quiz || !course || !canView(lesson.subscription, plan(customer), !!purchase || course.price === 0)
            || !previousComplete(course.chapters, chapterId)) {
            return NextResponse.json({ error: "Quiz locked" }, { status: 403 });
        }
        const settings = await db.quizSetting.findFirst({
            where: { chapterId, chapter: { courseId } },
            include: { chapter: { include: { course: true } } },
        });
        if (!settings) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
        const { chapter } = settings;
        const input = chapterQuizSchema.parse({
            topic: settings.topic, amount: settings.amount, type: settings.gameType, level: settings.level,
            courseTitle: chapter.course.title, chapterTitle: chapter.title,
            courseDescription: chapter.course.description, chapterDescription: chapter.description,
        });
        const { topic, type, level } = input;
        const questions = await generateQuestions(input);
        const game = await db.chapterQuiz.create({
            data: {
                gameType: type, userId, topic, level, chapterId,
                questions: { createMany: { data: questions } },
            },
        });

        return NextResponse.json({ gameId: game.id }, { status: 200 });
    } catch (error) {
        console.log("[CHAPTER_QUIZ_GAME]", error);
        if (error instanceof ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        } else {
            return new NextResponse("Internal Error", { status: 500 });
        }
    }
}

export async function PUT(
    req: Request,
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { gameId } = endGameSchema.parse(body);

        const game = await db.chapterQuiz.findUnique({
            where: {
                id: gameId, userId,
            },
        });
        if (!game) {
            return NextResponse.json(
                {
                    message: "Quiz not found",
                },
                {
                    status: 404,
                }
            );
        }
        await db.chapterQuiz.update({
            where: {
                id: gameId, userId,
            },
            data: {
                updatedAt: new Date(),
            }
        });

        return NextResponse.json({ gameId: game.id }, { status: 200 });
    } catch (error) {
        console.log("[CHAPTER_END_QUIZ]", error)
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: error.issues },
                {
                    status: 400,
                }
            );
        } else {
            return new NextResponse("Internal Error", { status: 500 })
        }
    }
}
