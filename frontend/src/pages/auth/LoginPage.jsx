import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Hotel, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const from = location.state?.from?.pathname || searchParams.get('redirect') || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      const user = res.data?.user || res.user;

      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'admin' || user.role === 'super_admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    } catch (err) {
      const message =
        err.response?.data?.errors?.email?.[0] ||
        err.response?.data?.message ||
        'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fillQuickCredentials = (eMail, pwd) => {
    setEmail(eMail);
    setPassword(pwd);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 font-sans bg-stone-50/50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl border border-stone-200/90 shadow-xl text-stone-800">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-stone-900 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-sm">
            <Hotel className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-semibold text-amber-900 uppercase tracking-[0.25em] block mb-1">
            The Royal Nusantara
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 tracking-tight">
            Selamat Datang Kembali
          </h2>
          <p className="text-xs text-stone-500 font-light mt-1.5">
            Masuk ke akun Anda untuk melanjutkan reservasi kamar & mengelola pemesanan.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-3 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-stone-900 hover:bg-amber-950 text-white font-semibold text-xs uppercase tracking-[0.16em] rounded-xl shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50 duration-200 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
            ) : (
              <>
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="pt-4 border-t border-stone-200/80">
          <p className="text-[10px] text-stone-500 font-semibold uppercase tracking-widest text-center mb-2.5">
            Akun Cepat Pengujian
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => fillQuickCredentials('customer@booking.com', 'password123')}
              className="text-[11px] px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg transition"
            >
              Tamu (Budi)
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('steve@gmail.com', 'password123')}
              className="text-[11px] px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/60 font-medium rounded-lg transition"
            >
              Tamu (Steve)
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('staff@booking.com', 'password123')}
              className="text-[11px] px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg transition"
            >
              Front Desk Staff
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('admin@booking.com', 'password123')}
              className="text-[11px] px-2.5 py-1 bg-stone-900 hover:bg-stone-800 text-amber-300 font-medium rounded-lg transition"
            >
              Super Admin
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-stone-500 font-light">
          Belum memiliki akun tamu?{' '}
          <Link
            to={from ? `/register?redirect=${encodeURIComponent(from)}` : '/register'}
            className="font-semibold text-amber-900 hover:text-stone-900 underline underline-offset-4"
          >
            Daftar di sini
          </Link>
        </div>
      </div>
    </div>
  );
}

