"use client";

import axios from "axios";
import { LessonVideo } from "@/components/lesson-video";

import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";


import { useConfettiStore } from "@/hooks/use-confetti-store";

interface VideoPlayerProps {
    playbackId?: string | null;
    source?: string | null;
    courseId: string;
    chapterId: string;
    nextChapterId?: string;
    isLocked: boolean | undefined;
    completeOnEnd: boolean | undefined;
    title: string;
}

export const VideoPlayer = ({
    playbackId,
    source,
    courseId,
    chapterId,
    nextChapterId,
    isLocked,
    completeOnEnd,
    title,
}: VideoPlayerProps) => {

    const router = useRouter();
    const confetti = useConfettiStore();

    const onEnd = async () => {
        try {
            if (completeOnEnd) {
                const response = axios.put(
                    `/api/courses/${courseId}/chapters/${chapterId}/progress`,
                    {
                        isCompleted: true,
                    }
                );

                if (!nextChapterId) {
                    confetti.onOpen();
                }

                toast.promise(
                    response,
                    {
                        loading: 'Finishing Chapter...',
                        success: <b>Progress updated</b>,
                        error: <b>Could not complete. Please try again.</b>,
                    }
                );
                await response;
                router.refresh();

                if (nextChapterId) {
                    router.push(`/course/${courseId}/chapters/${nextChapterId}`);
                }
            }
        } catch {
            toast.error("Something went wrong");
        }
    };

    return (
        <div className="relative aspect-video">
            {isLocked && (
                <div className="absolute inset-0 flex items-center justify-center dark:bg-slate-600 bg-slate-200 flex-col gap-y-2 text-secondary">
                    <Lock className="h-8 w-8 text-primary" />
                    <p className="text-sm text-primary">This chapter is locked</p>
                </div>
            )}
            {!isLocked && (
                <LessonVideo key={chapterId} playbackId={playbackId} source={source} title={title} onEnded={onEnd} />
            )}
        </div>
    );
};