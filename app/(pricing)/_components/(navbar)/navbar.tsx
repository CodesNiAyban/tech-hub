import { AccountMenu } from "@/components/account-menu"
import { ModeToggle } from "@/components/theme-button"
import { TeacherStudentButton } from "./teacher-student-button"

export const CourseNavbar = () => {
    return (
        <header className="topbar">
            <TeacherStudentButton />
            <ModeToggle />
            <AccountMenu />
        </header>
    );
}