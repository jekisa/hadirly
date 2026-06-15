"use client";

import { FormEvent, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

export function EmployeeForm() {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role: form.get("role"),
        department: form.get("department"),
      }),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.message || "Gagal menambahkan karyawan.");
      return;
    }

    event.currentTarget.reset();
    queryClient.invalidateQueries({ queryKey: ["employees"] });
  }

  return (
    <form className="card form employee-form" onSubmit={submit}>
      <div className="toolbar">
        <div>
          <p className="eyebrow">Team Access</p>
          <h2>Tambah Karyawan</h2>
        </div>
      </div>
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="name">Nama</label>
          <input id="name" name="name" required minLength={2} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="department">Departemen</label>
          <input id="department" name="department" />
        </div>
        <div className="field">
          <label htmlFor="role">Role</label>
          <select id="role" name="role" defaultValue="employee">
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="password">Password Sementara</label>
          <input id="password" name="password" type="password" required minLength={8} />
        </div>
      </div>
      {error ? <div className="error">{error}</div> : null}
      <button className="button" disabled={loading}>
        <Plus size={18} />
        {loading ? "Menyimpan..." : "Simpan Karyawan"}
      </button>
    </form>
  );
}
