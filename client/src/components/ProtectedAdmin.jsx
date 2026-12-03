import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedAdmin({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="container-page py-20 text-center text-cg-cream/70">Loading...</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
