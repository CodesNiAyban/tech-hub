import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import db from "@/lib/db";

export default async function CourseUpdates() {
  const chapters = await db.chapter.findMany({
    where: { isPublished: true, course: { isPublished: true } },
    select: { id: true, title: true, updatedAt: true, course: { select: { title: true } } },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return (
    <section className="mx-auto max-w-4xl">
      <h1 className="page-heading">Course updates</h1>
      <p className="page-subtitle">Recently updated lessons from the course catalog.</p>
      <div className="surface mt-6 divide-y overflow-hidden">
        {!chapters.length && <p className="p-5 text-sm">No updates yet.</p>}
        {chapters.map(lesson => (
          <Link key={lesson.id} href={{pathname: "/", query: {title: lesson.course.title}}}
            className="flex items-center justify-between gap-3 p-5 hover:bg-muted/60">
            <div>
              <p className="font-semibold">{lesson.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{lesson.course.title}</p>
            </div>
            <time className="ml-auto shrink-0 text-xs text-muted-foreground" dateTime={lesson.updatedAt.toISOString()}>
              {lesson.updatedAt.toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"})}
            </time>
            <ArrowUpRight size={17} className="shrink-0"/>
          </Link>
        ))}
      </div>
    </section>
  );
}
