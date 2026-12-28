import { plan } from "@/lib/subscription";

import { getCourses } from "@/actions/get-courses";
import { CoursesList } from "@/components/courses-list";
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { Categories } from "./_components/categories";
import { SubscriptionSuccess } from "./_components/subscription-success";
import { PracticeHome } from "@/components/practice/home";

export const maxDuration = 60;

export async function generateMetadata() {
    return { title: (await auth()).userId ? "Browse" : "AI quizzes and tech courses" };
}

interface BrowseProps {
    searchParams: Promise<{
        title: string;
        categoryId: string;
    }>;
}

const Browse = async ({ searchParams }: BrowseProps) => {
    const { userId } = await auth();
    if (!userId) return <PracticeHome />;

    const categories = await db.category.findMany({
        orderBy: {
            name: "asc",
        },
    });

    const courses = await getCourses({
        userId: userId,
        ...await searchParams,
    });

    const userSubscription = await db.stripeCustomer.findUnique({
        where: {
            userId: userId,
        },
    });

    return (
        <>
            <div className="mt-10 flex-1 flex flex-col p-3">
                <SubscriptionSuccess user={userSubscription} />
                <Categories items={categories} />
                <CoursesList items={courses} currentUserId={userId} userSubscription={plan(userSubscription) || "null"} />
            </div>
        </>
    );
};

export default Browse;
