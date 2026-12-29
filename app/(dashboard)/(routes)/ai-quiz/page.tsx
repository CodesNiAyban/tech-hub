import { plan } from "@/lib/subscription";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TakeAQuizCard } from "./_components/take-quiz-card";
import { HotTopicsCard } from "./_components/hot-topics";
import { RecentActivityCard } from "./_components/recent-activity";
import db from "@/lib/db";
import { HistoryDialog } from "./_components/history-dialog";

export const metadata = {
    title: "AI Quiz"
}

const AIQuizPage = async () => {
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in");
    }

    const userSubscription = await db.stripeCustomer.findUnique({
        where: {
            userId: userId,
        },
    });

    if (!plan(userSubscription)) {
        return redirect("/pricing");
    }

    return (
        <section>
            <div className="mx-auto max-w-6xl">
                <div className="mb-6">
                    <h1 className="page-heading">AI practice</h1>
                    <p className="page-subtitle">Start a quiz on your own topic or revisit an earlier attempt.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <TakeAQuizCard />
                    <HistoryDialog userId={userId} />
                </div>
                <div className="mt-5 grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
                    <HotTopicsCard />
                    <RecentActivityCard />
                </div>
            </div>
        </section>
    );
}

export default AIQuizPage;
