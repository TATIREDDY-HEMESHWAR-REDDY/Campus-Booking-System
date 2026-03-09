import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/auth";

// Student Registration
export const registerStudent = async (studentData) => {
  return await axios.post(`${API_BASE_URL}/register/student`, studentData);
};

// Staff Registration
export const registerStaff = async (staffData) => {
  return await axios.post(`${API_BASE_URL}/register/staff`, staffData);
};

// Login
export const login = async (credentials) => {
  return await axios.post(`${API_BASE_URL}/login`, credentials);
};
