import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function PUT(
    req: Request,
    { params: routeParams }: { params: Promise<{ courseId: string }> }
) {
    const params = await routeParams;
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const course = await db.course.findUnique({
            where: {
                id: params.courseId,
                isPublished: true,
            },
            select: {
                chapters: { where: { isPublished: true }, orderBy: { position: "asc" }, take: 1 },
            },
        });
        if (!course?.chapters.length) return new NextResponse("No published lesson", { status: 404 });
        const enrollment = { courseId: params.courseId, userId };
        const progress = { userId, chapterId: course.chapters[0].id };
        await db.$transaction([
            db.enrollees.upsert({ where: { userId_courseId: enrollment }, create: enrollment, update: {} }),
            db.userProgress.upsert({ where: { userId_chapterId: progress }, create: progress, update: {} }),
        ]);

        return new NextResponse("User enrolled successfully", { status: 200 });

    } catch (error) {
        console.error("[PUT_ERROR]", error);
        throw new Error("Failed to enroll user in course");
    }
}

export async function DELETE(
    req: Request,
    { params: routeParams }: { params: Promise<{ courseId: string }> }
) {
    const params = await routeParams;
    try {
        const { userId } = await auth();

        const courseId = params.courseId; // Ensure courseId is properly extracted

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        if (!courseId) {
            return new NextResponse("Invalid courseId", { status: 400 });
        }

        // Delete progress records for chapters not included in 'others'
        await db.userProgress.deleteMany({
            where: {
                userId: userId,
                chapter: {
                    course: {
                        id: courseId
                    },
                }
            },
        });

        await db.enrollees.delete({
            where: {
                userId_courseId: {
                    userId: userId,
                    courseId: courseId
                }
            }
        });

        return new NextResponse("UserProgress updated successfully", { status: 200 });

    } catch (error) {
        console.error("[COURSE_ID_DELETE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
