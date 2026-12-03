import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('cg_admin_token');
    if (!token) { setLoading(false); return; }
    api.get('/api/auth/me').then((d) => setAdmin(d.admin)).catch(() => localStorage.removeItem('cg_admin_token')).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const d = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('cg_admin_token', d.token);
    setAdmin(d.admin);
    return d.admin;
  };
  const logout = () => { localStorage.removeItem('cg_admin_token'); setAdmin(null); };

  return <AuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
