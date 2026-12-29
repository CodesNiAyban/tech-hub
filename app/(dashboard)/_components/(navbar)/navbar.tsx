import { canTeach, plan } from "@/lib/subscription";
import { LogoPhone } from "@/components/logo-phone"
import { ModeToggle } from "@/components/theme-button"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AccountMenu } from "@/components/account-menu"
import { Menu } from "lucide-react"
import { MobileSubscriptionCard } from "../(sidebar)/mobile-subscription-card"
import { NavBarRoutes } from "./navbar-routes"
import SearchComponent from "./search"
import { TeacherStudentButton } from "./teacher-student-button"
import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import db from "@/lib/db"
import { redirect } from "next/navigation"
import { Badge } from "@/components/ui/badge"

export const DashboardNavBar = async () => {
    const { userId } = await auth();

    let userSubscription;
    if (userId) {
        userSubscription = await db.stripeCustomer.findUnique({
            where: {
                userId: userId,
            }
        });
    }

    const tier = plan(userSubscription);
    return (
        <header className="topbar">
            <Sheet>
                <SheetTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="shrink-0 md:hidden"
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" aria-describedby={undefined} className="flex flex-col overflow-y-auto">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                        <LogoPhone />
                        {tier && (
                            <Badge className="ml-2 lg:block md:hidden sm:text-sm" variant="outline">
                                <Link href="/pricing">{tier}</Link>
                            </Badge>
                        )}
                    </div>
                    <NavBarRoutes />
                    {!canTeach(userSubscription) &&
                        <div className="mt-auto">
                            <MobileSubscriptionCard />
                        </div>
                    }
                </SheetContent>
            </Sheet>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:gap-4">
                <div className="min-w-0 flex-1">
                    <SearchComponent />
                </div>
                {canTeach(userSubscription) &&
                    <TeacherStudentButton />
                }
                <ModeToggle />
                <AccountMenu />
            </div>
        </header>
    );
}

export default DashboardNavBar;