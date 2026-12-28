import { plan } from "@/lib/subscription";
import { endGameSchema, quizCreationSchema } from "@/app/(dashboard)/(routes)/teacher/courses/_components/_utils/form-validation";
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { generateQuestions } from "@/lib/quiz-generator";
import { NextResponse } from "next/server"
import { ZodError } from "zod";

export async function POST(
    req: Request,
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const input = quizCreationSchema.parse(await req.json());
        const { topic, type, level } = input;
        const customer = await db.stripeCustomer.findUnique({ where: { userId } });
        if (!plan(customer)) {
            return NextResponse.json({ error: "Subscription required" }, { status: 403 });
        }
        const questions = await generateQuestions(input);
        const game = await db.game.create({
            data: {
                gameType: type, userId, topic, level,
                questions: { createMany: { data: questions } },
            },
        });
        await db.topic_count.upsert({
            where: { topic },
            create: { topic, count: 1 },
            update: { count: { increment: 1 } },
        }).catch(() => console.warn("Could not update quiz topic count"));

        return NextResponse.json({ gameId: game.id }, { status: 200 });
    } catch (error) {
        console.log("[QUIZ]", error)
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: error.issues },
                {
                    status: 400,
                }
            );
        } else {
            return new NextResponse("Internal Error 2", { status: 500 })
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

        const game = await db.game.findUnique({
            where: {
                id: gameId, userId,
            },
        });
        if (!game) {
            return NextResponse.json(
                {
                    message: "Game not found",
                },
                {
                    status: 404,
                }
            );
        }
        await db.game.update({
            where: {
                id: gameId,
            },
            data: {
                updatedAt: new Date(),
            }
        });

        return NextResponse.json({ gameId: game.id }, { status: 200 });
    } catch (error) {
        console.log("[QUIZ]", error)
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: error.issues },
                {
                    status: 400,
                }
            );
        } else {
            return new NextResponse("Internal Error 2", { status: 500 })
        }
    }
}
