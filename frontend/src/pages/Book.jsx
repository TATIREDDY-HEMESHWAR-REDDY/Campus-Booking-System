import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../api";
import { nextDays, pretty } from "../dates";

const STATE_STYLE = {
  free: "border-indigo-200 bg-white text-indigo-700 hover:border-indigo-500 hover:bg-indigo-50",
  taken: "border-slate-200 bg-slate-100 text-slate-400 line-through cursor-not-allowed",
  yours: "border-emerald-300 bg-emerald-50 text-emerald-700 cursor-default",
  unavailable: "border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed",
};

export default function Book() {
  const days = nextDays(7);
  const [facilities, setFacilities] = useState([]);
  const [facilityId, setFacilityId] = useState("");
  const [date, setDate] = useState(days[0]);
  const [slots, setSlots] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/facilities")
      .then((res) => {
        setFacilities(res.data);
        if (res.data[0]) setFacilityId(res.data[0]._id);
      })
      .catch((err) => setMessage({ type: "error", text: errorMessage(err) }));
  }, []);

  const loadSlots = useCallback(async () => {
    if (!facilityId) return;
    setSlots(null);
    try {
      const res = await api.get(`/facilities/${facilityId}/availability`, { params: { date } });
      setSlots(res.data.slots);
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    }
  }, [facilityId, date]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const book = async (slot) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.post("/bookings", { facilityId, date, slot });
      setMessage({ type: "ok", text: `Requested ${res.data.facility.name}, ${pretty(date)} ${slot}. Staff will approve it soon.` });
    } catch (err) {
      const suggestions = err.response?.data?.suggestions;
      setMessage({ type: "error", text: errorMessage(err) + (suggestions?.length ? `. Still free: ${suggestions.join(", ")}` : "") });
    } finally {
      setBusy(false);
      loadSlots();
    }
  };

  const facility = facilities.find((f) => f._id === facilityId);
  const free = slots?.filter((s) => s.state === "free").length ?? 0;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Book a facility</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {facilities.map((f) => (
          <button
            key={f._id}
            onClick={() => setFacilityId(f._id)}
            className={`card text-left transition ${f._id === facilityId ? "border-indigo-500 ring-2 ring-indigo-200" : "hover:border-slate-300"}`}
          >
            <div className="font-semibold">{f.name}</div>
            <div className="text-sm text-slate-500">{f.location}</div>
            {f.gender !== "all" && <div className="mt-2 badge bg-slate-100 text-slate-600">{f.gender === "male" ? "Boys hostel" : "Girls hostel"}</div>}
          </button>
        ))}
      </div>

      {facility && (
        <section className="card space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Date">
            {days.map((d, i) => (
              <button
                key={d}
                role="tab"
                aria-selected={d === date}
                onClick={() => setDate(d)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-sm ${d === date ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}
              >
                {i === 0 ? "Today" : i === 1 ? "Tomorrow" : pretty(d)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">{facility.name} · {pretty(date, { weekday: "long", day: "numeric", month: "long" })}</h2>
            {slots && <span className="text-sm text-slate-500">{free} slot{free === 1 ? "" : "s"} free</span>}
          </div>

          {!slots ? (
            <p className="text-sm text-slate-500">Loading slots...</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {slots.map((s) => (
                <button
                  key={s.slot}
                  disabled={busy || s.state !== "free"}
                  onClick={() => book(s.slot)}
                  title={s.state === "yours" ? "You booked this" : s.note || s.state}
                  className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${STATE_STYLE[s.state]}`}
                >
                  {s.slot}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-500">
            Green = yours · crossed out = taken · faded = already started. Requests need staff approval. <Link to="/my" className="text-indigo-600 hover:underline">See my bookings</Link>
          </p>
        </section>
      )}

      {message && (
        <p role="status" className={`rounded-lg p-3 text-sm ${message.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
