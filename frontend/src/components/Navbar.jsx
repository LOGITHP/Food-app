import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UtensilsCrossed, ChefHat, LayoutGrid, LogOut, User, Sparkles } from 'lucide-react';

export default function Navbar({ currentTable, onTableChange }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const homeLink = user?.role === 'staff' ? '/waiter'
    : user?.role === 'admin' ? '/kitchen'
    : '/menu';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to={homeLink} className="flex items-center space-x-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-red-500/20 group-hover:scale-105 transition-transform">
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 bg-clip-text text-transparent">
                FOODBUDDY
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                POS & Dine-in
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            {user?.role === 'customer' && (
              <Link
                to="/menu"
                className={`flex items-center px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/menu'
                    ? 'bg-red-50 text-red-600 font-semibold shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <UtensilsCrossed size={16} className="mr-1.5 sm:inline hidden" />
                Menu
              </Link>
            )}

            {user?.role === 'staff' && (
              <Link
                to="/waiter"
                className={`flex items-center px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/waiter'
                    ? 'bg-blue-50 text-blue-600 font-semibold shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <LayoutGrid size={16} className="mr-1.5 sm:inline hidden" />
                Waiter Floor
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/kitchen"
                className={`flex items-center px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/kitchen'
                    ? 'bg-amber-50 text-amber-700 font-semibold shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <ChefHat size={16} className="mr-1.5 sm:inline hidden" />
                Kitchen KDS
              </Link>
            )}
          </nav>

          {/* Right Action: Table Selector & User info / Logout */}
          <div className="flex items-center space-x-3">
            {location.pathname === '/menu' && onTableChange && (
              <div className="flex items-center bg-gray-100 rounded-xl px-2.5 py-1 text-xs font-semibold text-gray-700">
                <span className="text-gray-400 mr-1.5">Table:</span>
                <select
                  value={currentTable || 'T1'}
                  onChange={(e) => onTableChange(e.target.value)}
                  className="bg-transparent font-bold text-red-600 outline-none cursor-pointer"
                >
                  {Array.from({ length: 10 }, (_, i) => `T${i + 1}`).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {user ? (
              <div className="flex items-center space-x-2">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs font-bold text-gray-800 leading-tight">{user.name || user.email}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">{user.role || 'Guest'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 flex items-center justify-center transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm shadow-red-600/20"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
