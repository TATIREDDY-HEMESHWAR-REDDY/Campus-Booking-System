import { useState, useEffect } from "react";
import axios from "axios";

const StaffDashboard = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/bookings/staff");
      setBookings(response.data);
    } catch (error) {
      console.error("Error fetching staff bookings:", error);
    }
  };

  const handleAction = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `http://localhost:5000/api/bookings/update/${id}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        alert(`Booking ${status}`);

        // Update the state to reflect the change instead of refetching from API
        setBookings((prevBookings) =>
          prevBookings.map((booking) =>
            booking._id === id ? { ...booking, status } : booking
          )
        );
      }
    } catch (error) {
      alert("Error updating booking");
      console.error(error);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Staff Dashboard</h1>
      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        bookings.map((booking) => (
          <div key={booking._id} className="border p-4 my-2">
            <p>Facility: {booking.facility}</p>
            <p>
              Date: {booking.slot.date}, Time: {booking.slot.time}
            </p>
            <p>Status: {booking.status}</p>
            <button
              onClick={() => handleAction(booking._id, "accepted")}
              className="bg-green-500 text-white px-4 py-2 m-2"
              disabled={booking.status !== "pending"}
            >
              Accept
            </button>
            <button
              onClick={() => handleAction(booking._id, "rejected")}
              className="bg-red-500 text-white px-4 py-2"
              disabled={booking.status !== "pending"}
            >
              Reject
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default StaffDashboard;
