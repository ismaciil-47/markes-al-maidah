import { createContext, useContext, useState, useEffect } from "react";
import { whoami, login as loginApi } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      whoami()
        .then(res => setUser(res.data || res))
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await loginApi({ email, password });
    // Backend: { message, user, token: { access_token, refresh_token } }
    const access_token =
      data.token?.access_token ||
      data.access_token ||
      data.accessToken ||
      (typeof data.token === "string" ? data.token : null);
    if (access_token) localStorage.setItem("token", access_token);
    const userData = data.user || data.data?.user || data.data;
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
