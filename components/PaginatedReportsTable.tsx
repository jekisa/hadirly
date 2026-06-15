"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  PaginationState,
  useReactTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDate, formatTime } from "@/lib/date";

type ReportRow = {
  id: string;
  employeeName: string;
  email: string;
  department: string;
  checkInAt: string;
  checkOutAt?: string;
  status: "present" | "late" | "sick" | "leave";
  note: string;
};

type ReportsResponse = {
  records: ReportRow[];
  total: number;
  pageCount: number;
  employeeCount: number;
  presentToday: number;
};

async function fetchReports(pageIndex: number, pageSize: number, q: string) {
  const params = new URLSearchParams({
    page: String(pageIndex + 1),
    pageSize: String(pageSize),
    q,
  });
  const response = await fetch(`/api/reports?${params.toString()}`);
  if (!response.ok) throw new Error("Gagal memuat laporan absensi.");
  return (await response.json()) as ReportsResponse;
}

export function PaginatedReportsTable() {
  const [q, setQ] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  });

  const query = useQuery({
    queryKey: ["reports", pagination.pageIndex, pagination.pageSize, q],
    queryFn: () => fetchReports(pagination.pageIndex, pagination.pageSize, q),
    placeholderData: (previous) => previous,
  });

  const columns = useMemo<ColumnDef<ReportRow>[]>(
    () => [
      {
        accessorKey: "checkInAt",
        header: "Tanggal",
        cell: ({ getValue }) => (
          <span className="icon-text">
            <CalendarDays size={15} />
            {formatDate(getValue<string>())}
          </span>
        ),
      },
      {
        accessorKey: "employeeName",
        header: "Karyawan",
        cell: ({ row }) => (
          <div className="identity-cell">
            <span className="avatar compact">{row.original.employeeName.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{row.original.employeeName}</strong>
              <small>{row.original.department || row.original.email}</small>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "checkInAt",
        header: "Check-in",
        cell: ({ getValue }) => formatTime(getValue<string>()),
      },
      {
        accessorKey: "checkOutAt",
        header: "Check-out",
        cell: ({ getValue }) => formatTime(getValue<string | undefined>()),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => (
          <span className={`badge ${getValue<string>() === "late" ? "danger" : "success"}`}>
            {getValue<string>() === "late" ? "Terlambat" : "Hadir"}
          </span>
        ),
      },
      {
        accessorKey: "note",
        header: "Catatan",
        cell: ({ getValue }) => getValue<string>() || "-",
      },
    ],
    []
  );

  const table = useReactTable({
    data: query.data?.records ?? [],
    columns,
    pageCount: query.data?.pageCount ?? -1,
    state: { pagination },
    manualPagination: true,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="grid">
      <section className="grid grid-2">
        <div className="card stat elevated">
          <span className="muted">Karyawan Aktif</span>
          <strong>{query.data?.employeeCount ?? 0}</strong>
        </div>
        <div className="card stat elevated">
          <span className="muted">Hadir Hari Ini</span>
          <strong>{query.data?.presentToday ?? 0}</strong>
        </div>
      </section>

      <section className="card data-card">
        <div className="toolbar data-toolbar">
          <div>
            <h2>Riwayat Absensi</h2>
            <p className="muted">{query.data?.total ?? 0} record ditemukan</p>
          </div>
          <label className="search-box">
            <Search size={17} />
            <input
              value={q}
              onChange={(event) => {
                setPagination((current) => ({ ...current, pageIndex: 0 }));
                setQ(event.target.value);
              }}
              placeholder="Cari nama, email, departemen"
            />
          </label>
        </div>

        {query.isError ? <div className="error">{query.error.message}</div> : null}

        <div className="table-wrap">
          <table>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {query.isLoading ? (
                <tr>
                  <td colSpan={columns.length}>Memuat laporan...</td>
                </tr>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length}>Belum ada data absensi.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="button secondary" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Sebelumnya
          </button>
          <span>
            Halaman {pagination.pageIndex + 1} dari {Math.max(query.data?.pageCount ?? 1, 1)}
          </span>
          <button className="button secondary" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Berikutnya
          </button>
        </div>
      </section>
    </div>
  );
}
