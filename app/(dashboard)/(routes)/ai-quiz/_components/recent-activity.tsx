import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@clerk/nextjs/server";
import { Activity, BarChart } from "lucide-react";
import { redirect } from "next/navigation";
import HistoryComponent from "./histories";
import db from "@/lib/db";

export const RecentActivityCard = async () => {
    const { userId } = await auth();
    if (!userId) {
        return redirect("/sign-in");
    }

    return (
        <section className="surface min-w-0 p-6">
            <h2 className="mb-3 text-xl font-semibold">Recent attempts</h2>
            <HistoryComponent limit={5} userId={userId} />
        </section>
    );
};
