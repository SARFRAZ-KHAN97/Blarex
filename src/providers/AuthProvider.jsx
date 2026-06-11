"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  adminApi,
  clearStoredAdminToken,
  getStoredAdminToken,
  setStoredAdminToken
} from "@/lib/api";

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {}
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadProfile = async () => {
    try {
      const profile = await adminApi.getProfile();
      setUser(profile);
    } catch (error) {
      clearStoredAdminToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getStoredAdminToken();
    if (token) {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await adminApi.login({ email, password });
      const token = res.token || res.accessToken || res.authToken;
      if (token) {
        setStoredAdminToken(token);
      }

      const profile = await adminApi.getProfile();
      setUser(profile);
      router.push("/dashboard");
    } catch (error) {
      clearStoredAdminToken();
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await adminApi.logout();
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      clearStoredAdminToken();
      setUser(null);
      setLoading(false);
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
