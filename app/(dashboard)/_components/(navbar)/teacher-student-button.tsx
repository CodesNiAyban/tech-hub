"use client";

import { Button } from "@/components/ui/button";
import { GraduationCap, Presentation } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function TeacherStudentButton() {
  const teacher = /^\/(teacher|admin)/.test(usePathname());
  const Icon = teacher ? GraduationCap : Presentation;
  const label = teacher ? "Student mode" : "Teacher mode";
  return (
    <Button asChild variant="outline" size="sm" className="shrink-0 gap-2 px-2 sm:px-3">
      <Link href={teacher ? "/home" : "/teacher/courses"} aria-label={label} title={label}>
        <Icon size={17} /><span className="hidden sm:inline">{label}</span>
      </Link>
    </Button>
  );
}
