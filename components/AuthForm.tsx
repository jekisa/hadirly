"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Mode = "login" | "register";
const plans = ["trial", "starter", "growth", "enterprise"] as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedPlan = plans.includes(searchParams.get("plan") as (typeof plans)[number])
    ? searchParams.get("plan")
    : "trial";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            companyName: form.get("companyName"),
            name: form.get("name"),
            email: form.get("email"),
            password: form.get("password"),
            plan: form.get("plan"),
          }
        : {
            email: form.get("email"),
            password: form.get("password"),
          };

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.message || "Terjadi kesalahan.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      {mode === "register" ? (
        <>
          <div className="field">
            <label htmlFor="companyName">Nama Perusahaan</label>
            <input id="companyName" name="companyName" required minLength={2} />
          </div>
          <div className="field">
            <label htmlFor="name">Nama Owner</label>
            <input id="name" name="name" required minLength={2} />
          </div>
          <div className="field">
            <label htmlFor="plan">Paket Berlangganan</label>
            <select id="plan" name="plan" defaultValue={selectedPlan || "trial"}>
              <option value="trial">Trial 14 Hari</option>
              <option value="starter">Starter</option>
              <option value="growth">Growth</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
        </>
      ) : null}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={8} />
      </div>
      {error ? <div className="error">{error}</div> : null}
      <button className="button" disabled={loading}>
        {loading ? "Memproses..." : mode === "register" ? "Buat Workspace" : "Masuk"}
      </button>
    </form>
  );
}
