import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowUpRight, History } from "lucide-react";
import HistoryComponent from "./histories";

export function HistoryDialog({ userId }: { userId: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger className="surface flex items-center gap-3 p-5 text-left font-semibold transition hover:border-foreground/30">
        <History size={20} />Quiz history<ArrowUpRight size={18} className="ml-auto" />
      </AlertDialogTrigger>
      <AlertDialogContent aria-describedby={undefined}>
        <AlertDialogTitle>Quiz history</AlertDialogTitle>
        <HistoryComponent limit={100} userId={userId} />
        <AlertDialogCancel>Close</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  );
}
