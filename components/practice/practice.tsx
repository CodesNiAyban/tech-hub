"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight, Database, Dices, Loader2, Sparkles, Timer, Zap } from "lucide-react";
import { SiJavascript, SiPython, SiReact } from "react-icons/si";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { presets, type Quiz } from "./questions";
import { Player } from "./player";

const icons = [
  { Icon: SiJavascript, color: "bg-yellow-100 text-yellow-950" },
  { Icon: SiPython, color: "bg-blue-50 text-blue-600" },
  { Icon: SiReact, color: "bg-cyan-50 text-cyan-700" },
  { Icon: Database, color: "bg-violet-100 text-violet-600" },
];
const suggestions = ["CSS grid", "JavaScript closures", "SQL joins", "REST APIs", "Data structures", "Computer networks"];
const storageKey = "techhub.guest.retryAt";

function clock(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .slice(seconds >= 3600 ? 0 : 1).map(v => String(v).padStart(2, "0")).join(":");
}

export function Practice() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Easy");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<Quiz | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function sync() {
      try {
        const until = Number(localStorage.getItem(storageKey));
        setRemaining(Math.max(0, Math.ceil((until - Date.now()) / 1000)) || 0);
      } catch { /* Storage is optional. The server enforces the limit. */ }
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);
  useEffect(() => {
    if (!remaining) return;
    const tick = window.setTimeout(() => setRemaining(s => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(tick);
  }, [remaining]);

  function show(next: Quiz | null) {
    setQuiz(next);
    setError("");
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }

  async function generate(event: FormEvent) {
    event.preventDefault();
    if (pending || remaining || topic.trim().length < 2) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/quiz/guest", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), level }),
      });
      const body = await response.json();
      const seconds = Number(response.headers.get("Retry-After") || body.seconds);
      if (seconds > 0) {
        setRemaining(seconds);
        try { localStorage.setItem(storageKey, String(Date.now() + seconds * 1000)); } catch {}
      }
      if (response.ok) {
        const generated = { title: topic.trim(), questions: body.questions };
        setLatest(generated);
        show(generated);
      } else setError(body.error);
    } catch {
      setError("Could not load a quiz. Check your connection or try a ready-made quiz.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-2 grid items-stretch gap-5 lg:grid-cols-[1.45fr_1fr]">
      <Card ref={panel} tabIndex={-1} className="min-w-0 scroll-mt-4 rounded-3xl border-stone-200 p-5 outline-none sm:p-7">
        {quiz ? <Player key={quiz === latest ? "latest" : quiz.title} quiz={quiz} close={() => show(null)} /> :
          <form onSubmit={generate}>
            <div className="flex items-center gap-2.5">
              <Sparkles className="text-orange-500" size={23}/>
              <h2 className="text-xl font-bold tracking-tight">Create a quiz</h2>
            </div>
            <p className="mt-1.5 text-sm text-stone-600">Try three multiple-choice questions on a topic you choose.</p>
            <fieldset disabled={pending} className="mt-6">
              <label className="text-sm font-semibold" htmlFor="topic">Topic</label>
              <div className="relative mt-2">
                <Input id="topic" value={topic} minLength={2} maxLength={64} required autoComplete="off"
                  onChange={e => { setTopic(e.target.value); setError(""); }}
                  placeholder="e.g. JavaScript closures" className="h-12 rounded-xl border-stone-300 bg-white pl-4 pr-12 text-base focus-visible:ring-orange-400"/>
                <Button aria-label="Suggest a topic" title="Suggest a topic" type="button" size="icon" variant="ghost" className="absolute right-1 top-1 text-stone-500"
                  onClick={() => {
                    const choices = suggestions.filter(t => t !== topic);
                    setTopic(choices[Math.floor(Math.random() * choices.length)]);
                    setError("");
                  }}><Dices size={20}/></Button>
              </div>
            </fieldset>
            <fieldset disabled={pending} className="mt-5">
              <legend className="text-sm font-semibold">Difficulty</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["Easy", "Medium", "Hard"].map((name, i) => (
                  <button key={name} type="button" onClick={() => setLevel(name)} aria-pressed={level === name}
                    className={cn("flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium hover:bg-stone-50",
                      level === name && "border-stone-900 bg-stone-900 text-white hover:bg-stone-800")}>
                    <span className="hidden items-end gap-0.5 min-[390px]:flex" aria-hidden="true">
                      {[0, 1, 2].map(bar => <span key={bar} className={cn("w-1 rounded-sm", bar > i ? (level === name ? "bg-stone-600" : "bg-stone-200") : ["bg-emerald-600", "bg-orange-500", "bg-rose-500"][i])}
                        style={{height: 6 + bar * 4}}/>)}
                    </span>{name}
                  </button>
                ))}
              </div>
            </fieldset>
            <Button disabled={pending || remaining > 0 || topic.trim().length < 2}
              className="mt-6 h-12 w-full gap-2 rounded-xl text-[15px] font-semibold disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100">
              {pending ? <><Loader2 size={18} className="animate-spin"/>Generating quiz…</> :
                remaining ? <><Timer size={18}/>Next quiz in {clock(remaining)}</> :
                  <>Generate quiz <ArrowRight size={18}/></>}
            </Button>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            {latest && <Button type="button" variant="outline" className="mt-3 w-full rounded-xl" onClick={() => show(latest)}>Replay your last quiz</Button>}
            {remaining > 0 && <p className="mt-3 text-center text-sm text-muted-foreground">Try a practice set while you wait.</p>}
          </form>}
      </Card>
      <Card className="rounded-2xl p-5 sm:p-7">
        <div className="flex items-center gap-2.5"><Zap size={22} className="fill-orange-400 text-orange-500"/>
          <h2 className="text-xl font-bold tracking-tight">Quick practice</h2>
        </div>
        <p className="mt-1.5 text-sm text-stone-600">Pick a set and start right away.</p>
        <div className="mt-4 divide-y divide-stone-100">
          {presets.map((preset, i) => {
            const { Icon, color } = icons[i];
            return <button key={preset.title} disabled={pending || quiz === preset} onClick={() => show(preset)}
              className="group flex w-full items-center gap-3 py-2.5 text-left disabled:opacity-60">
              <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", color)}><Icon size={23}/></span>
              <span className="text-sm font-semibold group-hover:text-orange-700">{preset.title}
                <span className="mt-0.5 block text-xs font-normal text-stone-500">3 questions</span>
              </span>
              <ChevronRight className="ml-auto text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-black" size={18}/>
            </button>;
          })}
        </div>
      </Card>
    </div>
  );
}
