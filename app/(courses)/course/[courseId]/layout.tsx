
import { redirect } from "next/navigation";
import { getProgress } from "@/actions/get-progress";
import { auth } from "@clerk/nextjs/server";
import db from "@/lib/db";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/providers/toaster-provider";
import { CourseNavbar } from "./_components/(navbar)/navbar";
import { CourseSidebar } from "./_components/(sidebar)/course-sidebar";

export const maxDuration = 60;

const CourseLayout = async ({
    children,
    params: routeParams,
}: {
    children: React.ReactNode;
    params: Promise<{ courseId: string }>;
}) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in");
    }

    const course = await db.course.findUnique({
        where: {
            id: params.courseId,
        },
        include: {
            chapters: {
                where: {
                    isPublished: true,
                },
                include: {
                    userProgress: {
                        where: {
                            userId,
                        },
                    },
                },
                orderBy: {
                    position: "asc",
                },
            },
        },
    });

    if (!course) {
        return redirect("/sign-in");
    }

    const progressCount = await getProgress(userId, course.id);

    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <div className="h-full">
                <div className="fixed inset-x-0 top-0 z-40 md:pl-72">
                    <CourseNavbar course={course} progressCount={progressCount} />
                </div>
                <div className="hidden md:flex h-full w-72 flex-col fixed inset-y-0 z-50">
                    <ToastProvider />
                    <CourseSidebar course={course} progressCount={progressCount} />
                </div>
                <main className="md:pl-72 pt-16">{children}</main>
            </div>
        </ThemeProvider>
    );
};

export default CourseLayout;