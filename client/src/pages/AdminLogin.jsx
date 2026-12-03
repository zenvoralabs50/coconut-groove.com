import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await login(email, password); nav('/admin'); }
    catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-10">
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <h1 className="font-display text-2xl text-[#f2ead8]">Admin Login</h1>
        <p className="mt-1 text-sm text-cg-cream/70">Sign in to manage Coconut Grove.</p>
        <div className="mt-5 space-y-4">
          <div><label className="label">Email</label><input type="email" className="input" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div><label className="label">Password</label><input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
        </div>
        <button disabled={loading} className="btn btn-gold mt-6 w-full">{loading?'Signing in...':'Sign In'}</button>
        <p className="mt-3 text-center text-xs text-cg-cream/50">Use the admin credentials configured in the server <code>.env</code> before seeding.</p>
      </form>
    </div>
  );
}
