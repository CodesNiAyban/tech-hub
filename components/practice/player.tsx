import { useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Quiz } from "./questions";

export function Player({ quiz, close }: { quiz: Quiz; close: () => void }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const { title, questions } = quiz;
  const item = questions[index];
  const choice = answers[index];
  const score = answers.filter((answer, i) => answer === questions[i].answer).length;

  return (
    <div className="[overflow-wrap:anywhere]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Back to generator" onClick={close}><X size={18}/></Button>
      </div>
      <div aria-live="polite">
        {item ? <>
          <div className="my-4 flex gap-2" aria-hidden="true">{questions.map((q, i) =>
            <span key={q.question} className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-primary" : "bg-stone-200")}/>)}
          </div>
          <p className="text-sm text-stone-600">Question {index + 1} of {questions.length} · {score} correct</p>
          <h3 className="my-4 text-lg font-semibold">{item.question}</h3>
          <div className="grid gap-2">
            {item.options.map((option, i) => {
              const correct = choice && option === item.answer;
              return <button key={option} disabled={!!choice} onClick={() => setAnswers([...answers, option])}
                className={cn("flex items-center gap-3 rounded-xl border p-3 text-left text-sm enabled:hover:bg-stone-50",
                  correct ? "border-emerald-600 bg-emerald-50" : choice === option && "border-rose-500 bg-rose-50")}>
                <span className="font-semibold text-stone-600">{String.fromCharCode(65 + i)}</span>
                {option}
                {correct && <Check className="ml-auto shrink-0 text-emerald-700" size={18}/>}
              </button>;
            })}
          </div>
          {choice && <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">{choice === item.answer ? "Correct!" : `Correct answer: ${item.answer}`}</p>
            <Button className="gap-2 rounded-xl" onClick={() => setIndex(i => i + 1)}>
              {index === questions.length - 1 ? "View results" : "Next question"} <ArrowRight size={16}/>
            </Button>
          </div>}
        </> : <>
          <h3 className="my-4 text-3xl font-bold">{score} of {questions.length} correct</h3>
          {questions.map((q, i) => <div key={q.question} className="border-t py-3 text-sm">
            <p className="font-semibold">{q.question}</p>
            {answers[i] !== q.answer && <p className="text-rose-700">You chose {answers[i]}</p>}
            <p className="text-emerald-800">{q.answer}</p>
          </div>)}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button className="rounded-xl" onClick={close}>Back to generator</Button>
            <Button className="gap-2 rounded-xl" variant="outline" onClick={() => { setIndex(0); setAnswers([]); }}><RotateCcw size={15}/>Retry quiz</Button>
          </div>
        </>}
      </div>
    </div>
  );
}
