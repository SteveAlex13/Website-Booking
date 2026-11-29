import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Hotel, User, LogOut, Menu, X, Shield, Sparkles, Star, MapPin, Phone, ArrowUp } from 'lucide-react';

export default function PublicLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 360);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-800 font-sans selection:bg-amber-200 selection:text-amber-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-[76px] items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3.5 group">
              <div className="w-11 h-11 rounded-xl bg-stone-900 border border-amber-500/30 flex items-center justify-center text-amber-300 shadow-sm group-hover:bg-amber-950 transition duration-300">
                <Hotel className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl sm:text-2xl font-normal text-stone-900 group-hover:text-amber-950 transition leading-tight">
                  The Royal Nusantara
                </span>
                <span className="text-xs text-stone-500 font-light tracking-wide">
                  Resort & Luxury Suites · Bali
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `relative py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 rounded-sm ${
                    isActive
                      ? 'text-amber-800 after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-amber-700'
                      : 'text-stone-700 hover:text-amber-950'
                  }`
                }
              >
                Beranda
              </NavLink>
              <NavLink
                to="/services"
                className={({ isActive }) =>
                  `relative py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 rounded-sm ${
                    isActive
                      ? 'text-amber-800 after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-amber-700'
                      : 'text-stone-700 hover:text-amber-950'
                  }`
                }
              >
                Kamar & Suite
              </NavLink>

              {isAuthenticated ? (
                <div className="flex items-center space-x-4 pl-4 border-l border-stone-200">
                  {isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium bg-amber-50 text-amber-950 rounded-xl hover:bg-amber-100 border border-amber-200/80 transition"
                    >
                      <Shield className="w-3.5 h-3.5 text-amber-800" />
                      <span>Admin Hotel Panel</span>
                    </Link>
                  ) : (
                    <Link
                      to="/customer/dashboard"
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium bg-stone-100 text-stone-800 rounded-xl hover:bg-stone-200 border border-stone-200 transition"
                    >
                      <User className="w-3.5 h-3.5 text-amber-800" />
                      <span>Reservasi Saya</span>
                    </Link>
                  )}
                  <span className="text-sm font-medium text-stone-700">{user?.name}</span>
                  <button
                    onClick={handleLogout}
                    aria-label="Keluar dari akun"
                    className="p-2 text-stone-500 hover:text-rose-600 transition rounded-xl hover:bg-stone-100 cursor-pointer"
                    title="Keluar"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="text-sm font-medium text-stone-700 hover:text-amber-950 transition px-2 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 rounded-sm"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/services"
                    className="px-5 py-3 text-sm font-medium text-white bg-stone-900 hover:bg-amber-950 rounded-xl transition shadow-xs hover:shadow-md duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
                  >
                    Reservasi Suite
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Tutup menu navigasi utama' : 'Buka menu navigasi utama'}
                className="p-2 rounded-lg text-stone-700 hover:bg-stone-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 pt-3 pb-6 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Beranda
            </Link>
            <Link
              to="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Kamar & Suite
            </Link>

            {isAuthenticated ? (
              <div className="pt-2 border-t border-stone-100 space-y-2">
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/customer/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-amber-950 bg-amber-50"
                >
                  {isAdmin ? 'Admin Hotel Dashboard' : 'Reservasi Saya'}
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-stone-100 space-y-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 rounded-xl text-sm font-medium text-stone-700 border border-stone-200"
                >
                  Masuk Portal Tamu
                </Link>
                <Link
                  to="/services"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-2.5 rounded-xl text-sm font-medium bg-stone-900 text-white shadow-xs"
                >
                  Pesan Kamar Sekarang
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-stone-950 text-stone-300 pt-20 pb-12 border-t border-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-16 border-b border-stone-900">
            <div className="col-span-1 md:col-span-2 space-y-5">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-stone-900 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Hotel className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-xl font-normal text-stone-100">
                    The Royal Nusantara
                  </span>
                  <span className="text-xs text-stone-400 font-light">
                    Resort & Luxury Suites
                  </span>
                </div>
              </div>
              <p className="text-sm text-stone-400 leading-relaxed max-w-md font-light">
                Peristirahatan bintang lima di pesisir selatan Nusa Dua, memadukan keanggunan arsitektur warisan Nusantara dengan ketenangan samudra lepas dan dedikasi pelayanan butler personal 24 jam.
              </p>
              <div className="space-y-2 text-sm text-stone-400 pt-1">
                <div className="flex items-center space-x-2.5">
                  <MapPin className="w-4 h-4 text-amber-500/80 shrink-0" />
                  <span>Kawasan Pariwisata Nusa Dua, Lot SW-08, Badung, Bali 80363</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Phone className="w-4 h-4 text-amber-500/80 shrink-0" />
                  <span>+62 361 8899000 &bull; reservations@royalnusantara.com</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-serif text-base font-normal text-stone-200 mb-4">
                Navigasi Resort
              </h3>
              <ul className="space-y-2.5 text-sm font-normal">
                <li><Link to="/" className="text-stone-400 hover:text-amber-200 transition">Beranda</Link></li>
                <li><Link to="/services" className="text-stone-400 hover:text-amber-200 transition">Koleksi Kamar & Suite</Link></li>
                <li><Link to="/customer/dashboard" className="text-stone-400 hover:text-amber-200 transition">Portal Reservasi Tamu</Link></li>
                <li><Link to="/login" className="text-stone-400 hover:text-amber-200 transition">Akses Staf & Front Desk</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-serif text-base font-normal text-stone-200 mb-4">
                Standar Pelayanan
              </h3>
              <p className="text-sm text-stone-400 leading-relaxed font-light mb-4">
                Setiap reservasi dilindungi oleh sistem ketersediaan kamar waktu-nyata dan garansi bebas double-booking. Pelunasan aman didukung oleh jaringan pembayaran resmi terverifikasi.
              </p>
              <div className="inline-flex items-center space-x-2 text-xs text-amber-400/90 font-medium">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Best Direct Rate Guarantee</span>
              </div>
            </div>
          </div>

          <div className="pt-8 text-xs text-stone-500 flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="font-light">&copy; {new Date().getFullYear()} The Royal Nusantara Resort & Spa. Seluruh hak cipta dilindungi.</span>
            <span className="text-xs text-stone-500 font-light">Luxury Hospitality Management</span>
          </div>
        </div>
      </footer>

      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
          className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-stone-900 text-amber-300 border border-amber-500/30 shadow-xl shadow-stone-900/20 flex items-center justify-center hover:bg-amber-900 hover:text-white hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
