import { Logo } from "@/components/logo"
import { canTeach, plan } from "@/lib/subscription"
import { SidebarRoutes } from "./sidebar-routes"
import { SubscriptionCard } from "./subscription-card"
import db from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export const SideBar = async () => {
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
    <div className="hidden overflow-y-auto border-r bg-card md:block">
      <div className="flex min-h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-5">
          <Logo />
          {tier && (
            <Badge className="ml-auto border-0 bg-muted px-2 text-[10px] font-semibold tracking-wider" variant="outline">
              <Link href="/pricing">{tier === "LIFETIME" ? "LT" : tier}</Link>
            </Badge>
          )}
        </div>
        <div className="flex-1">
          <SidebarRoutes />
        </div>
        {!canTeach(userSubscription) && (
          <div className="mt-auto p-4">
            <SubscriptionCard />
          </div>
        )}
      </div>
    </div>
  );
}
