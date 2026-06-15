export type PlanId = "trial" | "starter" | "growth" | "enterprise";

export const subscriptionPlans: Record<
  Exclude<PlanId, "trial">,
  {
    id: Exclude<PlanId, "trial">;
    name: string;
    price: number;
    durationDays: number;
    description: string;
    features: string[];
  }
> = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 149000,
    durationDays: 30,
    description: "Untuk bisnis kecil yang mulai menata absensi digital.",
    features: ["50 karyawan", "Multi role", "Export laporan", "Riwayat absensi"],
  },
  growth: {
    id: "growth",
    name: "Growth",
    price: 349000,
    durationDays: 30,
    description: "Untuk tim berkembang dan multi departemen.",
    features: ["250 karyawan", "Dashboard real-time", "Filter dan pagination", "Prioritas support"],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price: 999000,
    durationDays: 30,
    description: "Untuk perusahaan dengan kebutuhan kontrol dan integrasi khusus.",
    features: ["Karyawan unlimited", "SLA khusus", "Integrasi payroll", "Onboarding dibantu"],
  },
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getPlanLabel(plan: PlanId) {
  if (plan === "trial") return "Trial";
  return subscriptionPlans[plan].name;
}

export function getRemainingDays(date?: Date | string | null) {
  if (!date) return 0;
  const end = new Date(date).getTime();
  const now = Date.now();
  return Math.max(Math.ceil((end - now) / (1000 * 60 * 60 * 24)), 0);
}

export type SubscriptionSource = {
  plan: PlanId;
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt?: Date | string | null;
  subscriptionEndsAt?: Date | string | null;
  createdAt?: Date | string | null;
};

function addDays(date: Date | string, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getSubscriptionEndDate(subscription: SubscriptionSource) {
  if (subscription.subscriptionEndsAt) {
    return new Date(subscription.subscriptionEndsAt);
  }

  if (subscription.plan === "trial") {
    if (subscription.trialEndsAt) return new Date(subscription.trialEndsAt);
    if (subscription.createdAt) return addDays(subscription.createdAt, 14);
    return null;
  }

  if (subscription.subscriptionStatus === "active" && subscription.createdAt) {
    return addDays(subscription.createdAt, subscriptionPlans[subscription.plan].durationDays);
  }

  return subscription.trialEndsAt ? new Date(subscription.trialEndsAt) : null;
}

export function getSubscriptionSummary(subscription: SubscriptionSource) {
  const endDate = getSubscriptionEndDate(subscription);
  return {
    planLabel: getPlanLabel(subscription.plan),
    endDate,
    remainingDays: getRemainingDays(endDate),
  };
}
