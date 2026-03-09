import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const BookFacility = () => {
  const { user } = useContext(AuthContext);
  const { name } = useParams();
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/facilities/${name}`);
        const data = await response.json();

        console.log("API Response for Slots:", data);

        if (!data || !data.availableSlots || data.availableSlots.length === 0) {
          setError("No available slots for this facility.");
          setLoading(false);
          return;
        }

        const today = new Date().toISOString().split("T")[0];
        const formattedSlots = data.availableSlots.map(time => ({ date: today, time }));

        setSlots(formattedSlots);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching slots:", error);
        setError("Failed to load slots. Please try again.");
        setLoading(false);
      }
    };

    fetchSlots();
  }, [name]);

  const handleBook = async () => {
    if (!selectedTime) {
      alert("Please select a time.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/bookings/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentEmail: user.email,
          facility: name,
          gender: user.gender, // Include gender in request
          slot: { date: slots[0]?.date, time: selectedTime },
        }),
      });

      const data = await response.json();
      alert(data.message);
      if (data.message === "Booking requested") navigate("/dashboard");
    } catch (error) {
      console.error("Booking failed:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold">Book {name}</h1>

      {loading ? (
        <p>Loading slots...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          <label className="mt-4">Select Time:</label>
          <select value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} className="border p-2">
            <option value="">Select Time</option>
            {slots.map((slot, index) => (
              <option key={index} value={slot.time}>
                {slot.time}
              </option>
            ))}
          </select>

          <button onClick={handleBook} className="bg-green-500 text-white px-4 py-2 mt-4">
            Confirm Booking
          </button>
        </>
      )}
    </div>
  );
};

export default BookFacility;
