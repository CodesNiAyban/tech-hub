"use client";

import { Search } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";

export default function SearchComponent() {
  const params = useSearchParams();
  const browse = usePathname() === "/";
  const title = browse ? params.get("title") || "" : "";
  const category = browse && params.get("categoryId");

  return (
    <form action="/" role="search" className="relative max-w-md" key={title}>
      {category && <input type="hidden" name="categoryId" value={category} />}
      <button type="submit" aria-label="Search" className="absolute inset-y-0 left-0 grid w-10 place-items-center rounded-lg text-muted-foreground hover:text-foreground">
        <Search size={17} />
      </button>
      <Input type="search" name="title" defaultValue={title} aria-label="Search courses"
        placeholder="Search courses" className="h-10 border-transparent bg-muted/70 pl-10 shadow-none focus-visible:bg-card" />
    </form>
  );
}
