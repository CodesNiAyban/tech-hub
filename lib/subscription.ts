import type { StripeCustomer, SubscriptionType } from "@prisma/client";

export function plan(customer: Pick<StripeCustomer, "status" | "subscription"> | null | undefined) {
  if (!customer || customer.status === "INACTIVE" || customer.subscription === "null") return null;
  // CANCELLED means Stripe has scheduled cancellation at the end of the paid period.
  return customer.subscription;
}

export function canTeach(customer: Parameters<typeof plan>[0]) {
  const tier = plan(customer);
  return tier === "PRO" || tier === "LIFETIME";
}

export function canView(required: SubscriptionType | null, tier: SubscriptionType | null, purchased: boolean) {
  return !required || required === "null" || purchased || tier === "PRO" || tier === "LIFETIME" || required === tier;
}

type Lesson = { id: string; userProgress: { isCompleted: boolean }[] | null };

export function previousComplete(chapters: Lesson[], id: string) {
  const index = chapters.findIndex(c => c.id === id);
  return index === 0 || (index > 0 && !!chapters[index - 1].userProgress?.[0]?.isCompleted);
}
