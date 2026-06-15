import { NextResponse } from "next/server";
import { z } from "zod";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Payment } from "@/lib/models";
import { subscriptionPlans } from "@/lib/plans";

const schema = z.object({
  plan: z.enum(["starter", "growth", "enterprise"]),
});

function makeInvoiceNumber() {
  const date = new Date();
  const compactDate = date.toISOString().slice(0, 10).replaceAll("-", "");
  return `HDL-${compactDate}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function POST(request: Request) {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Paket tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const plan = subscriptionPlans[parsed.data.plan];
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  const payment = await Payment.create({
    tenantId: session.tenantId,
    plan: plan.id,
    invoiceNumber: makeInvoiceNumber(),
    amount: plan.price,
    currency: "IDR",
    provider: "hadirly-sandbox",
    providerReference: `sandbox_${crypto.randomUUID()}`,
    checkoutUrl: "",
    status: "pending",
    expiresAt,
  });

  payment.checkoutUrl = `/billing/checkout/${payment._id.toString()}`;
  await payment.save();

  return NextResponse.json({
    paymentId: payment._id.toString(),
    invoiceNumber: payment.invoiceNumber,
    checkoutUrl: payment.checkoutUrl,
  });
}
