import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { HadirlyLogo } from "@/components/HadirlyLogo";
import { getSession } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <HadirlyLogo href="/" />
        <div>
          <p className="eyebrow" style={{ color: "#ffe4a3" }}>
            Mulai workspace baru
          </p>
          <h1>Buat sistem absensi untuk perusahaan Anda.</h1>
          <p style={{ maxWidth: 620, fontSize: 18 }}>
            Registrasi akan membuat tenant perusahaan dan akun owner pertama secara otomatis.
          </p>
        </div>
      </section>
      <section className="auth-panel">
        <div>
          <h2>Daftar Perusahaan</h2>
          <p className="muted">Workspace terisolasi untuk data karyawan dan absensi.</p>
          <AuthForm mode="register" />
          <p className="muted" style={{ marginTop: 18 }}>
            Sudah punya akun? <Link href="/login">Masuk</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
