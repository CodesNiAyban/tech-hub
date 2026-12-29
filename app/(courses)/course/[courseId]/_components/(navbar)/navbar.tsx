import { AccountMenu } from "@/components/account-menu"
import { ModeToggle } from "@/components/theme-button"
import { Chapter, Course, UserProgress } from "@prisma/client"
import CourseMobileSidebar from "../(sidebar)/course-mobile-sidebar"
import { TeacherStudentButton } from "./teacher-student-button"

interface CourseNavbarProps {
    course: Course & {
        chapters: (Chapter & {
            userProgress: UserProgress[] | null;
        })[];
    };
    progressCount: number | null;
}

export const CourseNavbar = ({ course, progressCount }: CourseNavbarProps) => {
    return (
        <header className="topbar">
            <CourseMobileSidebar course={course} progressCount={progressCount} />
            <TeacherStudentButton />
            <ModeToggle />
            <AccountMenu />
        </header>
    );
}