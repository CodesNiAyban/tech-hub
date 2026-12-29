"use client"
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle, Lock, PlayCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface CourseSidebarItemProps {
    label: string;
    id: string;
    isCompleted: boolean;
    courseId: string;
    isLocked: boolean | undefined;
    requiredSubscription?: string | null; // Add requiredSubscription prop
    badgeLock: boolean | undefined
}

export const CourseSidebarItem = ({
    label,
    id,
    isCompleted,
    courseId,
    isLocked,
    requiredSubscription, 
    badgeLock
}: CourseSidebarItemProps) => {
    const pathname = usePathname();
    const router = useRouter();

    const Icon = isLocked ? Lock : isCompleted ? CheckCircle : PlayCircle;

    const isActive = pathname?.includes(id);
    const onClick = () => {
        if (!isLocked) {
            router.push(`/course/${courseId}/chapters/${id}`);
        } else if (badgeLock) {
            toast.error(`This chapter is locked. Subscribe to TechHub ${requiredSubscription} or purchase the course`);
        } else {
            toast.error("This chapter is locked, complete previous chapters first.");
        }
    };

    return (
        <button
            onClick={onClick}
            type="button"
            className={cn(
                "flex items-center gap-x-2 rounded-xl text-left text-sm font-medium pl-3 transition-colors",
                isActive
                    ? "bg-orange-50 dark:bg-orange-400/15 text-foreground"
                    : "text-muted-foreground hover:bg-muted",
                isCompleted && "text-emerald-700 dark:text-emerald-500",
                isCompleted && isActive && "bg-emerald-100/40 dark:bg-emerald-500/10"
            )}
        >
            <div className="flex items-center gap-x-3 py-3">
                <Icon
                    size={18}
                    className={cn(
                        "shrink-0",
                        isCompleted ? "text-emerald-700 dark:text-emerald-500" : "text-current"
                    )}
                />
                {label}
                {badgeLock && requiredSubscription && (
                    <Badge variant="default" className="ml-auto">
                        {requiredSubscription}
                    </Badge>
                )}
            </div>

        </button>
    );
};
