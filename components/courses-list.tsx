// CoursesList.tsx

import React from "react";
import { CourseCard } from "./course-card";
import { CourseWithProgressWithCategory, getCourses } from "@/actions/get-courses";
import { auth } from "@clerk/nextjs/server";
import db from "@/lib/db";

interface CoursesListProps {
    items: CourseWithProgressWithCategory[];
    currentUserId?: string;
    userSubscription: string;

}

export const CoursesList = async ({ items, userSubscription, currentUserId }: CoursesListProps) => {
    // const { userId } = auth(); // TODO: CHANGE TO NOT CHECK AUTH PER COURSE



    return (
        <div className="flex flex-col">
            {items.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {items.map(async (item) => {
                        // Check if the current user has purchased this course
                        const isPurchased = item.purchases?.some(purchase => purchase.userId === currentUserId);

                        const isEnrolled = await db.enrollees.findFirst({
                            where: {
                                userId: currentUserId,
                                courseId: item.id
                            },
                        });
                        
                        return (
                            <CourseCard
                                key={item.id}
                                id={item.id}
                                title={item.title}
                                imageUrl={item.imageUrl!}
                                chaptersLength={item.chapters.length}
                                chapters={item.chapters}
                                price={item.price!}
                                progress={item.progress!}
                                categories={item.categories!}
                                userId={item.userId || ""}
                                description={item.description}
                                createdAt={item.createdAt}
                                isPurchased={isPurchased}
                                userSubscription={userSubscription}
                                averageRating={item.averageRating}
                                totalRatings={item.totalRatings}
                                isEnrolled={isEnrolled}
                            />
                        );
                    })}
                </div>
            ) : (
                <div
                    className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-16"
                    x-chunk="dashboard-02-chunk-1"
                >
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h3 className="text-2xl font-bold tracking-tight">No Courses Found</h3>
                        <p className="text-sm text-muted-foreground">
                            Try another topic or <a className="underline" href="/">browse all courses</a>.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
