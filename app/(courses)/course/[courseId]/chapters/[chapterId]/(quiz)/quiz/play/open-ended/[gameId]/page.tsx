import { QueryProvider } from "@/components/providers/query-provider";
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import OpenEnded from "../../../../_components/open-ended";

const MCQPage = async ({ params: routeParams }: { params: Promise<{ courseId: string, chapterId: string, gameId: string }> }) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in");
    }

    const game = await db.chapterQuiz.findUnique({
        where: {
            id: params.gameId, userId, chapterId: params.chapterId,
        },
        include: {
            questions: {
                select: {
                    id: true,
                    question: true,
                    answer: true,
                },
            },
        },
    });

    console.log("GAME_TYPE: " + game + game?.gameType);

    if (!game?.questions.length || game.gameType === "mcq") {
        return redirect(`/course/${params.courseId}/chapters/${params.chapterId}`);
    }

    return (
        <QueryProvider>
            <OpenEnded game={game} courseId={params.courseId} chapterId={params.chapterId} />
        </QueryProvider>
    )
}

export default MCQPage;