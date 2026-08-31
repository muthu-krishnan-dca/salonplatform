import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Scissors, 
  Calendar, 
  User, 
  LogOut, 
  Store, 
  ShieldAlert, 
  Menu, 
  X,
  MapPin
} from 'lucide-react';

export default function Navbar() {
  const { user, salon, logout, isAuthenticated, isOwner, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#faf9f6]/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-amber-400 flex items-center justify-center shadow-soft-sm group-hover:scale-105 transition-transform border border-stone-800">
              <Scissors className="w-5 h-5 text-amber-400 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight font-display text-stone-950">
                Luxe<span className="text-amber-600">Salon</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-stone-500 font-bold -mt-1">
                Luxury & Wellness
              </span>
            </div>
          </Link>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              to="/explore" 
              className={`text-sm font-semibold transition-colors hover:text-champagne-600 ${
                location.pathname.startsWith('/explore') || location.pathname.startsWith('/salon')
                  ? 'text-champagne-700 font-bold' 
                  : 'text-stone-700'
              }`}
            >
              Explore Salons
            </Link>

            {isAuthenticated && (
              <Link 
                to="/my-bookings" 
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-champagne-600 ${
                  location.pathname === '/my-bookings' ? 'text-champagne-700 font-bold' : 'text-stone-700'
                }`}
              >
                <Calendar className="w-4 h-4 text-champagne-600" />
                My Bookings
              </Link>
            )}

            {isOwner && (
              <Link 
                to="/owner/dashboard" 
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-champagne-600 ${
                  location.pathname.startsWith('/owner') ? 'text-champagne-700 font-bold' : 'text-stone-700'
                }`}
              >
                <Store className="w-4 h-4 text-champagne-600" />
                Salon Portal
              </Link>
            )}

            {isAdmin && (
              <Link 
                to="/admin/dashboard" 
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-champagne-600 ${
                  location.pathname.startsWith('/admin') ? 'text-red-700 font-bold' : 'text-stone-700'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-red-600" />
                Admin Panel
              </Link>
            )}
          </nav>

          {/* Right Profile & Actions */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-bold text-stone-900">{user.name}</div>
                  <div className="text-[10px] text-champagne-700 font-bold uppercase tracking-wider">
                    {user.role.replace('_', ' ')}
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Logout"
                  className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-xs font-bold text-stone-700 hover:text-stone-950 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold shadow-soft-sm"
                >
                  Book Appointment
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-stone-700 bg-stone-100 border border-stone-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold text-stone-800"
          >
            Explore Salons
          </Link>
          {isAuthenticated && (
            <Link
              to="/my-bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-bold text-stone-800"
            >
              My Bookings
            </Link>
          )}
          {isOwner && (
            <Link
              to="/owner/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-bold text-champagne-700"
            >
              Salon Owner Portal
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-bold text-red-700"
            >
              Admin Dashboard
            </Link>
          )}

          <div className="pt-3 border-t border-stone-200">
            {isAuthenticated ? (
              <button
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="w-full py-2.5 rounded-xl bg-red-50 text-red-700 font-bold text-xs"
              >
                Log Out ({user.name})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-stone-100 text-stone-900 font-bold text-xs"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl luxury-btn-primary font-bold text-xs"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
