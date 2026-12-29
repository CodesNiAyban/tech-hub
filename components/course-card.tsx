import { cache } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { clerkClient } from "@clerk/nextjs/server";
import Image from "next/image";
import { formatPrice } from "@/lib/format";
import { Enrollees, SubscriptionType } from "@prisma/client";
import { CourseModal } from "./modals/course-modal";

const getAuthor = cache(async (id: string) => {
    const { username, firstName, lastName } = await (await clerkClient()).users.getUser(id);
    return { username: [firstName, lastName].filter(Boolean).join(" ") || username };
});

interface CourseCardProps {
    id: string;
    title: string;
    imageUrl: string;
    chaptersLength: number;
    chapters: { id: string; subscription: SubscriptionType | null }[];
    description: string | null;
    price: number;
    progress: number | null;
    categories: {
        id: string;
        name: string;
    }[];
    createdAt: Date;
    userId: string;
    isPurchased: boolean;
    userSubscription: string;
    averageRating: number | null | undefined;
    totalRatings: number | null | undefined;
    isEnrolled: Enrollees | null;
}

export const CourseCard = async ({
    id,
    title,
    imageUrl,
    chaptersLength,
    chapters,
    description,
    userId,
    price,
    progress,
    categories,
    createdAt,
    isPurchased,
    userSubscription,
    averageRating, 
    totalRatings,
    isEnrolled
}: CourseCardProps) => {
    const user = await getAuthor(userId);

    const included = userSubscription === "PRO" || userSubscription === "LIFETIME" ||
        (userSubscription === "BASIC" && chapters.every(c => c.subscription !== "PRO" && c.subscription !== "LIFETIME"));
    const needsPurchase = price > 0 && !isPurchased && !included && chapters.some(c => c.subscription && c.subscription !== "null");

    return (
            <CourseModal
                courseId={id}
                title={title}
                imageUrl={imageUrl}
                chaptersLength={chaptersLength}
                chapters={chapters}
                description={description}
                userId={userId}
                price={price}
                progress={progress}
                categories={categories}
                createdAt={createdAt}
                user={user}
                isPurchased={isPurchased}
                userSubscription={userSubscription}
                averageRating={averageRating}
                totalRatings={totalRatings}
                isEnrolled = {isEnrolled}
            >
                <button type="button" className="surface group flex h-full w-full min-w-0 flex-col overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md">
                    <span className="relative block aspect-video w-full overflow-hidden bg-muted">
                        <Image fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" alt="" src={imageUrl} />
                    </span>
                    <span className="flex w-full flex-1 flex-col gap-2 p-4">
                        <span className="flex items-start justify-between gap-2 text-[17px] font-semibold tracking-tight">
                            <span>{title}</span>
                            <ArrowUpRight size={18} className="mt-1 shrink-0 text-muted-foreground group-hover:text-foreground" />
                        </span>
                        <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                            <BookOpen size={15} />{chaptersLength} {chaptersLength === 1 ? "lesson" : "lessons"}
                            {needsPurchase && <span className="ml-auto font-medium text-foreground">{formatPrice(price)}</span>}
                        </span>
                        {isEnrolled && <span className="mt-1 block">
                            <span className="flex justify-between text-xs font-medium">
                                <span>{progress === 100 ? "Completed" : "In progress"}</span>{Math.round(progress ?? 0)}%
                            </span>
                            <span className="mt-2 block h-1 overflow-hidden rounded-full bg-muted">
                                <span className={progress === 100 ? "block h-full bg-emerald-600" : "block h-full bg-primary"} style={{width: (progress ?? 0) + "%"}} />
                            </span>
                        </span>}
                    </span>
                </button>
            </CourseModal>
    );
};
