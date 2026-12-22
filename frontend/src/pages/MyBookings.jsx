import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../api";
import { pretty, toISODate } from "../dates";
import StatusBadge from "../components/StatusBadge";

function Row({ b, today, onCancel }) {
  return (
    <li className="card flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="font-semibold">{b.facility?.name}</div>
        <div className="text-sm text-slate-500">
          {pretty(b.date)} · {b.slot} · {b.facility?.location}
        </div>
        {b.status === "rejected" && b.reason && <div className="mt-1 text-sm text-rose-700">Reason: {b.reason}</div>}
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={b.status} />
        {b.active && b.date >= today && (
          <button className="btn-ghost !py-1.5" onClick={() => onCancel(b._id)}>Cancel</button>
        )}
      </div>
    </li>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    api
      .get("/bookings/mine")
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking? The slot will be released to others.")) return;
    try {
      await api.post(`/bookings/${id}/cancel`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const today = toISODate(new Date());
  const upcoming = bookings?.filter((b) => b.date >= today) ?? [];
  const past = bookings?.filter((b) => b.date < today) ?? [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My bookings</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {bookings === null && !error && <p className="text-sm text-slate-500">Loading...</p>}
      {bookings?.length === 0 && (
        <div className="card text-sm">
          No bookings yet. <Link to="/book" className="font-medium text-indigo-600 hover:underline">Book a facility</Link>
        </div>
      )}
      {upcoming.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Upcoming</h2>
          <ul className="space-y-2">{upcoming.map((b) => <Row key={b._id} b={b} today={today} onCancel={cancel} />)}</ul>
        </section>
      )}
      {past.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Past</h2>
          <ul className="space-y-2 opacity-70">{past.map((b) => <Row key={b._id} b={b} today={today} onCancel={cancel} />)}</ul>
        </section>
      )}
    </div>
  );
}
