import { AccountMenu } from "@/components/account-menu"
import { ModeToggle } from "@/components/theme-button"
import { TeacherStudentButton } from "./teacher-student-button"
import { Logo } from "@/components/logo"

export const CourseNavbar = () => {
    return (
        <header className="topbar">
            <Logo />
            <TeacherStudentButton />
            <ModeToggle />
            <AccountMenu />
        </header>
    );
}