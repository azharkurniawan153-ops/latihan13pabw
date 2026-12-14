import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

function getSavedUser() {
  const savedUser = localStorage.getItem("user");
  if (!savedUser) return null;
  try {
    return JSON.parse(savedUser);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("access_token"),
  );
  const [user, setUser] = useState(getSavedUser);

  function clearSession() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  // Memeriksa token ke GET /auth/me setiap kali token berubah
  useEffect(() => {
    if (!token) return;

    apiRequest("/auth/me")
      .then((me) => {
        localStorage.setItem("user", JSON.stringify(me));
        setUser(me);
      })
      .catch((err) => {
        if (err.status === 401) clearSession();
      });
  }, [token]);

  // Sesi dihapus otomatis apabila backend membalas 401 Unauthenticated
  useEffect(() => {
    window.addEventListener("auth:expired", clearSession);
    return () => window.removeEventListener("auth:expired", clearSession);
  }, []);

  function login(accessToken, userData) {
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  }

  async function logout() {
    try {
      // Menghapus token Sanctum di database melalui POST /auth/logout
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Sesi lokal tetap dihapus walaupun request logout gagal
    } finally {
      clearSession();
    }
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
