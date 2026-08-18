'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/admin');
      } else {
        setError(data.error || 'Invalid credentials.');
      }
    } catch (err) {
      console.error('Login failed', err);
      setError('Server error during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#130906] min-h-screen flex items-center justify-center p-4 text-[#FFFDD0]">
      <div className="w-full max-w-md bg-[#29140E] border-2 border-[#D4AF37]/50 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Header Icon */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#E65100] via-[#D4AF37] to-[#800020] p-1 mx-auto shadow-xl">
            <div className="w-full h-full bg-[#130906] rounded-full flex items-center justify-center text-[#FFD700]">
              <Shield className="w-8 h-8" />
            </div>
          </div>

          <h1 className="font-serif text-2xl font-bold text-[#FFD700]">Shreenath Bhakti Admin</h1>
          <p className="text-xs text-[#FFFDD0]/70">Management & Administration Portal</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-[#FFD700]">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shreenathbhakti.org"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#130906] text-[#FFFDD0] border border-[#3D1E16] focus:border-[#D4AF37] outline-none"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#FFD700]">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#130906] text-[#FFFDD0] border border-[#3D1E16] focus:border-[#D4AF37] outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-all shadow-lg"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-[11px] text-[#FFFDD0]/50 border-t border-white/10">
          <p>Protected Admin Area • Shreenath Bhakti Society</p>
        </div>
      </div>
    </div>
  );
}
