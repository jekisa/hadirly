import { redirect } from "next/navigation";
import { BillingCheckoutButton } from "@/components/BillingCheckoutButton";
import { canManagePeople, getFreshSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Tenant } from "@/lib/models";
import { formatCurrency, getPlanLabel, getSubscriptionSummary, subscriptionPlans } from "@/lib/plans";

type TenantBilling = {
  plan: "trial" | "starter" | "growth" | "enterprise";
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt?: Date;
  subscriptionEndsAt?: Date;
  createdAt?: Date;
};

export default async function BillingPage() {
  const session = await getFreshSession();
  if (!session || !canManagePeople(session.role)) redirect("/dashboard");

  await connectMongo();
  const tenant = await Tenant.findById(session.tenantId).lean<TenantBilling | null>();
  if (!tenant) redirect("/login");

  const subscription = getSubscriptionSummary(tenant);

  return (
    <>
      <div className="topbar hero-strip">
        <div>
          <p className="eyebrow">Billing</p>
          <h1>Pembayaran Berlangganan</h1>
          <p className="muted">Kelola paket Hadirly dan buat invoice pembayaran.</p>
        </div>
      </div>

      <section className="grid grid-3 stats-row">
        <div className="card stat elevated">
          <span className="muted">Paket Aktif</span>
          <strong>{getPlanLabel(tenant.plan)}</strong>
        </div>
        <div className="card stat elevated">
          <span className="muted">Status</span>
          <strong>{tenant.subscriptionStatus}</strong>
        </div>
        <div className="card stat elevated">
          <span className="muted">Sisa Hari</span>
          <strong>{subscription.remainingDays}</strong>
        </div>
      </section>

      <section className="pricing-grid billing-grid">
        {Object.values(subscriptionPlans).map((plan) => (
          <article className={`pricing-card ${tenant.plan === plan.id ? "featured" : ""}`} key={plan.id}>
            {tenant.plan === plan.id ? <span className="popular">Paket saat ini</span> : null}
            <h3>{plan.name}</h3>
            <p>{plan.description}</p>
            <div className="price">
              <strong>{formatCurrency(plan.price)}</strong>
              <span>/bulan</span>
            </div>
            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <BillingCheckoutButton plan={plan.id} />
          </article>
        ))}
      </section>
    </>
  );
}
