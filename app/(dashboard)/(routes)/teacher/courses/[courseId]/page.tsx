
import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CustomizeCourse } from "../_components/(course)/(customize)/course-customize";
import { CourseChapters } from "../_components/(course)/(chapters)/course-chapters";
import { CoursePrice } from "../_components/(course)/(sell)/course-price";
import { CourseAttachment } from "../_components/(course)/(attachments)/course-attachments";
import { Banner } from "@/components/banner";
import { CourseActions } from "../../_components/course-actions";

export const maxDuration = 60;

const CourseIdPage = async ({
    params: routeParams
}: {
    params: Promise<{ courseId: string }>
}) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in")
    }

    const course = await db.course.findUnique({
        where: {
            id: params.courseId,
            userId
        },
        include: {
            chapters: {
                orderBy: {
                    position: "asc"
                }
            },
            categories: {
                orderBy: {
                    name: "desc"
                }
            },
            attachments: {
                orderBy: {
                    createdAt: "desc"
                }
            }
        },
    })

    if (!course) {
        return redirect("/teacher/course"); // TODO: Add toast that course not found
    }

    const categories = await db.category.findMany({
        orderBy: {
            name: "asc",
        }
    })

    const requiredFields = [
        course.title,
        course.description,
        course.imageUrl,
        course.categories.length > 0,
        course.chapters.some(chapter => chapter.isPublished),
    ]

    const totalFields = requiredFields.length;
    const completedFields = requiredFields.filter(Boolean).length

    const completionText = `(${completedFields}/${totalFields})`

    const isComplete = requiredFields.every(Boolean);
    return (
        <div className="space-y-4">
            {!course.isPublished && (
                <Banner
                    variant="warning"
                    label="This course is not published and will not be visible to the students"
                />
            )}
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-y-2">
                        <h1 className="page-heading">
                            Edit course
                        </h1>
                        <span className="text-sm text-muted-foreground">
                            Required fields complete {completionText}
                        </span>
                    </div>
                    <CourseActions
                        isComplete={isComplete}
                        courseId={params.courseId}
                        isPublished={course.isPublished}
                    />
                </div>
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 [&>div]:min-w-0 [&_.border.rounded-md.p-4]:bg-card">
                    <div>
                        <div className="min-w-0 space-y-5">
                            <CustomizeCourse
                                initialData={course}
                                courseId={course.id}
                                categories={categories}
                            />
                        </div>
                    </div>
                    <div>
                        <div className="min-w-0 space-y-5">
                            <CourseChapters
                                initialData={course}
                                courseId={course.id}
                            />
                            <CoursePrice
                                initialData={course}
                                courseId={course.id}
                            />
                            <CourseAttachment
                                initialData={course}
                                courseId={course.id}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CourseIdPage;