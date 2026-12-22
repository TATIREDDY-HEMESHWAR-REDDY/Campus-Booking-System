import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth, homeFor } from "../context/AuthContext";
import { errorMessage } from "../api";

export default function Register() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", gender: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  if (user) return <Navigate to={homeFor(user)} replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      navigate(homeFor(await register(form)));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Create student account</h1>
          <p className="text-sm text-slate-500">Staff accounts are set up by the admin.</p>
        </div>
        <label className="field">
          Full name
          <input className="input" autoComplete="name" required value={form.name} onChange={set("name")} />
        </label>
        <label className="field">
          College email
          <input className="input" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        </label>
        <label className="field">
          Password
          <input className="input" type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={set("password")} />
        </label>
        <label className="field">
          Hostel block
          <select className="input" required value={form.gender} onChange={set("gender")}>
            <option value="">Select</option>
            <option value="male">Boys hostel</option>
            <option value="female">Girls hostel</option>
          </select>
          <span className="mt-1 block text-xs font-normal text-slate-500">Used to show your hostel&apos;s gym. Shared facilities are open to everyone.</span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
        <p className="text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-medium text-indigo-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
