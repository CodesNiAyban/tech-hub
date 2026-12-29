import { QueryProvider } from "@/components/providers/query-provider";
import { CreateQuizDialog } from "./create-quiz";

export function HotTopicsCard() {
  const topics = ["SQL joins", "React hooks", "TypeScript", "REST APIs", "JavaScript closures", "CSS grid", "Python", "Git branches"];
  return (
    <section className="surface min-w-0 p-6">
      <h2 className="text-xl font-semibold">Suggested topics</h2>
      <p className="page-subtitle">Choose one to customize your quiz.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <QueryProvider>
          {topics.map(topic =>
            <CreateQuizDialog key={topic} topic={topic} />
          )}
        </QueryProvider>
      </div>
    </section>
  );
}
