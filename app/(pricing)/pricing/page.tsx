import db from "@/lib/db";
import { PricingCards } from "../_components/pricing-cards";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Pricing",
}

const PricingPage = async () => {
  const { userId } = await auth();

  if (!userId) {
    return redirect("/sign-in");
  }

  const userSubscription = await db.stripeCustomer.findUnique({
    where: {
      userId: userId,
    },
    select: { status: true, subscription: true },
  });

  const SubscriptionPrices = await db.subscriptionPrices.findMany({select: { subscription: true, recurring: true, price: true }});

  // ADD MORE DETAILS FROM DATABASE E.G. ACTIVE SUBSCRIPTION, RESUME SUBSCRIPTION ETC.

  return (
    <PricingCards testMode={!!process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")} userSubscription={userSubscription} subscriptionPrices={SubscriptionPrices}/>
  );
}

export default PricingPage;