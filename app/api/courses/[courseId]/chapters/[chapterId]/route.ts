import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import Mux from "@mux/mux-node";
import { NextResponse } from "next/server";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

const mux = new Mux({
    tokenId: process.env.MUX_TOKEN_ID!,
    tokenSecret: process.env.MUX_TOKEN_SECRET!,
})

export async function DELETE(
    req: Request,
    { params: routeParams }: { params: Promise<{ courseId: string; chapterId: string }> }
) {
    const params = await routeParams;
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const courseOwner = await db.course.findUnique({
            where: {
                id: params.courseId,
                userId: userId,
            }
        });

        if (!courseOwner) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const chapter = await db.chapter.findUnique({
            where: {
                id: params.chapterId,
                courseId: params.courseId,
            }
        });


        if (!chapter) {
            return new NextResponse("Chapter Not Found", { status: 404 });
        }

        if (chapter.videoUrl) {
            const existingMuxData = await db.muxData.findFirst({
                where: {
                    chapterId: params.chapterId
                }
            })

            if (existingMuxData) {
                await mux.video.assets.delete(existingMuxData.assetId);
                await utapi.deleteFiles(chapter.videoUrl.split("/").pop() || "");
                await db.muxData.delete({
                    where: {
                        id: existingMuxData.id,
                    }
                });
            }
        }

        const deletedChapter = await db.chapter.delete({
            where: {
                id: params.chapterId
            }
        });

        const publishedChaptersInCourse = await db.chapter.findMany({
            where: {
                courseId: params.courseId,
                isPublished: true,
            }
        });

        if (!publishedChaptersInCourse.length) {
            await db.course.update({
                where: {
                    id: params.courseId,
                },
                data: {
                    isPublished: false,
                }
            })
        }

        return NextResponse.json(deletedChapter)
    } catch (error) {
        console.log("[CHAPTER_ID_DELETE", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params: routeParams }: { params: Promise<{ courseId: string; chapterId: string }> }
) {
    const params = await routeParams;
    try {
        const { userId } = await auth();
        const { courseId } = params;
        const { isPublished, ...values } = await req.json();

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const courseOwner = await db.course.findUnique({
            where: {
                id: courseId,
                userId: userId,
            },
        });

        if (!courseOwner) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const chapter = await db.chapter.update({
            where: {
                id: params.chapterId,
                courseId: params.courseId,
            },
            data: {
                ...values,
            },
        });

        if ("videoUrl" in values) {
            // Old uploads can be shared across chapters. Keep the original asset for recovery.
            await db.muxData.deleteMany({ where: { chapterId: chapter.id } });
            if (values.videoUrl) {
                try {
                    const asset = await mux.video.assets.create({
                        input: values.videoUrl, playback_policy: ["public"], test: false,
                    });
                    await db.muxData.create({
                        data: { assetId: asset.id, chapterId: chapter.id, playbackId: asset.playback_ids?.[0]?.id },
                    });
                } catch {
                    console.warn("Mux unavailable. Using the uploaded video.");
                }
            }
        }

        return NextResponse.json(chapter);
    } catch (error) {
        console.log("[COURSES_CHAPTER_ID", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
