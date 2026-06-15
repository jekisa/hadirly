import { AttendancePanel } from "@/components/AttendancePanel";
import { getFreshSession } from "@/lib/auth";
import { formatTime, getDateKey } from "@/lib/date";
import { connectMongo } from "@/lib/mongodb";
import { Attendance, Tenant, User } from "@/lib/models";
import { getSubscriptionSummary } from "@/lib/plans";

type DashboardAttendance = {
  _id: { toString(): string };
  checkInAt: Date;
  checkOutAt?: Date;
  status: "present" | "late" | "sick" | "leave";
};

type DashboardTenant = {
  plan: "trial" | "starter" | "growth" | "enterprise";
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt?: Date;
  subscriptionEndsAt?: Date;
  createdAt?: Date;
};

export default async function DashboardPage() {
  const session = await getFreshSession();
  await connectMongo();

  const dateKey = getDateKey();
  const [attendance, employeeCount, presentToday, tenant] = await Promise.all([
    Attendance.findOne({
      tenantId: session!.tenantId,
      userId: session!.id,
      dateKey,
    }).lean<DashboardAttendance | null>(),
    User.countDocuments({ tenantId: session!.tenantId, isActive: true }),
    Attendance.countDocuments({ tenantId: session!.tenantId, dateKey }),
    Tenant.findById(session!.tenantId).lean<DashboardTenant | null>(),
  ]);

  const subscription = tenant ? getSubscriptionSummary(tenant) : null;
  const canSeeSubscription = session!.role === "owner" || session!.role === "admin";

  return (
    <>
      <div className="topbar hero-strip">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Halo, {session!.name}</h1>
          <p className="muted">Pantau kehadiran dan lakukan absensi harian.</p>
        </div>
      </div>

      {canSeeSubscription && tenant ? (
        <section className="subscription-banner">
          <div>
            <p className="eyebrow">Langganan</p>
            <h2>Paket {subscription?.planLabel}</h2>
            <p className="muted">Status {tenant.subscriptionStatus}</p>
          </div>
          <div className="subscription-days">
            <span>Sisa hari</span>
            <strong>{subscription?.remainingDays ?? 0}</strong>
          </div>
        </section>
      ) : null}

      <section className="grid grid-3 stats-row">
        <div className="card stat elevated">
          <span className="muted">Total Karyawan</span>
          <strong>{employeeCount}</strong>
        </div>
        <div className="card stat elevated">
          <span className="muted">Hadir Hari Ini</span>
          <strong>{presentToday}</strong>
        </div>
        <div className="card stat elevated">
          <span className="muted">Check-in Anda</span>
          <strong>{formatTime(attendance?.checkInAt)}</strong>
        </div>
      </section>

      <AttendancePanel
        attendance={
          attendance
            ? {
                _id: attendance._id.toString(),
                checkInAt: attendance.checkInAt.toISOString(),
                checkOutAt: attendance.checkOutAt?.toISOString(),
                status: attendance.status,
              }
            : null
        }
      />
    </>
  );
}
