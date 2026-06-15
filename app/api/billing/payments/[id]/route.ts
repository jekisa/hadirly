import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Payment } from "@/lib/models";

type PaymentResponseDoc = {
  _id: Types.ObjectId;
  invoiceNumber: string;
  plan: "starter" | "growth" | "enterprise";
  amount: number;
  currency: "IDR";
  provider: "hadirly-sandbox";
  status: "pending" | "paid" | "failed" | "expired";
  expiresAt: Date;
  paidAt?: Date;
};

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: Params) {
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
  }).lean<PaymentResponseDoc | null>();

  if (!payment) {
    return NextResponse.json({ message: "Invoice tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    payment: {
      id: payment._id.toString(),
      invoiceNumber: payment.invoiceNumber,
      plan: payment.plan,
      amount: payment.amount,
      currency: payment.currency,
      provider: payment.provider,
      status: payment.status,
      expiresAt: payment.expiresAt,
      paidAt: payment.paidAt,
    },
  });
}
