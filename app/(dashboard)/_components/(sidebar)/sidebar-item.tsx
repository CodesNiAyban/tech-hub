"use client"

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarItemProps {
    icon: LucideIcon;
    label: string,
    href: string;
}

const SideBarItem = ({
    icon,
    label,
    href
}: SidebarItemProps) => {
    const pathname = usePathname();
    const Icon = icon;

    const isActive =
        (pathname === "/" && href === "/") ||
        pathname === href ||
        pathname?.startsWith(`${href}/`);

        //TODO: Try to study screen sizes tailwind for cleaner code

    return (
        <Link
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-lg px-3 py-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActive && "bg-orange-50 font-semibold text-orange-900 dark:bg-orange-400/15 dark:text-orange-300",
            )}
        >
            <Icon className="size-[18px]" />
            {label}
        </Link>
    );
}

export default SideBarItem;