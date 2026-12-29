import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function TeacherStudentButton() {
  return (
    <Link href="/home" aria-label="Dashboard" className="ml-auto flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft size={16} /><span className="max-[420px]:hidden">Dashboard</span>
    </Link>
  );
}
