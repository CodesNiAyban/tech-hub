import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { plan } from "@/lib/subscription";

export async function ensureCustomer(userId: string, email?: string) {
  const existing = await db.stripeCustomer.findUnique({ where: { userId } });
  if (existing?.stripeCustomerId) return existing.stripeCustomerId;

  const customer = await stripe.customers.create({
    email, metadata: { userId, project: "tech-hub" },
  }, { idempotencyKey: "techhub-customer-" + userId });
  const row = await db.stripeCustomer.upsert({
    where: { userId },
    create: { userId, stripeCustomerId: customer.id, subscription: null },
    update: { stripeCustomerId: customer.id },
  });
  return row.stripeCustomerId!;
}

export async function checkout(req: Request, subscription: "BASIC" | "PRO" | "LIFETIME") {
  try {
    const user = await currentUser();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
    const lifetime = subscription === "LIFETIME";
    const recurring = new URL(req.url).searchParams.get("interval") ?? (lifetime ? "one_time" : "month");
    if (recurring !== "month" && recurring !== "year" && recurring !== "one_time" ||
        lifetime !== (recurring === "one_time")) {
      return new NextResponse("Invalid billing interval", { status: 400 });
    }
    const current = await db.stripeCustomer.findUnique({ where: { userId: user.id } });
    if (plan(current)) return new NextResponse("You already have a plan", { status: 409 });
    const price = await db.subscriptionPrices.findFirst({ where: { subscription, recurring } });
    if (!price) return new NextResponse("Plan unavailable", { status: 404 });
    const product = await stripe.prices.retrieve(price.stripePriceId);
    if (!product.active || product.currency !== price.currency || product.product !== price.stripeProductId ||
        product.unit_amount !== Math.round((price.price ?? 0) * 100) ||
        (product.recurring?.interval ?? "one_time") !== recurring ||
        (product.recurring && product.recurring.interval_count !== 1)) {
      return new NextResponse("Plan configuration changed", { status: 409 });
    }
    const customer = await ensureCustomer(user.id, user.primaryEmailAddress?.emailAddress);
    const metadata = { userId: user.id, type: subscription.toLowerCase() };
    const session = await stripe.checkout.sessions.create({
      customer,
      line_items: [{ price: product.id, quantity: 1 }],
      mode: lifetime ? "payment" : "subscription",
      ...(lifetime ? { metadata } : { subscription_data: { metadata } }),
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
    });
    return NextResponse.json({ url: session.url });
  } catch {
    return new NextResponse("Checkout unavailable", { status: 502 });
  }
}
