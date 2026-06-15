import { redirect } from "next/navigation";
import { AppNav } from "@/components/AppNav";
import { HadirlyLogo } from "@/components/HadirlyLogo";
import { QueryProvider } from "@/components/QueryProvider";
import { getFreshSession } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getFreshSession();
  if (!session) redirect("/login");

  return (
    <QueryProvider>
      <div className="shell">
        <aside className="sidebar">
          <HadirlyLogo href="/dashboard" />
          <div className="tenant-card">
            <span>{session.tenantName}</span>
            <strong>{session.name}</strong>
            <small>{session.role}</small>
          </div>
          <AppNav />
        </aside>
        <main className="main">{children}</main>
      </div>
    </QueryProvider>
  );
}
