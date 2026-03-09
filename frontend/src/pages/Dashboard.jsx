import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
  const { user, handleLogout } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      if (user?.role === "student") {
        try {
          const response = await fetch(`http://localhost:5000/api/bookings/student/${user.email}`);
          if (!response.ok) throw new Error("Failed to fetch bookings");
          const data = await response.json();
          setBookings(data);
        } catch (error) {
          console.error("Error fetching bookings:", error);
        }
      }
    };

    if (user) fetchBookings();
  }, [user]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {user ? (
        <>
          <p>Welcome, {user.email} ({user.role})!</p>

          {/* Logout Button */}
          <button 
            onClick={() => { handleLogout(); navigate("/"); }} 
            className="bg-red-500 text-white px-4 py-2 mt-4"
          >
            Logout
          </button>

          {/* Student View */}
          {user.role === "student" && (
            <>
              <button 
                onClick={() => navigate("/facilities")} 
                className="bg-blue-500 text-white px-4 py-2 mt-4"
              >
                Book a Facility
              </button>

              <h2 className="text-2xl mt-6">Your Bookings</h2>
              <ul className="mt-4">
                {bookings.length > 0 ? (
                  bookings.map((booking) => (
                    <li key={booking._id} className="border p-2 mt-2">
                      {booking.facility} - {booking.slot.date} at {booking.slot.time} ({booking.status})
                    </li>
                  ))
                ) : (
                  <p>No bookings yet.</p>
                )}
              </ul>
            </>
          )}

          {/* Staff View */}
          {user.role === "staff" && (
            <button 
              onClick={() => navigate("/staff-dashboard")} 
              className="bg-green-500 text-white px-4 py-2 mt-4"
            >
              Staff Dashboard
            </button>
          )}
        </>
      ) : (
        <p>Please log in to continue.</p>
      )}
    </div>
  );
};

export default Dashboard;
