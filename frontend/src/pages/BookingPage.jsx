import { useState, useEffect } from "react";
import axios from "axios";

const BookingPage = () => {
  const [facilities, setFacilities] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    const fetchFacilities = async () => {
      const response = await axios.get("http://localhost:5000/api/facilities");
      setFacilities(response.data);
    };
    fetchFacilities();
  }, []);

  const handleBooking = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/bookings/book",
        { studentEmail: "student1@example.com", facility: selectedFacility, date, time },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(response.data.message);
    } catch (error) {
      alert(error.response.data.message);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Book a Facility</h1>
      <select onChange={(e) => setSelectedFacility(e.target.value)} className="border p-2 my-2">
        <option>Select Facility</option>
        {facilities.map((facility) => (
          <option key={facility._id} value={facility.name}>{facility.name}</option>
        ))}
      </select>
      <input type="date" onChange={(e) => setDate(e.target.value)} className="border p-2 my-2" />
      <input type="time" onChange={(e) => setTime(e.target.value)} className="border p-2 my-2" />
      <button onClick={handleBooking} className="bg-blue-500 text-white px-4 py-2">Book</button>
    </div>
  );
};

export default BookingPage;
