import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, User, Shield, AlertCircle } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const user = await register(name, email, password, role);
      if (user.role === 'customer') navigate('/menu');
      else if (user.role === 'staff' || user.role === 'admin') navigate('/waiter');
    } catch (error) {
      setError("Registration failed. Email might already exist.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100"
      >
        <div className="flex justify-center mb-6">
          <div className="bg-primary/10 p-4 rounded-full text-primary">
            <UserPlus size={32} />
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-2 text-center text-gray-800">Create Account</h2>
        <p className="text-center text-gray-500 mb-8">Join TableNet today</p>
        
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm"
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <User size={18} />
              </div>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-11 pr-4 py-3 border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                placeholder="John Doe"
                required 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-11 pr-4 py-3 border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                placeholder="Enter your email"
                required 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <Lock size={18} />
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-11 pr-4 py-3 border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                placeholder="••••••••"
                required 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Role</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <Shield size={18} />
              </div>
              <select 
                value={role} 
                onChange={e => setRole(e.target.value)} 
                className="block w-full rounded-2xl border-gray-200 bg-gray-50 pl-11 pr-4 py-3 border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none appearance-none"
              >
                <option value="customer">Customer</option>
                <option value="staff">Staff / Waiter</option>
                <option value="admin">Kitchen / Admin</option>
              </select>
            </div>
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full mt-2 bg-primary hover:bg-primary-hover active:scale-[0.98] disabled:opacity-70 text-white py-3.5 rounded-2xl font-medium transition-all shadow-md shadow-primary/20 flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Sign Up'
            )}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
