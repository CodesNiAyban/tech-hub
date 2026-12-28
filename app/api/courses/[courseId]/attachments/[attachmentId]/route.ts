import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

export async function DELETE(
    req: Request,
    { params: routeParams }: { params: Promise<{ courseId: string, attachmentId: string }> }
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
                userId: userId
            }
        });

        if (!courseOwner) {
            return new NextResponse("Course Owner Not Found", { status: 500 });
        }

        const attachment = await db.attachment.findUnique({
            where: {
                courseId: params.courseId,
                id: params.attachmentId,
            }
        });

        if (!attachment) {
            return new NextResponse("Attachment Not Found", { status: 500 });
        }

        await utapi.deleteFiles(attachment?.name!);

        const deleteAttachment = await db.attachment.delete({
            where: {
                courseId: params.courseId,
                id: params.attachmentId,
            }
        });

        if (!deleteAttachment) {
            return new NextResponse("Delete Attachment Failed", { status: 500 });
        }

        return NextResponse.json(deleteAttachment);
    } catch (error) {
        console.log("ATTACHMENT_ID", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
