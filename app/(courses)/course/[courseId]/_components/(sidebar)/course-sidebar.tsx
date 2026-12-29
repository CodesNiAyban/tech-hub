import { canView, plan, previousComplete } from "@/lib/subscription";
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { Chapter, Course, UserProgress } from "@prisma/client";
import { redirect } from "next/navigation";
import { CourseSidebarItem } from "./course-sidebar-item";
import { CourseProgress } from "@/components/course-progress";

interface CourseSideBarProps {
    course: Course & {
        chapters: (Chapter & {
            userProgress: UserProgress[] | null;
        })[];
    };
    progressCount: number | null;
}

export const CourseSidebar = async ({
    course,
    progressCount,
}: CourseSideBarProps) => {
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in");
    }

    const purchase = await db.purchase.findUnique({
        where: {
            userId_courseId: {
                userId,
                courseId: course.id,
            }
        }
    });

    const user = await db.stripeCustomer.findUnique({
        where: {
            userId: userId || "",
        },
    });

    const badgeLock = (chapter: Chapter) =>
        !canView(chapter.subscription, plan(user), !!purchase || course.price === 0);
    const isLocked = (chapter: Chapter) => badgeLock(chapter) || !previousComplete(course.chapters, chapter.id);

    return (
        <div className="h-full border-r flex flex-col overflow-y-auto bg-card">
            <div className="flex min-h-16 items-center border-b px-5 py-3">
                <h1 className="font-semibold">{course.title}</h1>
                {/* Check purchase */}
            </div>
            <div className="flex flex-col gap-1 px-3 py-5">
                {course.chapters.map((chapter) => (
                    <CourseSidebarItem
                        key={chapter.id}
                        id={chapter.id}
                        label={chapter.title}
                        isCompleted={!!chapter.userProgress?.[0]?.isCompleted}
                        courseId={course.id}
                        isLocked={isLocked(chapter)}
                        requiredSubscription={chapter.subscription} // Pass requiredSubscription
                        badgeLock={badgeLock(chapter)}
                    />
                ))}
            </div>
            <div className="mx-5 border-t py-5">
                <CourseProgress variant="success" value={progressCount || 0} />
            </div>
        </div>
    );
};
