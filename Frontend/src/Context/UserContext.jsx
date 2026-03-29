import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

// Always send cookies with Axios requests
axios.defaults.withCredentials = true;

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add axios response interceptor to handle authentication errors
  useEffect(() => {
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        // If it's a 401, only clear user if we actually have a user state
        // to avoid infinite loading or unexpected behavior
        if (error.response?.status === 401 && !error.config.url.endsWith('/session')) {
          setUser(null);
          localStorage.removeItem("userId");
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  // Fetch logged-in user from session
  const fetchUser = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/session`, {
        withCredentials: true,
      });

      if (res.data.user) {
        // Ensure profileUrl is properly set
        const userData = { ...res.data.user };
        if (userData.profile && !userData.profileUrl) {
          // Construct profileUrl if missing
          if (userData.profile.startsWith('http')) {
            userData.profileUrl = userData.profile;
          } else if (userData.profile.startsWith('/uploads/')) {
            userData.profileUrl = `${API_BASE_URL}${userData.profile}`;
          } else {
            userData.profileUrl = `${API_BASE_URL}/uploads/users/${userData.profile}`;
          }
        }
        
        setUser(userData);
        localStorage.setItem("userId", userData.id);
      } else {
        // Handle guest state (200 OK with user: null or missing)
        setUser(null);
        localStorage.removeItem("userId");
      }
    } catch (err) {
      // 401 errors are expected when not logged in
      if (err.response?.status === 401) {
        setUser(null);
        localStorage.removeItem("userId");
      } else {
        console.error("Failed to fetch user:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto fetch user on app load
  useEffect(() => {
    fetchUser();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/login`,
        credentials,
        { withCredentials: true }
      );

      if (res.data.user) {
        // Ensure profileUrl is properly set
        const userData = { ...res.data.user };
        if (userData.profile && !userData.profileUrl) {
          if (userData.profile.startsWith('http')) {
            userData.profileUrl = userData.profile;
          } else if (userData.profile.startsWith('/uploads/')) {
            userData.profileUrl = `${API_BASE_URL}${userData.profile}`;
          } else {
            userData.profileUrl = `${API_BASE_URL}/uploads/users/${userData.profile}`;
          }
        }
        
        setUser(userData);
        localStorage.setItem("userId", userData.id);
      }

      return { success: true, data: res.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Login failed",
      };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/logout`,
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("userId");
    }
  };

  // Update user function (useful for profile updates)
  const updateUser = (updatedUserData) => {
    setUser(prevUser => {
      if (!prevUser) return updatedUserData;
      
      const newUser = { ...prevUser, ...updatedUserData };
      
      // Ensure profileUrl is properly set
      if (newUser.profile && !newUser.profileUrl) {
        if (newUser.profile.startsWith('http')) {
          newUser.profileUrl = newUser.profile;
        } else if (newUser.profile.startsWith('/uploads/')) {
          newUser.profileUrl = `${API_BASE_URL}${newUser.profile}`;
        } else {
          newUser.profileUrl = `${API_BASE_URL}/uploads/users/${newUser.profile}`;
        }
      }
      
      return newUser;
    });
  };

  // Refresh user data (force fetch from server)
  const refreshUser = async () => {
    return await fetchUser(true);
  };

  return (
    <UserContext.Provider
      value={{ 
        user, 
        setUser, 
        fetchUser, 
        refreshUser,
        updateUser,
        loading, 
        login, 
        logout 
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
