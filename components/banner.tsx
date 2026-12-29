"use client"
import { AlertTriangleIcon, CheckCircleIcon, X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useState } from "react";

const bannerVariants = cva(
    "border text-left px-5 py-3 text-sm flex items-center w-full rounded-md",
    {
        variants: {
            variant: {
                warning: "bg-yellow-100/90 border-yellow-300 text-yellow-800",
                success: "bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-900 dark:text-emerald-200"
            }
        },
        defaultVariants: {
            variant: "warning",
        }
    }
);

interface BannerProps extends VariantProps<typeof bannerVariants> {
    label: string;
};

const iconMap = {
    warning: AlertTriangleIcon,
    success: CheckCircleIcon,
}

export const Banner = ({
    label,
    variant,
}: BannerProps) => {
    const [isVisible, setIsVisible] = useState(true);

    if (!isVisible) {
        return null;
    }

    const Icon = iconMap[variant || "warning"]
    return (
        <div className={cn(bannerVariants({ variant }))}>
            <div className="flex items-center">
                <Icon className="h-4 w-4 mr-2 shrink-0" />
                {label}
            </div>
            <button aria-label="Dismiss" className="ml-auto" onClick={() => setIsVisible(false)}>
                <X className="h-4 w-4 shrink-0" />
            </button>
        </div>
    )
}
