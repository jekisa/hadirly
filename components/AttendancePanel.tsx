"use client";

import { useRouter } from "next/navigation";
import { LogIn, LogOut, TimerReset } from "lucide-react";
import { useState } from "react";

type Attendance = {
  _id: string;
  checkInAt: string;
  checkOutAt?: string;
  status: "present" | "late" | "sick" | "leave";
};

export function AttendancePanel({ attendance }: { attendance: Attendance | null }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(type: "check-in" | "check-out") {
    setLoading(true);
    setMessage("");

    const response = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, note }),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setMessage(data.message || "Gagal menyimpan absensi.");
      return;
    }

    setNote("");
    router.refresh();
  }

  const checkedIn = Boolean(attendance);
  const checkedOut = Boolean(attendance?.checkOutAt);

  return (
    <div className="card attendance-card">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Absensi Hari Ini</p>
          <h2>{checkedIn ? "Anda sudah check-in" : "Siap mulai kerja?"}</h2>
        </div>
        {attendance ? (
          <span className={`badge ${attendance.status === "late" ? "danger" : "success"}`}>
            {attendance.status === "late" ? "Terlambat" : "Hadir"}
          </span>
        ) : null}
      </div>
      <div className="form">
        <div className="field">
          <label htmlFor="note">Catatan</label>
          <textarea
            id="note"
            name="note"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Opsional"
          />
        </div>
        {message ? <div className="error">{message}</div> : null}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            className="button"
            disabled={loading || checkedIn}
            onClick={() => submit("check-in")}
          >
            <LogIn size={18} />
            Check-in
          </button>
          <button
            className="button secondary"
            disabled={loading || !checkedIn || checkedOut}
            onClick={() => submit("check-out")}
          >
            <LogOut size={18} />
            Check-out
          </button>
          {checkedIn && !checkedOut ? (
            <span className="live-pill">
              <TimerReset size={15} />
              Shift berjalan
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
