import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Payment, Tenant } from "@/lib/models";
import { PlanId, subscriptionPlans } from "@/lib/plans";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: Params) {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ message: "Invoice tidak valid." }, { status: 400 });
  }

  await connectMongo();
  const payment = await Payment.findOne({
    _id: id,
    tenantId: session.tenantId,
  });

  if (!payment) {
    return NextResponse.json({ message: "Invoice tidak ditemukan." }, { status: 404 });
  }

  if (payment.status === "paid") {
    return NextResponse.json({ ok: true, message: "Invoice sudah dibayar." });
  }

  if (payment.expiresAt.getTime() < Date.now()) {
    payment.status = "expired";
    await payment.save();
    return NextResponse.json({ message: "Invoice sudah kedaluwarsa." }, { status: 409 });
  }

  const paymentPlan = payment.plan as Exclude<PlanId, "trial">;
  const plan = subscriptionPlans[paymentPlan];
  const tenant = await Tenant.findById(session.tenantId);
  if (!tenant) {
    return NextResponse.json({ message: "Tenant tidak ditemukan." }, { status: 404 });
  }

  const now = new Date();
  const candidateEnds = [tenant.subscriptionEndsAt, tenant.trialEndsAt, now].filter(
    (date): date is Date => Boolean(date)
  );
  const currentEnd = candidateEnds.reduce((latest, date) =>
    date.getTime() > latest.getTime() ? date : latest
  );
  const subscriptionEndsAt = new Date(currentEnd);
  subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + plan.durationDays);

  payment.status = "paid";
  payment.paidAt = new Date();
  await payment.save();

  tenant.plan = paymentPlan;
  tenant.subscriptionStatus = "active";
  tenant.subscriptionEndsAt = subscriptionEndsAt;
  await tenant.save();

  return NextResponse.json({
    ok: true,
    plan: tenant.plan,
    subscriptionEndsAt: tenant.subscriptionEndsAt,
  });
}
