"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Check, RotateCcw } from "lucide-react";
import sample from "./sample.json";

const notes = [
  "WHERE filters rows before the database returns the results.",
  "ORDER BY arranges rows in ascending or descending order.",
  "SELECT names the columns you want in the result.",
];

export default function Demo() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const item = sample[index];
  const choice = answers[index];
  const score = answers.filter((answer, i) => answer === sample[i].answer).length;
  const action = "flex items-center justify-center gap-2 rounded-xl bg-orange-400 px-5 py-3 font-semibold text-slate-950 hover:bg-orange-300";

  return (
    <main className="min-h-screen bg-slate-950 px-5 pb-12 text-slate-100">
      <header className="mx-auto flex max-w-5xl items-center justify-between border-b border-slate-800 py-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold"><BookOpen className="text-orange-400" />TechHub</Link>
        <Link className="text-sm hover:underline" href="/sign-in">Sign in &rarr;</Link>
      </header>
      <div className="mx-auto grid max-w-5xl gap-8 py-10 md:grid-cols-[2fr_3fr] md:py-20">
        <section className="md:pt-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">Sample lesson / Databases</p>
          <h1 className="my-4 text-4xl font-bold tracking-tight">SQL essentials</h1>
          <p className="max-w-sm leading-7 text-slate-300">Find the names of students who passed, starting with the highest score. Which part of this query does each job?</p>
          <pre className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm leading-7"><span className="text-orange-300">SELECT</span> name{"\n"}<span className="text-orange-300">FROM</span> students{"\n"}<span className="text-orange-300">WHERE</span> score &gt;= 75{"\n"}<span className="text-orange-300">ORDER BY</span> score DESC;</pre>
          <p className="mt-5 text-sm leading-6 text-slate-400">This demo uses a saved AI-generated quiz. Your answers stay in this tab.</p>
        </section>
        <section aria-live="polite" className="rounded-3xl bg-white p-6 text-slate-950 sm:p-9">
          {item ? <>
            <div className="flex justify-between text-sm font-semibold text-slate-600"><span>Question {index + 1} of {sample.length}</span><span>{score} correct</span></div>
            <div className="my-5 flex gap-2">{sample.map((q, i) => <div key={q.question} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-orange-400" : "bg-slate-200"}`}/>)}</div>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">{item.question}</h2>
            {item.options.map((option, i) => (
              <button key={option} disabled={!!choice} onClick={() => setAnswers([...answers, option])}
                className={`mb-3 flex w-full items-center gap-3 rounded-xl border p-3 text-left font-medium ${choice && option === item.answer ? "border-green-600 bg-green-50" : choice === option ? "border-rose-500 bg-rose-50" : "border-slate-200 enabled:hover:bg-slate-100"}`}>
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm">{String.fromCharCode(65+i)}</span>{option}
                {choice && option === item.answer && <Check className="ml-auto text-green-700" />}
              </button>
            ))}
            {choice && <>
              <p className="my-5"><strong>{choice === item.answer ? "Correct. " : "Review this one. "}</strong>{notes[index]}</p>
              <button className={action} onClick={() => setIndex(index + 1)}>{index === sample.length - 1 ? "View results" : "Next question"}<ArrowRight size={18}/></button>
            </>}
          </> : <>
            <h2 className="text-3xl font-bold">{score} of {sample.length} correct</h2>
            {sample.map((q, i) => <div key={q.question} className="my-5 border-b pb-4">
              <strong>{q.answer}</strong>{answers[i] !== q.answer && <p className="text-rose-700">You chose {answers[i]}</p>}
              <p className="text-slate-600">{notes[i]}</p>
            </div>)}
            <button className={action} onClick={() => { setAnswers([]); setIndex(0); }}><RotateCcw size={18}/>Try again</button>
          </>}
        </section>
      </div>
    </main>
  );
}
