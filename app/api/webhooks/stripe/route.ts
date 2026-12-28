import db from "@/lib/db";
import { stripe } from "@/lib/stripe";

import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
    const body = await req.text();
    const signature = (await headers()).get("Stripe-Signature") as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error: any) {
        return new NextResponse(`⚠️ Webhook Error: ${error.message}`, { status: 400 });
    }

    try {
        let subscription;

        switch (event.type) {
            case "checkout.session.completed":
                const session = event.data.object as Stripe.Checkout.Session;
                if (session.mode === "payment" && session.payment_status === "paid") {
                    if (session.metadata && session.metadata.type === "course") {
                        const key = { courseId: session.metadata.courseId, userId: session.metadata.userId };
                        await db.$transaction([
                            db.purchase.upsert({ where: { userId_courseId: key }, create: key, update: {} }),
                            db.enrollees.upsert({ where: { userId_courseId: key }, create: key, update: {} }),
                        ]);
                    } else if (session.metadata && session.metadata.type === "lifetime") {
                        await db.stripeCustomer.update({
                            where: {
                                userId: session.metadata.userId,
                            },
                            data: {
                                status: "ACTIVE",
                                subscription: "LIFETIME"
                            }
                        });
                    }
                }
                break;
            case "customer.subscription.created":
            case "customer.subscription.updated":
            case "customer.subscription.resumed":
            case "customer.subscription.deleted": {
                // Read the current state so a delayed event cannot reinstate an old plan.
                subscription = await stripe.subscriptions.retrieve(event.data.object.id);
                const { userId, type } = subscription.metadata;
                if (!userId || (type !== "basic" && type !== "pro")) break;
                const stripeCustomerId = typeof subscription.customer === "string"
                    ? subscription.customer : subscription.customer.id;
                const active = ["active", "trialing"].includes(subscription.status);
                await db.stripeCustomer.updateMany({
                    where: { userId, stripeCustomerId, OR: [
                        { subscription: null }, { subscription: { not: "LIFETIME" } },
                    ] },
                    data: {
                        subscription: active ? (type === "basic" ? "BASIC" : "PRO") : null,
                        status: !active ? "INACTIVE" : subscription.cancel_at_period_end ? "CANCELLED" : "ACTIVE",
                    },
                });
                break;
            }
            default:
                return new NextResponse(
                    `Webhook Error: Unhandled Event type ${event.type}`,
                    { status: 200 }
                );
        }
        return new NextResponse("Success", { status: 200 });
    } catch (error: any) {
        console.error("Stripe event processing failed", event.type);
        return new NextResponse("Failed", { status: 500 });
    }
}
