"use client";

import { useState } from "react";
import type { StripeCustomer, SubscriptionPrices } from "@prisma/client";
import { CircleCheck, Minus } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import styles from "./pricing.module.css";
import { formatPrice } from "@/lib/format";
import { plan } from "@/lib/subscription";


const tiers = [
  { name: "Basic", id: "BASIC", description: "Build your skills with video lessons and personalized quizzes." },
  { name: "Pro", id: "PRO", description: "Take advanced courses and publish your own lessons." },
  { name: "Lifetime", id: "LIFETIME", description: "Get permanent access to every Pro feature with one payment." },
];

const features = [
  { label: "Basic courses" },
  { label: "Video lessons and chapters" },
  { label: "AI-generated quizzes" },
  { label: "Quiz history and progress" },
  { label: "Advanced courses", pro: true },
  { label: "Teacher mode", pro: true },
  { label: "Upload and edit courses", pro: true },
  { label: "Manage students", pro: true },
  { label: "Course analytics", pro: true },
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
    <div className={styles.fancyOverlay}>
      <header className="mx-auto max-w-xl px-4 pt-5 text-center">
        <h1><Logo large /><span className="sr-only"> pricing</span></h1>
        <p className="mt-5 text-lg">Choose a plan for learning or teaching.</p>
        {testMode && <p className="mt-3 text-sm text-muted-foreground">Stripe test mode. Use test cards only.</p>}
        <div role="group" aria-label="Billing interval" className="mx-auto my-6 flex w-fit rounded-full border bg-card p-1">
          {(["month", "year"] as const).map(v => (
            <Button key={v} aria-pressed={v === interval} variant={v === interval ? "default" : "ghost"}
              className="h-9 rounded-full px-6" onClick={() => setIntervalChoice(v)}>
              {v === "month" ? "Monthly" : "Annual"}
            </Button>
          ))}
        </div>
      </header>
      <div className="mx-auto grid max-w-md gap-6 px-5 pb-16 lg:max-w-6xl lg:grid-cols-3">
        {tiers.map(tier => {
          const lifetime = tier.id === "LIFETIME";
          const period = lifetime ? "one_time" : interval;
          const price = subscriptionPrices.find(p => p.subscription === tier.id && p.recurring === period)?.price;
          const active = current === tier.id;
          const resume = userSubscription?.status === "CANCELLED";
          const path = active ? (resume ? "/resume" : "/cancel") : lifetime ? "/lifetime" :
            (tier.id === "PRO" ? "/pro" : "") + "?interval=" + period;
          return (
            <section key={tier.id} aria-label={tier.name} className={`rounded-3xl border bg-card p-7 shadow-sm xl:p-8 ${tier.id !== "BASIC" ? styles.fancyGlassContrast : ""}`}>
              <div className="flex items-center justify-between">
                <h2 className={lifetime ? "text-2xl font-bold text-fuchsia-800 dark:text-orange-300" : "text-2xl font-bold"}>{tier.name}</h2>
                {active && <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">Current plan</span>}
              </div>
              <p className="mt-3 text-sm leading-6 lg:min-h-[72px] xl:min-h-[48px]">{tier.description}</p>
              <p className="my-5 text-4xl font-bold tracking-tight">
                {price == null ? "Unavailable" : formatPrice(price)}
                <span className="text-sm font-medium tracking-normal">{lifetime ? " once" : " / " + interval}</span>
              </p>
              <Button className="w-full rounded-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
                variant={active || tier.id === "BASIC" ? "outline" : "default"}
                disabled={pending || (active ? lifetime : !!current || price == null)} onClick={() => submit(path, active)}>
                {active ? lifetime ? "Purchased" : resume ? "Resume subscription" : "Cancel subscription"
                  : current ? "Another plan is active" : lifetime ? "Buy lifetime access" : "Subscribe"}
              </Button>
              <ul className="mt-6 space-y-3 border-t pt-6 text-sm">
                {features.map(feature => {
                  const available = !feature.pro || tier.id !== "BASIC";
                  return (
                    <li key={feature.label} className={`flex items-center gap-3 ${available ? "font-medium" : "text-zinc-500 dark:text-zinc-400"}`}>
                      {available ? <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
                        : <Minus aria-hidden="true" className="size-5 shrink-0" />}
                      <span className="sr-only">{available ? "Available" : "Unavailable"} </span>{feature.label}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
