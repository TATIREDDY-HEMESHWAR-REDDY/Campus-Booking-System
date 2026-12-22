import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { pretty } from "../dates";
import StatusBadge from "../components/StatusBadge";

const TABS = [
  { key: "pending", label: "Waiting" },
  { key: "approved", label: "Approved" },
  { key: "", label: "All" },
];

function Request({ b, onChange }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const act = async (action, body) => {
    setBusy(true);
    setError("");
    try {
      await api.post(`/bookings/${b._id}/${action}`, body);
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-semibold">{b.student?.name} <span className="font-normal text-slate-500">· {b.student?.email}</span></div>
          <div className="text-sm text-slate-500">{b.facility?.name} · {pretty(b.date)} · {b.slot}</div>
        </div>
        <StatusBadge status={b.status} />
      </div>
      {b.reason && <p className="text-sm text-rose-700">Reason: {b.reason}</p>}
      {b.status === "pending" && !rejecting && (
        <div className="flex gap-2">
          <button className="btn-primary" disabled={busy} onClick={() => act("approve")}>Approve</button>
          <button className="btn-danger" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
        </div>
      )}
      {rejecting && (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); act("reject", { reason }); }}>
          <textarea className="input" rows={2} required maxLength={300} placeholder="Reason (the student will see this)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="flex gap-2">
            <button className="btn-danger" disabled={busy}>Confirm reject</button>
            <button type="button" className="btn-ghost" onClick={() => setRejecting(false)}>Cancel</button>
          </div>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </li>
  );
}

export default function Manage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("pending");
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/bookings/manage", { params: tab ? { status: tab } : {} });
      setBookings(res.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Booking requests</h1>
        <p className="text-sm text-slate-500">
          {user.role === "admin" ? "All facilities" : `Requests for ${user.facility?.name ?? "your facility"}`}
        </p>
      </div>
      <div className="flex gap-1 border-b border-slate-200" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === t.key ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {bookings === null && !error && <p className="text-sm text-slate-500">Loading...</p>}
      {bookings?.length === 0 && <div className="card text-sm text-slate-500">Nothing here right now.</div>}
      <ul className="space-y-3">
        {bookings?.map((b) => <Request key={b._id} b={b} onChange={load} />)}
      </ul>
    </div>
  );
}
