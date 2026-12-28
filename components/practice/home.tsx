import { ArrowRight, ArrowUpRight, BookOpen, Github, PlayCircle, Zap } from "lucide-react";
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
            <Link key={course.id} href={{ pathname: "/sign-in", query: { redirect_url: "/?title=" + encodeURIComponent(title) } }} className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-orange-400 hover:shadow-sm">
              <span className={`rounded-xl p-3 ${color}`}><Icon size={25}/></span>
              <span className="text-sm font-semibold">{title}<span className="mt-1 block text-xs font-normal text-stone-500">Sign in to explore</span></span>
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
    <div className="min-h-screen bg-[#f7f7f5] text-[#201f22]">
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-8" aria-label="Main">
          <div className="text-xl [&_img]:hidden [&_div]:flex"><Logo /></div>
          <div className="hidden gap-7 text-sm font-medium text-stone-600 md:flex">
            <Link href="#courses" className="hover:text-black">Courses</Link>
            <Link href="/demo" className="flex items-center gap-2 hover:text-black"><PlayCircle size={16}/>Sample lesson</Link>
            <a href="https://github.com/CodesNiAyban/tech-hub" className="flex items-center gap-2 hover:text-black"><Github size={16}/>GitHub</a>
          </div>
          <div className="flex items-center gap-1 sm:gap-3">
            <Button variant="ghost" asChild className="px-2"><Link href="/sign-in">Sign in</Link></Button>
            <Button asChild className="h-10 gap-2 rounded-xl bg-stone-900 px-3 text-white hover:bg-stone-700 sm:px-5">
              <Link href="/sign-up">Get started <ArrowRight size={16}/></Link>
            </Button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 pb-10 pt-5 sm:px-8 sm:pt-8">
        <section className="relative isolate overflow-hidden rounded-3xl bg-[#202023] px-6 py-8 text-white sm:px-10 sm:py-10">
          <QuizArt />
          <div className="relative z-10 md:max-w-[54%] lg:max-w-[62%]">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-orange-300"><Zap fill="currentColor" size={15}/>Practice lab</p>
            <h1 className={`${heading.className} my-3 text-[36px] leading-[1.08] sm:text-5xl lg:text-[56px]`}>Put your skills <span className="whitespace-nowrap text-primary">to the test.</span></h1>
            <p className="max-w-[510px] text-sm leading-relaxed text-stone-300 sm:text-base">Turn any topic into a quick AI quiz, or explore a course and track your progress as you learn.</p>
          </div>
        </section>
        <Practice />
        <Courses />
      </main>
      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-5 px-4 pb-8 text-sm text-stone-600 sm:px-8">
        <Link href="/demo" className="flex items-center gap-2 hover:underline"><BookOpen size={16}/>Sample SQL lesson</Link>
        <a href="https://github.com/CodesNiAyban/tech-hub" className="ml-auto hover:underline">GitHub ↗</a>
      </footer>
    </div>
  );
}
