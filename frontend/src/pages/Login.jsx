import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Mail, Lock, AlertCircle, Sparkles, UserCheck } from 'lucide-react';

const ROLE_HOME = {
  customer: '/menu',
  staff: '/waiter',
  admin: '/kitchen',
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (user && ROLE_HOME[user.role]) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  const handleLoginSubmit = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    const loginEmail = customEmail || email;
    const loginPass = customPass || password;

    setError(null);
    setIsLoading(true);
    try {
      const u = await login(loginEmail, loginPass);
      if (u.role === 'customer') navigate('/menu');
      else if (u.role === 'staff') navigate('/waiter');
      else if (u.role === 'admin') navigate('/kitchen');
      else navigate('/menu');
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg = typeof detail === 'string' ? detail : (Array.isArray(detail) ? detail.map(d => d.msg).join(', ') : "Invalid email or password. Please try again or use Quick Demo Login.");
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = (role) => {
    if (role === 'customer') {
      setEmail('customer@foodbuddy.com');
      setPassword('password123');
      handleLoginSubmit(null, 'customer@foodbuddy.com', 'password123');
    } else if (role === 'staff') {
      setEmail('waiter@foodbuddy.com');
      setPassword('password123');
      handleLoginSubmit(null, 'waiter@foodbuddy.com', 'password123');
    } else if (role === 'admin') {
      setEmail('admin@foodbuddy.com');
      setPassword('password123');
      handleLoginSubmit(null, 'admin@foodbuddy.com', 'password123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-gray-50 to-orange-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl w-full max-w-md border border-gray-100"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-red-500/20 mb-3">
            <UtensilsCrossed size={28} />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-gray-900">FOODBUDDY</h2>
          <p className="text-gray-500 text-xs font-semibold mt-1">Smart Restaurant POS & Ordering</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-rose-50 text-rose-600 rounded-2xl flex items-center gap-3 text-xs font-bold border border-rose-100"
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail size={16} />
              </div>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm font-medium border focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none"
                placeholder="you@foodbuddy.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock size={16} />
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm font-medium border focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 hover:bg-red-700 active:scale-98 disabled:opacity-70 text-white py-3.5 rounded-2xl font-bold transition-all shadow-lg shadow-red-600/20 flex justify-center items-center gap-2 text-sm"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Quick Demo Access Pills */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Quick Demo Logins</p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => quickLogin('customer')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-700 rounded-xl text-xs font-bold border border-gray-200 transition-all"
            >
              🍽️ Customer
            </button>
            <button
              type="button"
              onClick={() => quickLogin('staff')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 rounded-xl text-xs font-bold border border-gray-200 transition-all"
            >
              🤵 Waiter
            </button>
            <button
              type="button"
              onClick={() => quickLogin('admin')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-amber-50 text-gray-700 hover:text-amber-700 rounded-xl text-xs font-bold border border-gray-200 transition-all"
            >
              👨‍🍳 Kitchen
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500 font-semibold">
          Don't have an account?{' '}
          <Link to="/register" className="text-red-600 font-black hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
