import { createContext, useContext, useEffect, useState } from "react";
import {
  authAPI,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  function logout() {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    async function verifyUser() {
      const savedToken = getStoredToken();
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await authAPI.me();
        const verifiedUser = res.data?.data;
        if (verifiedUser) {
          setStoredAuth(savedToken, verifiedUser);
          setUser(verifiedUser);
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }

    verifyUser();
  }, []);

  async function login(credentials) {
    const res = await authAPI.login(credentials);
    const { token: newToken, user: loggedInUser } = res.data.data;
    setStoredAuth(newToken, loggedInUser);
    setToken(newToken);
    setUser(loggedInUser);
    return loggedInUser;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
