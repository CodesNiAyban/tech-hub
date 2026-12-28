"use client";

import { useState } from "react";
import type { StripeCustomer, SubscriptionPrices } from "@prisma/client";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { plan } from "@/lib/subscription";
import { Logo } from "./logo";

const tiers = [
  { name: "Basic", id: "BASIC", features: ["Basic courses", "AI practice quizzes", "Quiz history and progress"] },
  { name: "Pro", id: "PRO", features: ["All Basic features", "Advanced courses", "Publish and manage courses"] },
  { name: "Lifetime", id: "LIFETIME", features: ["All Pro features", "Future courses", "One payment, no renewals"] },
];

interface Props {
  userSubscription: Pick<StripeCustomer, "subscription" | "status"> | null;
  subscriptionPrices: Pick<SubscriptionPrices, "subscription" | "recurring" | "price">[];
  testMode: boolean;
}

export function PricingCards({ userSubscription, subscriptionPrices, testMode }: Props) {
  const [interval, setIntervalChoice] = useState<"month" | "year">("month");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const current = plan(userSubscription);

  async function submit(path: string, manage: boolean) {
    setPending(true);
    try {
      const response = await fetch("/api/subscription" + path, { method: manage ? "PATCH" : "POST" });
      if (!response.ok) throw new Error();
      if (manage) {
        toast.success(path === "/resume" ? "Subscription resumed" : "Cancellation scheduled for the end of this period");
        router.refresh();
      } else {
        window.location.assign((await response.json()).url);
      }
    } catch {
      toast.error("Could not update your plan. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex justify-center"><Logo /></div>
      <h1 className="mt-6 text-center text-4xl font-bold tracking-tight">Choose your plan</h1>
      {testMode && <p className="mt-3 text-center text-sm text-muted-foreground">Stripe test mode. Use test cards only.</p>}
      <div className="my-8 flex justify-center gap-2">
        {(["month", "year"] as const).map(v => <Button key={v} aria-pressed={v === interval}
          variant={v === interval ? "default" : "outline"} onClick={() => setIntervalChoice(v)}>
          {v === "month" ? "Monthly" : "Annual"}
        </Button>)}
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {tiers.map(tier => {
          const lifetime = tier.id === "LIFETIME";
          const period = lifetime ? "one_time" : interval;
          const price = subscriptionPrices.find(p => p.subscription === tier.id && p.recurring === period)?.price;
          const active = current === tier.id;
          const resume = userSubscription?.status === "CANCELLED";
          const path = active ? (resume ? "/resume" : "/cancel") : lifetime ? "/lifetime" :
            (tier.id === "PRO" ? "/pro" : "") + "?interval=" + period;
          return (
            <Card key={tier.id} className={`rounded-2xl p-6 ${tier.id === "PRO" ? "border-primary" : ""}`}>
              <h2 className="text-2xl font-bold">{tier.name}</h2>
              <p className="my-5 text-3xl font-bold">{price == null ? "Unavailable" : formatPrice(price)}
                <span className="text-sm font-normal">{lifetime ? " once" : " / " + interval}</span>
              </p>
              <Button className="w-full" disabled={pending || !!current && (!active || lifetime) || price == null}
                onClick={() => submit(path, active)}>
                {active ? lifetime ? "Purchased" : resume ? "Resume subscription" : "Cancel subscription"
                  : current ? "Another plan is active" : lifetime ? "Buy lifetime access" : "Subscribe"}
              </Button>
              <ul className="mt-6 space-y-4 text-sm">
                {tier.features.map(f => <li key={f} className="flex items-center gap-2"><Check size={17} className="text-primary"/>{f}</li>)}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
