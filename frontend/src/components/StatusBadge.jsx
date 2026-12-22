const STYLE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
  cancelled: "bg-slate-200 text-slate-600",
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${STYLE[status] || ""}`}>{status}</span>;
}
