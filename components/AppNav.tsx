"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CreditCard, LayoutDashboard, Users } from "lucide-react";
import { LogoutButton } from "@/components/LogoutButton";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employees", label: "Karyawan", icon: Users },
  { href: "/reports", label: "Laporan", icon: BarChart3 },
  { href: "/billing", label: "Billing", icon: CreditCard },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Navigasi utama">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link className={active ? "active" : ""} href={item.href} key={item.href}>
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <LogoutButton />
    </nav>
  );
}
