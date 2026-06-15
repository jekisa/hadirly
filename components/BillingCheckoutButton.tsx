"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";
import type { PlanId } from "@/lib/plans";

export function BillingCheckoutButton({ plan }: { plan: Exclude<PlanId, "trial"> }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkout() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.message || "Gagal membuat invoice.");
      return;
    }

    router.push(data.checkoutUrl);
  }

  return (
    <div className="checkout-action">
      <button className="button" onClick={checkout} disabled={loading}>
        <CreditCard size={18} />
        {loading ? "Membuat invoice..." : "Bayar Paket"}
      </button>
      {error ? <small className="danger-text">{error}</small> : null}
    </div>
  );
}
