import React, { createContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await axiosClient.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Error fetching user", error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const params = new URLSearchParams();
    params.append('username', cleanEmail);
    params.append('password', password);

    const response = await axiosClient.post('/auth/login', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    const token = response.data.access_token;
    localStorage.setItem('token', token);

    // Fetch user details immediately with explicit token header
    const userResponse = await axiosClient.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setUser(userResponse.data);
    return userResponse.data;
  };

  const register = async (name, email, password, role) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    await axiosClient.post('/auth/register', { name: cleanName, email: cleanEmail, password, role });
    return login(cleanEmail, password);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
