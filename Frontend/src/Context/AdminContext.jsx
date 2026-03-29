import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const AdminContext = createContext();

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("adminToken"));

  useEffect(() => {
    // Set up axios interceptor for admin token
    const interceptor = axios.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    if (token) {
      const storedAdmin = localStorage.getItem("adminData");
      if (storedAdmin) {
        setAdmin(JSON.parse(storedAdmin));
      }
    }
    setLoading(false);

    return () => axios.interceptors.request.eject(interceptor);
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/admin/login`, {
        email,
        password,
      });

      if (response.data.token) {
        const { token, ...adminData } = response.data;
        setToken(token);
        setAdmin(adminData);
        localStorage.setItem("adminToken", token);
        localStorage.setItem("adminData", JSON.stringify(adminData));
        return { success: true };
      }
      return { success: false, message: "Invalid response from server" };
    } catch (error) {
      console.error("Admin login error:", error);
      return {
        success: false,
        message: error.response?.data?.error || "Login failed",
      };
    }
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
  };

  return (
    <AdminContext.Provider value={{ admin, token, login, logout, loading }}>
      {children}
    </AdminContext.Provider>
  );
};
