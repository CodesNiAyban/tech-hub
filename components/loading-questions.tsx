import { Loader2 } from "lucide-react";

export default function LoadingQuestions({ finished }: { finished: boolean }) {
  return (
    <div role="status" className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-muted px-4 py-3 text-sm font-medium text-foreground">
      <Loader2 aria-hidden="true" className="size-5 shrink-0 motion-safe:animate-spin" />
      {finished ? "Opening your quiz..." : "Generating questions..."}
    </div>
  );
}
