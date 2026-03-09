import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Facilities from "./pages/Facilities";
import BookFacility from "./pages/BookFacility";
import StaffDashboard from "./pages/StaffDashboard";  // Import Staff Dashboard

const App = () => {
  const { token, user } = useContext(AuthContext);

  return (
    <Router>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/facilities" element={token && user?.role === "student" ? <Facilities /> : <Navigate to="/" />} />
        <Route path="/book/:name" element={token && user?.role === "student" ? <BookFacility /> : <Navigate to="/" />} />
        <Route path="/staff-dashboard" element={token && user?.role === "staff" ? <StaffDashboard /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
