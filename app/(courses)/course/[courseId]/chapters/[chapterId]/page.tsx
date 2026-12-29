import { canView, plan, previousComplete } from "@/lib/subscription";
import { File } from "lucide-react";
import { redirect } from "next/navigation";

import { getChapter } from "@/actions/get-chapter";
import { Preview } from "@/components/preview";
import { getProgress } from "@/actions/get-progress";
import { Banner } from "@/components/banner";
import { CourseProgress } from "@/components/course-progress";
import { Separator } from "@/components/ui/separator";
import db from "@/lib/db";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { CourseEnrollButton } from "./_components/course-purchase-button";
import { CourseProgressButton } from "./_components/course-progress-button";
import { VideoPlayer } from "./_components/video-player";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Chapter } from "@prisma/client";
import CommentSection from "./_components/comment-section";
import { ChapterQuiz } from "./_components/quiz-button";
import { QueryProvider } from "@/components/providers/query-provider";
import { HistoryDialog } from "./_components/history-dialog";

export const maxDuration = 60;

const ChapterIdPage = async ({
    params: routeParams,
}: {
    params: Promise<{ courseId: string; chapterId: string }>;
}) => {
    const params = await routeParams;
    const { userId } = await auth();

    if (!userId) {
        return redirect("/");
    }

    const [chapterCourse, isEnrolled, quizzes, chapterData, userResponse, comments, quiz] = await Promise.all([
        db.course.findUnique({
            where: {
                id: params.courseId
            },
        }),
        db.enrollees.findFirst({
            where: {
                userId: userId,
                courseId: params.courseId
            },
        }),
        await db.chapterQuiz.findMany({
            where: {
                userId: userId!,
                chapterId: params.chapterId
            },
            orderBy: {
                createdAt: "desc",
            },
        }),
        getChapter({
            userId,
            chapterId: params.chapterId,
            courseId: params.courseId,
        }),
        (await clerkClient()).users.getUserList({ limit: 100 }),
        db.comments.findMany({
            where: {
                chapterId: params.chapterId,
            },
            include: {
                replies: true
            },
            orderBy: {
                createdAt: "asc"
            }
        }),
        db.quizSetting.findFirst({
            where: {
                chapterId: params.chapterId
            },
        }),
    ]);

    if (!isEnrolled) {
        return redirect("/");
    }

    const {
        chapter,
        course,
        muxData,
        attachments,
        nextChapter,
        userProgress,
        purchase,
    } = chapterData;

    if (!chapter || !course) {
        return redirect("/");
    }

    const user = await db.stripeCustomer.findUnique({
        where: {
            userId: userId,
        },
    });

    const entitled = canView(chapter.subscription, plan(user), !!purchase || course.price === 0);
    const locked = !entitled || !previousComplete(course.chapters, chapter.id);

    const users = userResponse.data.map(({ id, username, imageUrl }) => ({ id, username, imageUrl }));
    const currentUser = users.find(user => user.id === userId);
    const completeOnEnd = !locked;

    return (
        <div>
            {userProgress?.isCompleted && (
                <Banner variant="success" label="You already completed this chapter." />
            )}
            {locked && (
                <Banner
                    variant="warning"
                    label={entitled ? "Complete the previous lesson to continue." : `You need to be subscribed to TechHub ${chapter.subscription} or purchase this course to watch this chapter`}
                />
            )}
            <div className="mx-auto flex max-w-5xl flex-col px-4 pb-16 pt-5 sm:px-7 sm:pt-7">
                <div className="overflow-hidden rounded-2xl bg-black">
                    <VideoPlayer
                        chapterId={params.chapterId}
                        title={chapter.title}
                        courseId={params.courseId}
                        nextChapterId={nextChapter?.id}
                        playbackId={locked ? null : muxData?.playbackId}
                        source={locked ? null : chapter.videoUrl}
                        isLocked={locked}
                        completeOnEnd={completeOnEnd}
                    />
                </div>
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 py-6">
                        <h2 className="text-2xl font-semibold">{chapter.title}</h2>
                        {locked ? !entitled && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button size='sm' asChild>
                                    <Link href={`/pricing`}>
                                        Subscribe to TechHub {chapter.subscription}
                                    </Link>
                                </Button>
                                {!course.price || course.price > 0 && <CourseEnrollButton price={course.price || 0} courseId={params.courseId} />}
                            </div>
                        ) : (
                            <div className="flex flex-wrap items-center gap-2">
                                {chapter.quiz && quiz &&
                                    <>
                                        {quizzes.length > 0 &&
                                            <HistoryDialog
                                                userId={userId}
                                                courseId={params.courseId}
                                                chapterId={params.chapterId}
                                                limit={100}
                                            />
                                        }
                                        <QueryProvider>
                                            <ChapterQuiz
                                                chapterId={params.chapterId}
                                                courseId={params.courseId}
                                                courseTitle={chapterCourse!.title}
                                                chapterTitle={chapter.title}
                                                courseDescription={chapterCourse!.description!}
                                                chapterDescription={chapter.description!}
                                                amount={quiz!.amount!}
                                                topic={quiz!.topic!}
                                                gameType={quiz!.gameType!}
                                                level={quiz!.level!}
                                            />
                                        </QueryProvider>
                                    </>
                                }
                                <CourseProgressButton
                                    chapterId={params.chapterId}
                                    courseId={params.courseId}
                                    nextChapterId={nextChapter?.id}
                                    isCompleted={!!userProgress?.isCompleted}
                                />
                            </div>
                        )}
                    </div>
                    <Separator />
                    <div className="py-5 [&_.ql-editor]:px-0 [&_.ql-editor]:text-base [&_.ql-editor]:leading-7">
                        <Preview value={chapter.description!} />
                    </div>
                    {!locked && chapter.pdfUrl && (
                        <iframe
                            src={chapter.pdfUrl}
                            width="100%"
                            height="500px"
                            className="border rounded-md"
                        />
                    )}
                    {!locked && !!attachments.length && (
                        <>
                            <div className="p-4">
                                Attachments
                                {attachments.map((attachment) => (
                                    <a
                                        href={attachment.url}
                                        target="_blank"
                                        key={attachment.id}
                                        className="flex items-center p-3 w-full bg-sky-200 border text-sky-700 rounded-md hover:underline"
                                    >
                                        <File />
                                        <p className="line-clamp-1">{attachment.name}</p>
                                    </a>
                                ))}
                            </div>
                        </>
                    )}
                    <CommentSection comments={comments} users={users} currentUser={currentUser} courseId={params.courseId} chapterId={params.chapterId} />
                </div>
            </div>
        </div>
    );
};

export default ChapterIdPage;
