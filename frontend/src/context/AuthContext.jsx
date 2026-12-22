import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Ask the server who we are instead of trusting a decoded token.
  useEffect(() => {
    if (!localStorage.getItem("token")) return setReady(true);
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setReady(true));
  }, []);

  const start = (data) => {
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };
  const login = useCallback(async (email, password) => start((await api.post("/auth/login", { email, password })).data), []);
  const register = useCallback(async (form) => start((await api.post("/auth/register", form)).data), []);
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, ready, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const homeFor = (user) => (user?.role === "student" ? "/book" : "/manage");
