import { createContext, useState, useEffect } from "react";
import { login } from "../api/authApi";

export const AuthContext = createContext();
console.log("Stored Token in Context:", localStorage.getItem("token"));

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  // Function to decode JWT
  const decodeToken = (token) => {
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      console.log("Decoded Token:", decoded);
      return decoded;
    } catch (error) {
      console.error("Error decoding token:", error);
      return null;
    }
  };

  // On page load, decode token and set user
  useEffect(() => {
    if (token) {
      const decodedUser = decodeToken(token);
      if (decodedUser) {
        setUser(decodedUser);
      } else {
        handleLogout(); // Invalid token, log out the user
      }
    }
  }, [token]);

  const handleLogin = async (credentials) => {
    try {
      const response = await login(credentials);
      const decodedUser = decodeToken(response.data.token); // Decode user from token
      console.log("Decoded User on Login:", decodedUser); // Debugging line
  
      setUser(decodedUser);
      setToken(response.data.token);
      localStorage.setItem("token", response.data.token);
    } catch (error) {
      console.error("Login failed", error);
    }
  };
  

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, handleLogin, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};
