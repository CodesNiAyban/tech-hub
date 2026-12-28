
import { QueryProvider } from "@/components/providers/query-provider";
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import MCQ from "../../../../_components/mcq";

const MCQPage = async ({ params: routeParams }: { params: Promise<{ courseId: string, chapterId: string, gameId: string }> }) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in");
    }

    const game = await db.chapterQuiz.findUnique({
        where: {
            id: params.gameId, userId, chapterId: params.chapterId
        },
        include: {
            questions: {
                select: {
                    id: true,
                    question: true,
                    options: true,
                },
            },
        },
    });

    if (!game?.questions.length || game.gameType === "open_ended") {
        return redirect(`/course/${params.courseId}/chapters/${params.chapterId}`);
    }

    return (
        <div className="w-full h-full items-center justify-center">
            <QueryProvider>
                <MCQ game={game} courseId={params.courseId} chapterId={params.chapterId} />
            </QueryProvider>
        </div>
    )
}

export default MCQPage;