import { EmployeeForm } from "@/components/EmployeeForm";
import { PaginatedEmployeesTable } from "@/components/PaginatedEmployeesTable";
import { canManagePeople, getFreshSession } from "@/lib/auth";

export default async function EmployeesPage() {
  const session = await getFreshSession();

  return (
    <>
      <div className="topbar hero-strip">
        <div>
          <p className="eyebrow">People</p>
          <h1>Karyawan</h1>
          <p className="muted">Data user terpisah per tenant perusahaan.</p>
        </div>
      </div>

      {canManagePeople(session!.role) ? <EmployeeForm /> : null}
      <PaginatedEmployeesTable />
    </>
  );
}
