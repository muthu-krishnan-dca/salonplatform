import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('salon_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('salon_auth_token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setSalon(res.data.salon);
            localStorage.setItem('salon_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.error('Auth verification failed', err);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('salon_auth_token', res.data.token);
      localStorage.setItem('salon_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      setSalon(res.data.salon);
      return res.data;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const loginAsDemo = async (role) => {
    let credentials = {
      email: 'customer@demo.com',
      password: 'customer123'
    };

    if (role === 'SALON_OWNER') {
      credentials = {
        email: 'karthik@luxevelvet.com',
        password: 'owner123'
      };
    } else if (role === 'ADMIN') {
      credentials = {
        email: 'admin@salonplatform.com',
        password: 'admin123'
      };
    }

    return await login(credentials.email, credentials.password);
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('salon_auth_token', res.data.token);
      localStorage.setItem('salon_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      if (res.data.salonId) {
        // Refresh profile to fetch salon info
        const meRes = await api.get('/auth/me');
        if (meRes.data.success) {
          setSalon(meRes.data.salon);
        }
      }
      return res.data;
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('salon_auth_token');
    localStorage.removeItem('salon_user');
    setUser(null);
    setSalon(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        salon,
        loading,
        login,
        loginAsDemo,
        register,
        logout,
        isAuthenticated: !!user,
        isCustomer: user?.role === 'CUSTOMER',
        isOwner: user?.role === 'SALON_OWNER',
        isAdmin: user?.role === 'ADMIN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
