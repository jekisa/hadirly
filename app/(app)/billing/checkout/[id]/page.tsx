import { notFound, redirect } from "next/navigation";
import { ConfirmPaymentButton } from "@/components/ConfirmPaymentButton";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Payment } from "@/lib/models";
import { formatCurrency, subscriptionPlans } from "@/lib/plans";

type PageProps = {
  params: Promise<{ id: string }>;
};

type CheckoutPayment = {
  _id: { toString(): string };
  invoiceNumber: string;
  plan: "starter" | "growth" | "enterprise";
  amount: number;
  provider: "hadirly-sandbox";
  status: "pending" | "paid" | "failed" | "expired";
  expiresAt: Date;
};

export default async function CheckoutPage({ params }: PageProps) {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) redirect("/dashboard");

  const { id } = await params;
  await connectMongo();
  const payment = await Payment.findOne({
    _id: id,
    tenantId: session.tenantId,
  }).lean<CheckoutPayment | null>();

  if (!payment) notFound();
  const plan = subscriptionPlans[payment.plan];

  return (
    <>
      <div className="topbar hero-strip">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Invoice {payment.invoiceNumber}</h1>
          <p className="muted">Gateway sandbox Hadirly untuk simulasi pembayaran berlangganan.</p>
        </div>
      </div>

      <section className="checkout-layout">
        <div className="card checkout-card">
          <p className="eyebrow">Ringkasan Pembayaran</p>
          <h2>Paket {plan.name}</h2>
          <dl className="invoice-list">
            <div>
              <dt>Provider</dt>
              <dd>Hadirly Sandbox Gateway</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`badge ${payment.status === "paid" ? "success" : ""}`}>{payment.status}</span>
              </dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatCurrency(payment.amount)}</dd>
            </div>
            <div>
              <dt>Kedaluwarsa</dt>
              <dd>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(payment.expiresAt)}</dd>
            </div>
          </dl>
          {payment.status === "paid" ? (
            <div className="badge success">Invoice sudah dibayar</div>
          ) : (
            <ConfirmPaymentButton paymentId={payment._id.toString()} />
          )}
        </div>
        <div className="card checkout-card soft-panel">
          <p className="eyebrow">Production Note</p>
          <h2>Siap diganti Midtrans/Xendit</h2>
          <p className="muted">
            Endpoint checkout saat ini memakai gateway sandbox internal. Untuk production, ganti
            pembuatan `checkoutUrl` dengan Snap Token Midtrans atau invoice Xendit, lalu arahkan
            webhook sukses ke logic konfirmasi subscription yang sama.
          </p>
        </div>
      </section>
    </>
  );
}
