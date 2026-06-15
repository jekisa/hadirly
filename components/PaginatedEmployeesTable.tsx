"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  PaginationState,
  useReactTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { Search, ShieldCheck, UserRound } from "lucide-react";
import { useMemo, useState } from "react";

export type EmployeeRow = {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  isActive: boolean;
};

type EmployeesResponse = {
  employees: EmployeeRow[];
  total: number;
  pageCount: number;
};

async function fetchEmployees(pageIndex: number, pageSize: number, q: string) {
  const params = new URLSearchParams({
    page: String(pageIndex + 1),
    pageSize: String(pageSize),
    q,
  });
  const response = await fetch(`/api/employees?${params.toString()}`);
  if (!response.ok) throw new Error("Gagal memuat data karyawan.");
  return (await response.json()) as EmployeesResponse;
}

export function PaginatedEmployeesTable() {
  const [q, setQ] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  });

  const query = useQuery({
    queryKey: ["employees", pagination.pageIndex, pagination.pageSize, q],
    queryFn: () => fetchEmployees(pagination.pageIndex, pagination.pageSize, q),
    placeholderData: (previous) => previous,
  });

  const columns = useMemo<ColumnDef<EmployeeRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nama",
        cell: ({ row }) => (
          <div className="identity-cell">
            <span className="avatar">
              <UserRound size={16} />
            </span>
            <div>
              <strong>{row.original.name}</strong>
              <small>{row.original.email}</small>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "department",
        header: "Departemen",
        cell: ({ getValue }) => getValue<string>() || "-",
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ getValue }) => (
          <span className="badge soft">
            <ShieldCheck size={13} />
            {getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ getValue }) => (
          <span className={`badge ${getValue<boolean>() ? "success" : "danger"}`}>
            {getValue<boolean>() ? "Aktif" : "Nonaktif"}
          </span>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: query.data?.employees ?? [],
    columns,
    pageCount: query.data?.pageCount ?? -1,
    state: { pagination },
    manualPagination: true,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="card data-card">
      <div className="toolbar data-toolbar">
        <div>
          <h2>Daftar Karyawan</h2>
          <p className="muted">{query.data?.total ?? 0} user terdaftar</p>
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
                <td colSpan={columns.length}>Memuat data...</td>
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
                <td colSpan={columns.length}>Tidak ada karyawan yang cocok.</td>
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
  );
}
