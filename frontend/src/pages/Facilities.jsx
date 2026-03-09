import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext"; // Import Auth Context

const Facilities = () => {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useContext(AuthContext); // Get logged-in user details
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Fetching facilities...");
    const fetchFacilities = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/facilities");
        const data = await response.json();
        console.log("API Response:", data);
  
        console.log("User in Context:", user); // Debugging line
  
        if (!data || data.length === 0) {
          setError("No facilities available.");
          setLoading(false);
          return;
        }
  
        if (user && user.gender) {
          const filteredFacilities = data.filter((facility) => facility.gender === user.gender);
          setFacilities(filteredFacilities);
        } else {
          setError("User gender not found.");
        }
  
        setLoading(false);
      } catch (error) {
        console.error("Error fetching facilities:", error);
        setError("Failed to load facilities.");
        setLoading(false);
      }
    };
  
    fetchFacilities();
  }, [user]);
  // Runs when user changes

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold">Available Facilities</h1>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {facilities.map((facility) => (
            <div key={facility._id} className="border p-4 rounded-lg">
              <h2 className="text-xl font-semibold">{facility.name}</h2>
              <p>Location: {facility.location}</p>
              <button
                onClick={() => navigate(`/book/${facility.name}`)}
                className="bg-blue-500 text-white px-4 py-2 mt-2"
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Facilities;
