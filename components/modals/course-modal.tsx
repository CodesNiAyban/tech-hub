"use client";
import { CourseEnrollButton } from "@/app/(courses)/course/[courseId]/chapters/[chapterId]/_components/course-purchase-button";
import { User } from "@clerk/nextjs/server";
import { Enrollees, SubscriptionType } from "@prisma/client";
import axios from "axios";
import { Play, UserPlus, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CourseProgress } from "../course-progress";
import {
    AlertDialog,
    AlertDialogContent, AlertDialogTitle, AlertDialogDescription,
    AlertDialogTrigger
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { UnenrollConfirmModal } from "./unenroll-confirm-modal";
import Link from "next/link";
import { StarRating } from "../star-rating";

interface CourseModalProps {
    children: React.ReactNode;
    courseId: string;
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
    user: Pick<User, "username">;
    isPurchased: boolean;
    userSubscription: string;
    averageRating: number | null | undefined;
    totalRatings: number | null | undefined;
    isEnrolled: Enrollees | null;
}

export const CourseModal = ({
    children,
    courseId,
    title,
    imageUrl,
    chaptersLength,
    chapters,
    description,
    price,
    progress,
    categories,
    createdAt,
    userId,
    user,
    isPurchased,
    userSubscription,
    averageRating,
    totalRatings,
    isEnrolled
}: CourseModalProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleClose = () => {
        setIsOpen(false);
    };

    const Unenroll = async () => {
        setIsSubmitting(true); // Set submission status to true
        try {
            const response = await axios.delete(`/api/courses/${courseId}/enroll`);
            router.refresh();
            return response;
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setIsSubmitting(false); // Reset submission status to false
        }
    };


    const handleUnenroll = async () => {
        try {
            setIsSubmitting(true);
            const response = toast.promise(Unenroll(), {
                loading: "Processing",
                error: "An error occurred, please try again later.",
                success: "User Unenrolled!"
            });
            return response;
        } catch (error) {
            console.log(error)
        } finally {
            setIsSubmitting(false);
        }
    };



    const enroll = async () => {
        setIsSubmitting(true); // Set submission status to true
        try {
            const response = await axios.put(`/api/courses/${courseId}/enroll`);
            router.refresh();
            router.push(`/course/${courseId}`);
            return response;
        } catch (error) {
            console.log(error)
            throw error
        } finally {
            setIsSubmitting(false); // Reset submission status to false
        }
    };


    const handlePlay = async () => {
        try {
            if (!accessible) {
                toast.error("A subscription or course purchase is required.");
                return;
            }
            if (!isEnrolled) {
                await toast.promise(enroll(), {
                    loading: "Enrolling...", error: "Enrollment failed", success: "Enrolled!",
                });
            } else {
                router.push(`/course/${courseId}`);
            }
            setIsOpen(false);
        } catch (error) {
            toast.error(error as string)
        }
    };

    const accessible = isPurchased || price === 0 || userSubscription === "PRO" ||
                userSubscription === "LIFETIME" || chapters.some(c =>
                    !c.subscription || c.subscription === "null" || c.subscription === userSubscription);
    const included = userSubscription === "PRO" || userSubscription === "LIFETIME" ||
        (userSubscription === "BASIC" && chapters.every(c => c.subscription !== "PRO" && c.subscription !== "LIFETIME"));

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
            <AlertDialogContent className="max-h-[90dvh] max-w-lg overflow-auto rounded-2xl p-0">
                <div className="relative">
                    <Image src={imageUrl} alt="" width={700} height={400} className="aspect-video w-full object-cover" />
                    <Button aria-label="Close" variant="secondary" size="icon" className="absolute right-3 top-3 size-9 rounded-full bg-card" onClick={handleClose}><X size={18} /></Button>
                </div>
                <div className="space-y-4 px-6 pb-6 pt-1">
                    <div>
                        <AlertDialogTitle className="text-2xl font-semibold">{title}</AlertDialogTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {chaptersLength} {chaptersLength === 1 ? "lesson" : "lessons"}{user.username && " by " + user.username}
                        </p>
                    </div>
                    <AlertDialogDescription className="text-sm leading-6 text-muted-foreground">{description}</AlertDialogDescription>
                    {(isEnrolled || !!totalRatings) && <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <StarRating courseId={courseId} initialRating={averageRating} isEnrolled={isPurchased || !!isEnrolled} />
                        {totalRatings ? "(" + totalRatings + ")" : "Rate this course"}
                    </div>}
                    {isEnrolled && <CourseProgress size="sm" value={progress ?? 0} variant={progress === 100 ? "success" : "default"} />}
                    <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                        {accessible ? <Button disabled={isSubmitting} onClick={handlePlay} className="flex-1 gap-2">
                            {isEnrolled ? <Play size={16}/> : <UserPlus size={16}/>}
                            {isEnrolled ? "Resume" : "Enroll"}
                        </Button> : <Button asChild className="flex-1"><Link href="/pricing">View plans</Link></Button>}
                        {price > 0 && !isPurchased && !included && <CourseEnrollButton courseId={courseId} price={price} />}
                        {isEnrolled && <UnenrollConfirmModal onConfirm={handleUnenroll}>
                            <Button variant="ghost" className="text-muted-foreground" disabled={isSubmitting}>Unenroll</Button>
                        </UnenrollConfirmModal>}
                    </div>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
};
