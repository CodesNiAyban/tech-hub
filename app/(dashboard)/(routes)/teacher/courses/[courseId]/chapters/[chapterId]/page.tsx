import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomizeChapter } from "../../../_components/(course)/(chapters)/(chapter)/(chapter creation)/(customize)/chapter-customize";
import { AccessSettings } from "../../../_components/(course)/(chapters)/(chapter)/(chapter creation)/(access)/access-settings";
import { AddVideo } from "../../../_components/(course)/(chapters)/(chapter)/(chapter creation)/(video)/add-video";
import { Banner } from "@/components/banner";
import { ChapterActions } from "../../../_components/chapter-actions";
import { ChapterModule } from "../../../_components/(course)/(chapters)/(chapter)/(chapter creation)/(modules)/chapter-modules";

export const maxDuration = 60;

const ChapterIdPage = async ({
    params: routeParams
}: {
    params: Promise<{
        courseId: string;
        chapterId: string;
    }>
}) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/sign-in")
    }

    const chapter = await db.chapter.findUnique({
        where: {
            id: params.chapterId,
            courseId: params.courseId
        },
        include: {
            muxData: true,
        },
    });

    if (!chapter) {
        return redirect("/sign-in")
    }

    // TODO: Add quiz
    const requiredFields = [
        chapter.title,
        chapter.description,
        chapter.videoUrl,
    ];

    const totalFields = requiredFields.length;
    const completedFields = requiredFields.filter(Boolean).length;

    const completionText = `(${completedFields}/${totalFields})`

    const isComplete = requiredFields.every(Boolean);

    return (
        <div className="space-y-4">
            {!chapter.isPublished && (
                <Banner
                    variant="warning"
                    label="This chapter is not published and will not be visible in the course"
                />
            )}
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="w-full">
                        <Link
                            href={`/teacher/courses/${params.courseId}`}
                            className="flex items-center text-sm hover:opacity-75 transition mb-6"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to course setup
                        </Link>
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-y-2">
                        <h1 className="page-heading">
                            Edit lesson
                        </h1>
                        <span className="text-sm text-muted-foreground">
                            Required fields complete {completionText}
                        </span>
                    </div>
                    <ChapterActions
                        isComplete={isComplete}
                        courseId={params.courseId}
                        chapterId={params.chapterId}
                        isPublished={chapter.isPublished}
                    />
                </div>
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 [&>div]:min-w-0 [&_.border.rounded-md.p-4]:bg-card">
                    <div>
                        <div className="min-w-0 space-y-5">
                            <CustomizeChapter
                                initialData={chapter}
                                courseId={params.courseId}
                                chapterId={params.chapterId}
                            />
                            <AccessSettings
                                initialData={chapter}
                                courseId={params.courseId}
                                chapterId={params.chapterId}
                            />
                        </div>
                    </div>
                    <div>
                        <div className="min-w-0 space-y-5">
                            <AddVideo
                                initialData={chapter}
                                courseId={params.courseId}
                                chapterId={params.chapterId}
                            />
                        </div>
                        <div className="min-w-0 space-y-5">
                            <ChapterModule
                                initialData={chapter}
                                courseId={params.courseId}
                                chapterId={params.chapterId}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ChapterIdPage;