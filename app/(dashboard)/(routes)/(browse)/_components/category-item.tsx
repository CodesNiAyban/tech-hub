"use client";

import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";

interface CategoryItemProps {
    label: string;
    value?: string;
}

export const CategoryItem = ({
    label,
    value,
}: CategoryItemProps) => {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentCategoryId = searchParams.get("categoryId");
    const currentTitle = searchParams.get("title");

    const isSelected = currentCategoryId === (value ?? null);

    const onClick = () => {
        const url = qs.stringifyUrl({
            url: pathname,
            query: {
                title: currentTitle,
                categoryId: isSelected ? null : value,
            }
        }, { skipNull: true, skipEmptyString: true });

        router.push(url);
    }

    return (
        <button
            onClick={onClick} aria-pressed={isSelected}
            className={cn(
                "shrink-0 rounded-full border bg-card px-3 py-2 text-[13px] font-medium transition-colors hover:border-foreground/50",
                isSelected && "border-foreground bg-foreground text-background"
            )}
        >
            {label}
        </button>
    );
};
