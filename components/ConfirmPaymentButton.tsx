"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

export function ConfirmPaymentButton({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setLoading(true);
    setError("");

    const response = await fetch(`/api/billing/payments/${paymentId}/confirm`, {
      method: "POST",
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.message || "Pembayaran gagal dikonfirmasi.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="checkout-action">
      <button className="button" onClick={confirm} disabled={loading}>
        <CheckCircle2 size={18} />
        {loading ? "Memproses..." : "Simulasikan Pembayaran Berhasil"}
      </button>
      {error ? <small className="danger-text">{error}</small> : null}
    </div>
  );
}
