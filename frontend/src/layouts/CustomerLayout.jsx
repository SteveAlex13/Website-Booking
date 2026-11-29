import React from 'react';
import { Link, NavLink, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Hotel, User, LogOut, ChevronRight, BedDouble, Calendar, Sparkles, Shield } from 'lucide-react';

export default function CustomerLayout() {
  const { user, isAuthenticated, isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50/60 text-stone-800 font-sans">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-stone-200/80 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center space-x-6">
              <Link to="/" className="flex items-center space-x-3.5 group">
                <div className="w-11 h-11 rounded-xl bg-stone-900 border border-amber-500/30 flex items-center justify-center text-amber-300 shadow-xs group-hover:bg-amber-950 transition duration-300">
                  <Hotel className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <span className="font-serif text-lg sm:text-xl font-normal text-stone-900 group-hover:text-amber-950 transition block leading-tight">
                    The Royal Nusantara
                  </span>
                  <span className="text-xs text-stone-500 font-light tracking-wide block">
                    Portal Reservasi Tamu
                  </span>
                </div>
              </Link>

              <div className="hidden sm:flex items-center space-x-1.5 text-xs text-stone-400">
                <ChevronRight className="w-4 h-4 text-stone-300" />
                <span className="text-stone-600 font-medium">Tamu Terdaftar</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center space-x-1.5 text-xs font-medium px-3 py-1.5 bg-amber-50 text-amber-950 hover:bg-amber-100 border border-amber-200/80 rounded-xl transition shadow-xs"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-800" />
                  <span>Panel Admin</span>
                </Link>
              )}
              <Link
                to="/services"
                className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-medium px-3.5 py-2 bg-stone-900 text-white hover:bg-amber-950 rounded-xl transition shadow-xs"
              >
                <BedDouble className="w-3.5 h-3.5 text-amber-300" />
                <span>+ Pesan Suite Baru</span>
              </Link>

              <div className="flex items-center space-x-3 pl-3 border-l border-stone-200">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-stone-900 leading-tight">{user?.name}</p>
                  <p className="text-xs text-stone-500 font-light">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-stone-400 hover:text-rose-600 hover:bg-stone-100 rounded-xl transition cursor-pointer"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Sub Navigation */}
          <div className="flex space-x-8 border-t border-stone-100 overflow-x-auto text-sm font-medium">
            <NavLink
              to="/customer/dashboard"
              end
              className={({ isActive }) =>
                `py-3 px-1 border-b-2 whitespace-nowrap transition ${
                  isActive
                    ? 'border-amber-900 text-stone-900 font-semibold'
                    : 'border-transparent text-stone-500 hover:text-stone-900 hover:border-stone-300'
                }`
              }
            >
              Reservasi & Menginap Saya
            </NavLink>
            <NavLink
              to="/customer/profile"
              className={({ isActive }) =>
                `py-3 px-1 border-b-2 whitespace-nowrap transition ${
                  isActive
                    ? 'border-amber-900 text-stone-900 font-semibold'
                    : 'border-transparent text-stone-500 hover:text-stone-900 hover:border-stone-300'
                }`
              }
            >
              Profil Tamu
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>
    </div>
  );
}
