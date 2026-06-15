import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { HadirlyLogo } from "@/components/HadirlyLogo";
import { getSession } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <HadirlyLogo href="/" />
        <div>
          <p className="eyebrow" style={{ color: "#ffe4a3" }}>
            Platform multi-perusahaan
          </p>
          <h1>Absensi online untuk tim yang bergerak cepat.</h1>
          <p style={{ maxWidth: 620, fontSize: 18 }}>
            Kelola check-in, check-out, data karyawan, dan laporan harian dalam workspace
            terpisah untuk setiap perusahaan.
          </p>
        </div>
      </section>
      <section className="auth-panel">
        <div>
          <h2>Masuk</h2>
          <p className="muted">Gunakan akun perusahaan Anda.</p>
          <AuthForm mode="login" />
          <p className="muted" style={{ marginTop: 18 }}>
            Belum punya workspace? <Link href="/register">Daftar perusahaan</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
