import { getAnalytics } from "@/actions/get-analytics";
import { checkRole } from "@/lib/role";
import db from "@/lib/db";
import { canTeach } from "@/lib/subscription";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Chart } from "./_components/chart";
import { DataCard } from "./_components/data-card";

export const maxDuration = 60;

// Define the type for params
type AnalyticsPageParams = {
  searchParams: Promise<{ search?: string }>;
};

const AnalyticsPage = async (params: AnalyticsPageParams) => {


  const { userId } = await auth();

  if (!userId) {
    return redirect("/sign-in");
  }

  if (!canTeach(await db.stripeCustomer.findUnique({ where: { userId } })) && !await checkRole("admin")) redirect("/pricing");

  const { data, totalRevenue, totalSales } = await getAnalytics(userId);

  return (
    <div className="space-y-6">
      <h1 className="page-heading">Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <DataCard label="Total Revenue" value={totalRevenue} shouldFormat />
        <DataCard label="Total Sales" value={totalSales} />
      </div>
      <Chart data={data} />
    </div>
  );
};

export default AnalyticsPage;
