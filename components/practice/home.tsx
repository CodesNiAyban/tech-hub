import { ArrowRight, ArrowUpRight, BookOpen, Github, PlayCircle } from "lucide-react";
import Link from "next/link";
import localFont from "next/font/local";
import { SiNextdotjs, SiReact, SiTypescript, SiVuedotjs } from "react-icons/si";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import db from "@/lib/db";
import { QuizArt } from "./art";
import { Practice } from "./practice";

const heading = localFont({ src: "../../public/fonts/CalSans-SemiBold.woff2" });
const featured = [
  { title: "Learn TypeScript", Icon: SiTypescript, color: "bg-blue-50 text-blue-600" },
  { title: "Master React", Icon: SiReact, color: "bg-cyan-50 text-cyan-700" },
  { title: "Next.js Guide", Icon: SiNextdotjs, color: "bg-stone-100 text-black" },
  { title: "Vue.js for Beginners", Icon: SiVuedotjs, color: "bg-emerald-50 text-emerald-700" },
];

async function Courses() {
  const courses = await db.course.findMany({
    where: { isPublished: true, title: { in: featured.map(c => c.title) } },
    select: { id: true, title: true },
  }).catch(() => []);
  if (!courses.length) return null;
  return (
    <section id="courses" className="scroll-mt-6 pt-10">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">Explore courses</h2>
        <Link href="/sign-in" className="flex items-center gap-1.5 text-sm font-medium hover:underline">View all <ArrowRight size={16}/></Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map(({ title, Icon, color }) => {
          const course = courses.find(c => c.title === title);
          if (!course) return null;
          return (
            <Link key={course.id} href={{ pathname: "/sign-in", query: { redirect_url: "/?title=" + encodeURIComponent(title) } }} className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-orange-400 hover:-translate-y-0.5">
              <span className={`rounded-xl p-3 ${color}`}><Icon size={25}/></span>
              <span className="text-sm font-semibold">{title}<span className="mt-1 block text-xs font-normal text-muted-foreground">View course</span></span>
              <ArrowUpRight className="ml-auto shrink-0 text-stone-400 group-hover:text-black" size={17}/>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function PracticeHome() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex h-[68px] max-w-[1176px] items-center justify-between gap-2 px-4 sm:px-8" aria-label="Main">
          <Logo />
          <div className="hidden gap-7 text-sm font-medium text-stone-600 md:flex">
            <Link href="#courses" className="hover:text-black">Courses</Link>
            <Link href="/demo" className="flex items-center gap-2 hover:text-black"><PlayCircle size={16}/>Sample lesson</Link>
            <a href="https://github.com/CodesNiAyban/tech-hub" className="flex items-center gap-2 hover:text-black"><Github size={16}/>GitHub</a>
          </div>
          <div className="flex items-center gap-1 sm:gap-3">
            <Button variant="ghost" asChild className="px-2"><Link href="/sign-in">Sign in</Link></Button>
            <Button asChild className="h-10 gap-2 rounded-xl bg-stone-900 px-3 text-white hover:bg-stone-700 sm:px-5 [&_svg]:max-[400px]:hidden">
              <Link href="/sign-up">Get started <ArrowRight size={16}/></Link>
            </Button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-[1176px] px-4 pb-10 pt-5 sm:px-8 sm:pt-3">
        <section className="relative isolate overflow-hidden py-6 sm:py-11 lg:py-14">
          <QuizArt />
          <div className="relative z-10 md:max-w-[61%] lg:max-w-[68%]">
            <h1 className={`${heading.className} mb-4 text-[clamp(2.25rem,5.1vw,4.25rem)] leading-[1.04] tracking-[-0.012em]`}><span className="whitespace-nowrap">Put your skills</span> <span className="relative whitespace-nowrap">to the test<svg viewBox="0 0 285 14" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-1 left-0 h-2.5 w-full text-primary"><path d="M1 10Q105 -5 282 6Q287 9 279 11Q122 5 6 14Z" fill="currentColor"/></svg></span>.</h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">Generate a quiz on any topic or pick a practice set. Get instant feedback on every answer.</p>
          </div>
        </section>
        <Practice />
        <Courses />
      </main>
      <footer className="mx-auto flex max-w-[1176px] flex-wrap items-center gap-5 px-4 pb-8 text-sm text-stone-600 sm:px-8">
        <Link href="/demo" className="flex items-center gap-2 hover:underline"><BookOpen size={16}/>Sample SQL lesson</Link>
        <a href="https://github.com/CodesNiAyban/tech-hub" className="ml-auto hover:underline">GitHub ↗</a>
      </footer>
    </div>
  );
}
