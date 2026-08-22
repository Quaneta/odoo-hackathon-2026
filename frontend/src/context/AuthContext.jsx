import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || localStorage.getItem('access_token') || null);
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on initial load or refresh using /api/auth/me
  useEffect(() => {
    async function restoreSession() {
      const storedToken = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (storedToken) {
        try {
          const userData = await authService.getCurrentUser();
          setUser(userData);
          setToken(storedToken);
          setIsAuthenticated(true);
        } catch (err) {
          console.warn('Session expired or invalid token:', err);
          logout();
        }
      } else {
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    }

    restoreSession();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    const accessToken = data.token || data.access;
    if (accessToken) {
      localStorage.setItem('token', accessToken);
      localStorage.setItem('access_token', accessToken);
      setToken(accessToken);
    }
    if (data.user) {
      setUser(data.user);
    }
    setIsAuthenticated(true);
    return data;
  };

  const signup = async (userData) => {
    const data = await authService.signup(userData);
    const accessToken = data.token || data.access;
    if (accessToken) {
      localStorage.setItem('token', accessToken);
      localStorage.setItem('access_token', accessToken);
      setToken(accessToken);
    }
    if (data.user) {
      setUser(data.user);
    }
    setIsAuthenticated(true);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
