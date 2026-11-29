import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../contexts/AuthContext';
import { formatRupiah, formatDateTime, formatDate, BOOKING_STATUS_CONFIG } from '../../utils/format';
import {
  Users,
  CreditCard,
  DoorOpen,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Hotel,
  BedDouble,
  LogOut,
  LogIn,
  Sparkles,
  ArrowRight,
  Search,
  Check,
  Wrench,
  Sparkle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export default function AdminDashboardPage() {
  const { isSuperAdmin } = useAuth(); // front desk does not see revenue
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminService.getDashboard();
        if (res.data) setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-stone-800 border-t-transparent mx-auto"></div>
        <p className="text-xs font-medium">Memuat data operasional hotel...</p>
      </div>
    );
  }

  const {
    occupancy_rate = 0,
    total_rooms = 0,
    occupied_rooms = 0,
    total_customers = 0,
    total_revenue = 0,
    expected_arrivals_today = 0,
    expected_departures_today = 0,
    currently_checked_in = 0,
    status_breakdown = {},
    room_statuses = {},
    revenue_trend = [],
    recent_bookings = [],
    recent_payments = [],
  } = data || {};

  const revenueTrend = Array.isArray(data?.revenue_trend)
    ? data.revenue_trend
    : Array.isArray(revenue_trend)
    ? revenue_trend
    : [];

  const recentBookings = Array.isArray(data?.recent_bookings)
    ? data.recent_bookings
    : Array.isArray(recent_bookings)
    ? recent_bookings
    : [];

  const formattedToday = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Calculate visual occupancy segments
  const safeTotal = total_rooms > 0 ? total_rooms : 1;
  const availCount = room_statuses.available || 0;
  const occCount = room_statuses.occupied || 0;
  const cleanCount = room_statuses.cleaning || 0;
  const maintCount = room_statuses.maintenance || 0;

  const availPct = Math.round((availCount / safeTotal) * 100);
  const occPct = Math.round((occCount / safeTotal) * 100);
  const cleanPct = Math.round((cleanCount / safeTotal) * 100);
  const maintPct = Math.round((maintCount / safeTotal) * 100);

  return (
    <div className="space-y-8 font-sans text-stone-800">
      {/* Executive Briefing Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200/80 shadow-xs flex flex-col lg:flex-row justify-between lg:items-center gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-xs text-amber-950 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Front Desk System Aktif</span>
            <span>&bull;</span>
            <span className="text-stone-500 font-light">{formattedToday}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
            Operasional & Reservasi Hotel
          </h1>
          <p className="text-xs text-stone-500 font-light max-w-xl">
            Ikhtisar harian pergerakan tamu, ketersediaan unit fisik, dan kesiapan kamar resort.
          </p>
        </div>

        {/* Operational Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/bookings"
            className="px-4 py-2.5 bg-stone-900 hover:bg-amber-950 text-white rounded-xl text-xs font-medium transition shadow-xs flex items-center space-x-1.5"
          >
            <LogIn className="w-3.5 h-3.5 text-amber-300" />
            <span>Check-In Tamu</span>
          </Link>
          <Link
            to="/admin/customers"
            className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-medium transition border border-stone-200/60 flex items-center space-x-1.5"
          >
            <Search className="w-3.5 h-3.5 text-stone-500" />
            <span>Cari Tamu</span>
          </Link>
          <Link
            to="/admin/rooms"
            className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-medium transition border border-stone-200/60 flex items-center space-x-1.5"
          >
            <DoorOpen className="w-3.5 h-3.5 text-stone-500" />
            <span>Inventaris Kamar</span>
          </Link>
        </div>
      </div>

      {/* Today at a Glance: 4 Core Operational Signs */}
      <div>
        <div className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-3 px-1">
          Today at a Glance · Parameter Kunci Hari Ini
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Arrivals */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-start justify-between">
            <div>
              <span className="text-xs text-stone-500 font-light block">
                Arrivals (Kedatangan)
              </span>
              <p className="font-serif text-3xl font-normal text-stone-900 mt-1">
                {expected_arrivals_today}
              </p>
              <span className="text-[11px] text-stone-500 font-light mt-1 block">
                Tamu siap proses check-in
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/60 flex items-center justify-center shrink-0">
              <LogIn className="w-5 h-5 text-amber-800" />
            </div>
          </div>

          {/* Departures */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-start justify-between">
            <div>
              <span className="text-xs text-stone-500 font-light block">
                Departures (Keberangkatan)
              </span>
              <p className="font-serif text-3xl font-normal text-stone-900 mt-1">
                {expected_departures_today}
              </p>
              <span className="text-[11px] text-stone-500 font-light mt-1 block">
                Batas check-out jam 12:00
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 border border-stone-200/60 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 text-stone-600" />
            </div>
          </div>

          {/* In-House Guests */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-start justify-between">
            <div>
              <span className="text-xs text-stone-500 font-light block">
                In-House (Sedang Menginap)
              </span>
              <p className="font-serif text-3xl font-normal text-stone-900 mt-1">
                {currently_checked_in || occupied_rooms}
              </p>
              <span className="text-[11px] text-stone-500 font-light mt-1 block">
                Okupansi saat ini: {occupancy_rate}%
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-300 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-amber-400" />
            </div>
          </div>

          {/* Rooms to Clean */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-start justify-between">
            <div>
              <span className="text-xs text-stone-500 font-light block">
                Rooms to Clean (Housekeeping)
              </span>
              <p className="font-serif text-3xl font-normal text-amber-950 mt-1">
                {cleanCount}
              </p>
              <span className="text-[11px] text-stone-500 font-light mt-1 block">
                Unit menunggu pembersihan
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/60 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-800" />
            </div>
          </div>
        </div>
      </div>

      {/* Visual Occupancy Map & Housekeeping Progress */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-normal text-stone-900">
              Kondisi Fisik & Distribusi Unit Kamar
            </h2>
            <p className="text-xs text-stone-500 font-light">
              Total {total_rooms} unit kamar terdaftar dalam sistem resort
            </p>
          </div>
          <Link
            to="/admin/rooms"
            className="text-xs font-medium text-stone-800 hover:text-amber-950 transition inline-flex items-center space-x-1"
          >
            <span>Buka Matriks Kamar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Multi-segment Visual Progress Bar */}
        <div className="w-full h-3.5 bg-stone-100 rounded-full overflow-hidden flex shadow-inner">
          <div
            style={{ width: `${availPct}%` }}
            className="bg-emerald-600 transition-all duration-500"
            title={`Tersedia: ${availCount} unit (${availPct}%)`}
          />
          <div
            style={{ width: `${occPct}%` }}
            className="bg-stone-900 transition-all duration-500"
            title={`Terisi: ${occCount} unit (${occPct}%)`}
          />
          <div
            style={{ width: `${cleanPct}%` }}
            className="bg-amber-500 transition-all duration-500"
            title={`Pembersihan: ${cleanCount} unit (${cleanPct}%)`}
          />
          <div
            style={{ width: `${maintPct}%` }}
            className="bg-rose-500 transition-all duration-500"
            title={`Maintenance: ${maintCount} unit (${maintPct}%)`}
          />
        </div>

        {/* Status Indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0"></span>
            <div>
              <span className="text-xs text-stone-500 font-light block">Kamar Siap / Bersih</span>
              <span className="text-sm font-semibold text-stone-900">{availCount} Unit</span>
            </div>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-stone-900 shrink-0"></span>
            <div>
              <span className="text-xs text-stone-500 font-light block">Terisi Tamu</span>
              <span className="text-sm font-semibold text-stone-900">{occCount} Unit</span>
            </div>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
            <div>
              <span className="text-xs text-stone-500 font-light block">Pembersihan</span>
              <span className="text-sm font-semibold text-stone-900">{cleanCount} Unit</span>
            </div>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span>
            <div>
              <span className="text-xs text-stone-500 font-light block">Perbaikan</span>
              <span className="text-sm font-semibold text-stone-900">{maintCount} Unit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Front Desk Recent Activity & Financials (Clearly Separated) */}
      <div className={`grid grid-cols-1 gap-6 ${isSuperAdmin ? 'lg:grid-cols-12' : ''}`}>
        {/* Recent Front Desk Activity List */}
        <div
          className={`bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-4 ${
            isSuperAdmin ? 'lg:col-span-7' : ''
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-serif text-lg font-normal text-stone-900">
                Aktivitas Reservasi Terbaru
              </h2>
              <p className="text-xs text-stone-500 font-light">
                Daftar pesanan kamar masuk yang perlu perhatian front desk
              </p>
            </div>
            <Link
              to="/admin/bookings"
              className="text-xs font-medium text-stone-800 hover:text-amber-950 transition"
            >
              Lihat Semua &rarr;
            </Link>
          </div>

          <div className="space-y-2.5 pt-1">
            {recentBookings.length === 0 ? (
              <p className="text-xs text-stone-400 py-8 text-center font-light">
                Belum ada aktivitas reservasi baru.
              </p>
            ) : (
              recentBookings.slice(0, 5).map((b) => {
                const cfg =
                  BOOKING_STATUS_CONFIG[b.status] || BOOKING_STATUS_CONFIG.PENDING_PAYMENT;
                return (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl bg-stone-50/80 hover:bg-stone-100/60 border border-stone-200/60 flex items-center justify-between text-xs transition"
                  >
                    <div>
                      <div className="font-medium text-stone-900">
                        {b.room_type?.name || 'Luxury Suite'}
                      </div>
                      <div className="text-[11px] text-stone-500 font-light mt-0.5">
                        {b.customer_name} &bull; Check-in: {formatDate(b.check_in_date)}
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border}`}
                      >
                        {cfg.label}
                      </span>
                      <div className="text-xs font-medium text-stone-900 mt-1">
                        {formatRupiah(b.total_amount)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Super Admin Financial & Revenue Summary (Separated from Front Desk) */}
        {isSuperAdmin && (
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs text-stone-500 font-light block">
                  Total Pendapatan Terverifikasi
                </span>
                <p className="font-serif text-2xl font-normal text-stone-900 mt-1">
                  {formatRupiah(total_revenue)}
                </p>
              </div>
              <Link
                to="/admin/reports"
                className="text-xs font-medium text-stone-800 hover:text-amber-950 transition"
              >
                Laporan &rarr;
              </Link>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider block mb-2">
                Tren Pendapatan 7 Hari Terakhir
              </span>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueTrend}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1c1917" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#1c1917" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis
                      tick={{ fontSize: 9 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `Rp ${(v / 1000000).toFixed(0)}jt`}
                    />
                    <Tooltip
                      formatter={(val) => [formatRupiah(val), 'Pendapatan']}
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #e7e5e4',
                        fontSize: 12,
                        backgroundColor: '#ffffff',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#292524"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
