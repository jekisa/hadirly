import Link from "next/link";
import {
  BarChart3,
  CalendarCheck,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { HadirlyLogo } from "@/components/HadirlyLogo";
import { LandingFloatActions } from "@/components/LandingFloatActions";
import { getSession } from "@/lib/auth";

const packages = [
  {
    name: "Trial",
    plan: "trial",
    price: "Gratis",
    period: "14 hari",
    description: "Coba semua fitur inti tanpa kartu kredit.",
    features: ["20 karyawan", "Check-in/out online", "Laporan dasar", "Support email"],
    highlighted: false,
  },
  {
    name: "Starter",
    plan: "starter",
    price: "Rp149rb",
    period: "/bulan",
    description: "Untuk bisnis kecil yang mulai menata absensi digital.",
    features: ["50 karyawan", "Multi role", "Export laporan", "Riwayat absensi"],
    highlighted: false,
  },
  {
    name: "Growth",
    plan: "growth",
    price: "Rp349rb",
    period: "/bulan",
    description: "Paket paling pas untuk tim berkembang dan multi departemen.",
    features: ["250 karyawan", "Dashboard real-time", "Filter dan pagination", "Prioritas support"],
    highlighted: true,
  },
  {
    name: "Enterprise",
    plan: "enterprise",
    price: "Custom",
    period: "",
    description: "Untuk perusahaan dengan kebutuhan kontrol dan integrasi khusus.",
    features: ["Karyawan unlimited", "SLA khusus", "Integrasi payroll", "Onboarding dibantu"],
    highlighted: false,
  },
];

const features = [
  {
    icon: CalendarCheck,
    title: "Absensi Online",
    text: "Karyawan dapat check-in dan check-out harian dari perangkat apa pun.",
  },
  {
    icon: Users,
    title: "Multi Tenant SaaS",
    text: "Setiap perusahaan memiliki workspace dan data yang terisolasi.",
  },
  {
    icon: BarChart3,
    title: "Laporan Realtime",
    text: "Pantau kehadiran, keterlambatan, dan riwayat absensi dalam tabel modern.",
  },
  {
    icon: ShieldCheck,
    title: "Role Based Access",
    text: "Owner, admin, dan employee memiliki akses sesuai tanggung jawab.",
  },
  {
    icon: MapPin,
    title: "Siap Lokasi",
    text: "Struktur data sudah mendukung koordinat dan alamat untuk validasi lapangan.",
  },
  {
    icon: Clock3,
    title: "Trial 14 Hari",
    text: "Mulai gratis, validasi workflow tim, lalu upgrade paket saat siap.",
  },
];

export default async function HomePage() {
  const session = await getSession();

  return (
    <main className="landing-page">
      <header className="landing-nav">
        <HadirlyLogo href="/" />
        <nav>
          <a href="#features">Fitur</a>
          <a href="#pricing">Paket</a>
          <a href="#trial">Trial</a>
        </nav>
        <div className="landing-actions">
          {session ? (
            <Link className="button secondary" href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link className="button secondary" href="/login">
                Masuk
              </Link>
              <Link className="button" href="/register?plan=trial">
                Mulai Trial
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <span className="hero-badge">
            <Sparkles size={16} />
            System as a Service untuk absensi modern
          </span>
          <h1>Absensi online profesional untuk perusahaan yang ingin bergerak lebih rapi.</h1>
          <p>
            Kelola kehadiran, karyawan, role akses, dan laporan dalam satu platform SaaS
            multi-perusahaan yang siap dipakai tim HR, operasional, dan owner.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/register?plan=trial">
              Coba Gratis 14 Hari
            </Link>
            <a className="button secondary" href="#pricing">
              Lihat Paket
            </a>
          </div>
          <div className="hero-proof">
            <span>Setup kurang dari 5 menit</span>
            <span>Tanpa kartu kredit</span>
            <span>MongoDB ready</span>
          </div>
        </div>

        <div className="product-shot" aria-label="Preview dashboard Hadirly">
          <div className="product-bar">
            <span />
            <span />
            <span />
          </div>
          <div className="product-grid">
            <div className="mini-stat">
              <small>Total Karyawan</small>
              <strong>248</strong>
            </div>
            <div className="mini-stat">
              <small>Hadir Hari Ini</small>
              <strong>219</strong>
            </div>
            <div className="mini-stat accent">
              <small>Terlambat</small>
              <strong>12</strong>
            </div>
          </div>
          <div className="product-table">
            {["Ayu Lestari", "Bima Pratama", "Citra Dewi", "Dimas Putra"].map((name, index) => (
              <div className="product-row" key={name}>
                <span>{name}</span>
                <span>{index === 2 ? "Terlambat" : "Hadir"}</span>
                <strong>{index === 1 ? "08:21" : "08:0" + (index + 3)}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-metrics">
        <div>
          <strong>99.9%</strong>
          <span>arsitektur siap cloud</span>
        </div>
        <div>
          <strong>4 role</strong>
          <span>owner, admin, employee, tenant</span>
        </div>
        <div>
          <strong>14 hari</strong>
          <span>trial gratis</span>
        </div>
      </section>

      <section className="landing-section" id="features">
        <div className="section-heading">
          <p className="eyebrow">Fitur Utama</p>
          <h2>Semua yang dibutuhkan untuk menjalankan absensi digital.</h2>
        </div>
        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article className="feature-card" key={feature.title}>
                <span>
                  <Icon size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="trial-band" id="trial">
        <div>
          <p className="eyebrow">Trial Version</p>
          <h2>Mulai gratis 14 hari dan undang tim pertama Anda.</h2>
          <p>
            Trial dibuat untuk validasi cepat: buat workspace, tambah karyawan, coba check-in,
            dan lihat laporan tanpa komitmen berlangganan.
          </p>
        </div>
        <Link className="button" href="/register?plan=trial">
          Aktifkan Trial
        </Link>
      </section>

      <section className="landing-section" id="pricing">
        <div className="section-heading">
          <p className="eyebrow">Paket Berlangganan</p>
          <h2>Pilih paket sesuai ukuran perusahaan.</h2>
        </div>
        <div className="pricing-grid">
          {packages.map((item) => (
            <article className={`pricing-card ${item.highlighted ? "featured" : ""}`} key={item.name}>
              {item.highlighted ? <span className="popular">Paling populer</span> : null}
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="price">
                <strong>{item.price}</strong>
                <span>{item.period}</span>
              </div>
              <ul>
                {item.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link className={`button ${item.highlighted ? "" : "secondary"}`} href={`/register?plan=${item.plan}`}>
                {item.plan === "trial" ? "Mulai Trial" : "Pilih Paket"}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-faq">
        <div>
          <h3>Apakah data tiap perusahaan terpisah?</h3>
          <p>Ya. Setiap tenant memakai tenantId, sehingga data karyawan dan absensi tidak bercampur.</p>
        </div>
        <div>
          <h3>Apakah bisa upgrade setelah trial?</h3>
          <p>Bisa. Trial menyimpan status trialing; paket berbayar langsung aktif pada workspace baru.</p>
        </div>
        <div>
          <h3>Apakah sudah siap dikembangkan ke billing?</h3>
          <p>Sudah ada field plan dan subscription status sebagai fondasi integrasi payment gateway.</p>
        </div>
      </section>

      <footer className="landing-footer" id="landing-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <HadirlyLogo href="/" />
            <p>
              Hadirly membantu perusahaan mengelola absensi online, subscription, laporan,
              dan data karyawan dalam satu workspace SaaS yang rapi.
            </p>
            <a
              className="footer-whatsapp"
              href="https://wa.me/6281234567890?text=Halo%20Hadirly%2C%20saya%20ingin%20konsultasi%20tentang%20paket%20berlangganan%20absensi%20online."
              target="_blank"
              rel="noreferrer"
            >
              Konsultasi via WhatsApp
            </a>
          </div>

          <div className="footer-links">
            <div>
              <h3>Produk</h3>
              <a href="#features">Fitur</a>
              <a href="#pricing">Paket</a>
              <a href="#trial">Trial</a>
              <Link href="/login">Login</Link>
            </div>
            <div>
              <h3>Solusi</h3>
              <a href="#features">Absensi online</a>
              <a href="#features">Laporan HR</a>
              <a href="#features">Multi tenant</a>
              <a href="#features">Role access</a>
            </div>
            <div>
              <h3>Kontak</h3>
              <a href="mailto:hello@hadirly.local">hello@hadirly.local</a>
              <a href="tel:+6281234567890">+62 812 3456 7890</a>
              <span>Jakarta, Indonesia</span>
              <span>Senin-Jumat, 09.00-18.00</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Hadirly. All rights reserved.</span>
          <div>
            <a href="#pricing">Berlangganan</a>
            <a href="#trial">Mulai trial</a>
          </div>
        </div>
      </footer>

      <LandingFloatActions />
    </main>
  );
}
