"use client";

import { AlertDialog, AlertDialogContent, AlertDialogTrigger, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CreateQuiz } from "./create-card";

export function CreateQuizDialog({ topic }: { topic?: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger className={topic
        ? "max-w-full truncate rounded-full border px-3.5 py-2 text-sm font-medium hover:border-primary"
        : "flex items-center gap-3 rounded-2xl bg-primary p-5 text-left font-semibold text-primary-foreground transition hover:bg-primary/85"}>
        {topic || <><Sparkles size={20} />Take a Quiz<ArrowUpRight size={18} className="ml-auto" /></>}
      </AlertDialogTrigger>
      <AlertDialogContent aria-describedby={undefined} className="gap-0 p-1 [&>[role=status]]:min-h-40 [&>[role=status]]:bg-card">
        <AlertDialogTitle className="sr-only">Create a quiz</AlertDialogTitle>
        <CreateQuiz topic={topic} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
