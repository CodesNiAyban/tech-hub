import { ArrowUpRight } from "lucide-react";
import db from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

type Props = {
    limit: number;
    userId: string;
    chapterId: string;
    courseId: string;
};

const HistoryComponent = async ({ limit, userId, courseId, chapterId }: Props) => {
    const games = await db.chapterQuiz.findMany({
        take: limit,
        where: {
            userId: userId!,
            questions: { some: {} }, chapterId
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    if (!games.length) return <p className="py-5 text-sm text-muted-foreground">Your quiz results will appear here.</p>;
    return (
        <div className="max-h-[420px] divide-y overflow-y-auto">
            {games.map(game => (
                <Link key={game.id} href={`/course/${courseId}/chapters/${chapterId}/quiz/statistics/${game.id}`} className="group flex items-center justify-between gap-3 py-4 hover:text-orange-700 dark:hover:text-primary">
                    <div className="min-w-0">
                        <p className="truncate font-semibold">{game.topic}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {game.gameType === "mcq" ? "Multiple choice" : "Open ended"} &middot; {game.level} &middot; {formatDistanceToNow(game.updatedAt, { addSuffix: true })}
                        </p>
                    </div>
                    <ArrowUpRight size={17} className="shrink-0" />
                </Link>
            ))}
        </div>
    );
};

export default HistoryComponent;
