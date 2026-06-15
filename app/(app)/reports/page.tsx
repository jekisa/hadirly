import { PaginatedReportsTable } from "@/components/PaginatedReportsTable";
import { canManagePeople, getFreshSession } from "@/lib/auth";

export default async function ReportsPage() {
  const session = await getFreshSession();
  const allowed = canManagePeople(session!.role);

  return (
    <>
      <div className="topbar hero-strip">
        <div>
          <p className="eyebrow">Reporting</p>
          <h1>Laporan Absensi</h1>
          <p className="muted">Ringkasan check-in dan check-out terbaru.</p>
        </div>
      </div>

      {allowed ? <PaginatedReportsTable /> : <div className="error">Halaman laporan hanya untuk owner dan admin.</div>}
    </>
  );
}
