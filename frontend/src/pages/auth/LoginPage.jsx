import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Scissors, Mail, Lock, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/explore';

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await login(email, password);
      if (data.user.role === 'SALON_OWNER') navigate('/owner/dashboard');
      else if (data.user.role === 'ADMIN') navigate('/admin/dashboard');
      else navigate(redirect);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-soft-lg space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-amber-400 flex items-center justify-center mx-auto shadow-soft-sm font-bold border border-stone-800">
            <Scissors className="w-6 h-6 text-amber-400 stroke-[2.2]" />
          </div>
          <h2 className="text-2xl font-extrabold text-stone-900 font-display">
            Welcome Back
          </h2>
          <p className="text-xs text-stone-500">
            Sign in to manage appointments, stylists, or bookings.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-stone-700">Email Address</label>
            <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <Mail className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700">Password</label>
            <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <Lock className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full luxury-btn-primary py-3.5 rounded-full text-xs font-bold shadow-soft-sm disabled:opacity-50 mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-stone-500">
          Don't have an account?{' '}
          <Link to="/register" className="text-stone-900 font-bold hover:underline">
            Register Here
          </Link>
        </div>

      </div>
    </div>
  );
}
