import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth, homeFor } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Book from "./pages/Book";
import MyBookings from "./pages/MyBookings";
import Manage from "./pages/Manage";

function Guard({ roles }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="p-8 text-center text-slate-500">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) => `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span className="font-bold text-indigo-700">Campus Booking</span>
          <nav className="flex flex-wrap items-center gap-1">
            {user.role === "student" ? (
              <>
                <NavLink to="/book" className={link}>Book</NavLink>
                <NavLink to="/my" className={link}>My bookings</NavLink>
              </>
            ) : (
              <NavLink to="/manage" className={link}>Requests</NavLink>
            )}
            <span className="hidden px-2 text-sm text-slate-500 sm:inline">{user.name}</span>
            <button className="btn-ghost !py-1.5" onClick={() => { logout(); navigate("/login"); }}>Log out</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

function Home() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  return <Navigate to={user ? homeFor(user) : "/login"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Guard />}>
          <Route element={<Layout />}>
            <Route element={<Guard roles={["student"]} />}>
              <Route path="/book" element={<Book />} />
              <Route path="/my" element={<MyBookings />} />
            </Route>
            <Route element={<Guard roles={["staff", "admin"]} />}>
              <Route path="/manage" element={<Manage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
