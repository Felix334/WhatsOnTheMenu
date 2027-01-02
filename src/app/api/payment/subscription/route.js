import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

// tier: Tarif aus der DB — er entscheidet über die Freischaltung und wird immer geliefert.
// subscription: Stripe-Daten dazu, null ohne laufendes Stripe-Abo.
// stripeError: Stripe nicht erreichbar, subscription ist dann unbekannt (nicht "kein Abo").
export async function GET(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: token.id },
    select: { stripeSubscriptionId: true, subscription: true },
  });

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tier = user.subscription;
  if (!user.stripeSubscriptionId) {
    return NextResponse.json({ tier, subscription: null });
  }

  try {
    const sub = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
    // Beendete Abos bleiben bei Stripe abrufbar, sind aber kein aktives Abo mehr.
    if (["canceled", "incomplete_expired"].includes(sub.status)) {
      return NextResponse.json({ tier, subscription: null });
    }

    return NextResponse.json({
      tier,
      subscription: {
        // current_period_end liegt seit Stripe-API 2025-03-31 an den Abo-Positionen
        status: sub.status,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        currentPeriodEnd: sub.items.data[0]?.current_period_end ?? null,
      },
    });
  } catch (err) {
    if (err?.code === "resource_missing") return NextResponse.json({ tier, subscription: null });
    console.error("Load subscription error:", err);
    return NextResponse.json({ tier, subscription: null, stripeError: true });
  }
}
