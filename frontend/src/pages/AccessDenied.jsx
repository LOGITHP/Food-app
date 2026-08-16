import React, { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const ROLE_HOME = {
  customer: '/menu',
  staff: '/waiter',
  admin: '/kitchen',
};

export default function AccessDenied() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const home = (user && ROLE_HOME[user.role]) || '/login';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-gray-50 to-orange-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl w-full max-w-md border border-gray-100 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-600 to-red-500 flex items-center justify-center text-white shadow-lg shadow-red-500/20 mx-auto mb-4">
          <ShieldAlert size={30} />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-gray-900 mb-2">Access Denied</h1>
        <p className="text-gray-500 text-xs font-semibold leading-relaxed mb-6">
          This area is restricted to a different role.
          {user && (
            <>
              {' '}You are signed in as{' '}
              <span className="font-black uppercase text-rose-600">{user.role}</span>.
            </>
          )}
        </p>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => navigate(home)}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-2xl font-bold transition-all shadow-lg shadow-red-600/20 flex items-center justify-center gap-2 text-sm"
          >
            <ArrowLeft size={16} />
            Back to my dashboard
          </button>
          <Link
            to="/login"
            className="w-full text-center text-xs text-gray-500 font-semibold hover:text-red-600 py-1.5"
          >
            Sign in with a different account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
