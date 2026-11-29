import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Hotel, Lock, Mail, User, Phone, AlertCircle, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/customer/dashboard';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password_confirmation) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstErr = Object.values(errors)[0]?.[0];
        setError(firstErr || 'Gagal mendaftar.');
      } else {
        setError(err.response?.data?.message || 'Gagal mendaftar. Silakan coba kembali.');
      }
    } finally {
      setLoading(false);
    }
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
            Registrasi Akun Tamu
          </h2>
          <p className="text-xs text-stone-500 font-light mt-1.5">
            Daftarkan akun Anda untuk mempermudah proses reservasi kamar & menikmati penawaran khusus.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-3 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="reg-name"
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Budi Santoso"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="budi@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Nomor WhatsApp / Telepon
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="reg-phone"
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="081234567890"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Kata Sandi (Min. 8 karakter)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="reg-password"
                type="password"
                name="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                placeholder="********"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password-confirmation" className="block text-[10px] font-semibold text-stone-700 uppercase tracking-widest mb-1.5">
              Konfirmasi Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400 pointer-events-none" />
              <input
                id="reg-password-confirmation"
                type="password"
                name="password_confirmation"
                required
                minLength={8}
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="********"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/80 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-800 focus:border-amber-800 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-stone-900 hover:bg-amber-950 text-white font-semibold text-xs uppercase tracking-[0.16em] rounded-xl shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50 mt-3 duration-200 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
            ) : (
              <>
                <span>Daftar Akun</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-stone-500 font-light">
          Sudah memiliki akun tamu?{' '}
          <Link
            to={redirectTarget ? `/login?redirect=${encodeURIComponent(redirectTarget)}` : '/login'}
            className="font-semibold text-amber-900 hover:text-stone-900 underline underline-offset-4"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}

