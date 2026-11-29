import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { serviceService } from '../../services/serviceService';
import { formatRupiah, formatRoomCapacity, formatRoomSize } from '../../utils/format';
import RoomImage from '../../components/common/RoomImage';
import {
  Calendar,
  Users,
  Search,
  Filter,
  Star,
  Check,
  DoorOpen,
  ArrowRight,
  Sparkles,
  LayoutGrid,
  List,
} from 'lucide-react';

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(searchParams.get('check_in') || today);
  const [checkOut, setCheckOut] = useState(searchParams.get('check_out') || tomorrow);
  const [adults, setAdults] = useState(Number(searchParams.get('adults') || 2));
  const [children, setChildren] = useState(Number(searchParams.get('children') || 0));
  const [bedTypeFilter, setBedTypeFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [layoutMode, setLayoutMode] = useState('grid');

  // Calculate nights
  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params = {
        // The public room-types endpoint expects these names so availability
        // is calculated for the dates selected by the customer.
        check_in: checkIn,
        check_out: checkOut,
        adults: adults,
        children: children,
      };
      if (bedTypeFilter) params.bed_type = bedTypeFilter;
      if (searchTerm) params.search = searchTerm;

      const res = await serviceService.getRoomTypes(params);
      if (res.data) {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.room_types || res.data?.data || [];
        setRoomTypes(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [checkIn, checkOut, adults, children, bedTypeFilter, searchTerm]);

  const safeRoomTypes = Array.isArray(roomTypes)
    ? roomTypes
    : roomTypes?.room_types || roomTypes?.data || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans text-stone-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-[0.25em]">
            Koleksi Ruang Menginap
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900 mt-1">Daftar Kamar & Suite</h1>
          <p className="text-stone-500 text-xs sm:text-sm mt-1 max-w-2xl font-light">
            Temukan kenyamanan eksklusif mulai dari suite mewah bernuansa taman tropis hingga penthouse samudra lepas dengan layanan butler privat.
          </p>
        </div>

        <div className="bg-stone-100 border border-stone-200 px-4 py-2 rounded-xl text-xs text-stone-800 font-medium flex items-center space-x-2 self-start sm:self-auto">
          <Calendar className="w-3.5 h-3.5 text-amber-800" />
          <span>Durasi: {nights} Malam</span>
        </div>
      </div>

      {/* Date & Guest Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label htmlFor="services-checkin" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Check-In
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-amber-600 absolute left-3 top-3 pointer-events-none" />
              <input
                id="services-checkin"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  if (e.target.value >= checkOut) {
                    const nextD = new Date(e.target.value);
                    nextD.setDate(nextD.getDate() + 1);
                    setCheckOut(nextD.toISOString().split('T')[0]);
                  }
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="services-checkout" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Check-Out
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-amber-600 absolute left-3 top-3 pointer-events-none" />
              <input
                id="services-checkout"
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="services-guests" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tamu (Dewasa & Anak)
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-amber-600 absolute left-3 top-3 pointer-events-none" />
              <select
                id="services-guests"
                value={`${adults}-${children}`}
                onChange={(e) => {
                  const [a, c] = e.target.value.split('-').map(Number);
                  setAdults(a);
                  setChildren(c);
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="1-0">1 Dewasa</option>
                <option value="2-0">2 Dewasa</option>
                <option value="2-1">2 Dewasa, 1 Anak</option>
                <option value="2-2">2 Dewasa, 2 Anak</option>
                <option value="3-0">3 Dewasa</option>
                <option value="4-2">4 Dewasa, 2 Anak</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="services-bed-type" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tipe Tempat Tidur
            </label>
            <select
              id="services-bed-type"
              value={bedTypeFilter}
              onChange={(e) => setBedTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
            >
              <option value="">Semua Tipe Kasur</option>
              <option value="King Bed">King Bed</option>
              <option value="Twin Bed">Twin Bed</option>
              <option value="Queen Bed">Queen Bed</option>
              <option value="2 King Beds">2 King Beds</option>
            </select>
          </div>

          <div>
            <label htmlFor="services-search" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Pencarian
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                id="services-search"
                type="text"
                placeholder="Nama tipe kamar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results Header & Layout Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 pb-1 border-b border-stone-200/60">
        <div className="text-xs text-stone-500 font-light">
          Menampilkan <span className="font-semibold text-stone-900">{safeRoomTypes.length}</span> koleksi suite mewah
        </div>
        <div className="hidden sm:flex items-center space-x-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200/60">
          <button
            type="button"
            onClick={() => setLayoutMode('grid')}
            className={`p-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              layoutMode === 'grid'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
            title="Tampilan Grid Galeri"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('list')}
            className={`p-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              layoutMode === 'list'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
            title="Tampilan List Horisontal"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Room Types Listing */}
      {loading ? (
        <div className="py-24 text-center text-stone-500 space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-stone-800 border-t-transparent mx-auto"></div>
          <p className="text-xs font-medium">Memeriksa ketersediaan unit suite...</p>
        </div>
      ) : safeRoomTypes.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-dashed border-stone-300 space-y-4">
          <DoorOpen className="w-12 h-12 text-stone-400 mx-auto" />
          <h3 className="font-medium text-stone-800 text-base">Tidak ada suite tersedia</h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Semua kamar pada rentang tanggal atau kapasitas ini telah terisi. Silakan ubah filter tanggal atau kurangi jumlah tamu.
          </p>
        </div>
      ) : layoutMode === 'grid' ? (
        /* Modern Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {safeRoomTypes.map((room, idx) => {
            const availableSlots = room.available_slots !== undefined 
              ? room.available_slots 
              : (room.available_count !== undefined 
                ? room.available_count 
                : (room.available_rooms_count !== undefined 
                  ? room.available_rooms_count 
                  : (room.is_available === false ? 0 : 1)));
            const isAvailable = availableSlots > 0 && room.is_available !== false;
            const pricePerNight = Number(room.base_price_per_night) || 0;
            const estimatedTotal = pricePerNight * nights;

            const badgeText = idx === 0
              ? 'Best Seller'
              : room.name.toLowerCase().includes('ocean')
              ? 'Ocean View'
              : room.name.toLowerCase().includes('pool')
              ? 'Private Pool'
              : 'Luxury Suite';

            return (
              <div
                key={room.id}
                className="room-card bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-lg transition duration-300 flex flex-col group"
              >
                {/* Image Focus */}
                <div className="room-photo-wrap relative h-60 aspect-[16/10] bg-stone-900 overflow-hidden">
                  <RoomImage
                    src={room.image_url || room.featured_image}
                    alt={room.name}
                    width={400}
                    height={250}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    className={`room-photo w-full h-full object-cover transition duration-700 ${
                      !isAvailable ? 'filter blur-[2px] opacity-75' : 'group-hover:scale-105'
                    }`}
                  />

                  {!isAvailable && (
                    <div className="availability-label absolute inset-0 bg-stone-950/60 backdrop-blur-[1px] flex items-center justify-center p-4">
                      <span className="px-3.5 py-1.5 bg-rose-700 text-white font-medium text-xs rounded-lg shadow-sm">
                        Kamar Penuh
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3.5 left-3.5 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-amber-200 flex items-center space-x-1.5 shadow-xs">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{badgeText}</span>
                  </div>
                  <div className="absolute bottom-3.5 right-3.5 bg-white/95 backdrop-blur-xs text-stone-800 text-xs font-medium px-2.5 py-1 rounded-lg shadow-xs">
                    {formatRoomSize(room)}
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-serif text-xl sm:text-2xl font-normal text-stone-900 group-hover:text-amber-950 transition">
                        {room.name}
                      </h3>
                      {isAvailable && availableSlots <= 2 && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-950 border border-amber-200/80 whitespace-nowrap">
                          Sisa {availableSlots}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">
                      {room.description}
                    </p>

                    <div className="mt-3 flex items-center space-x-2 text-xs text-stone-600 font-medium">
                      <span>🛏️ {room.bed_type}</span>
                      <span>·</span>
                      <span>👥 {formatRoomCapacity(room)} Tamu</span>
                    </div>

                    {/* Amenities Brief */}
                    {room.amenities && room.amenities.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap gap-1.5">
                        {room.amenities.slice(0, 3).map((amenity) => (
                          <span
                            key={amenity.id}
                            className="text-[11px] bg-stone-50 text-stone-600 border border-stone-200/60 font-normal px-2 py-0.5 rounded-md"
                          >
                            &bull; {amenity.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Price & CTA */}
                  <div className="pt-4 border-t border-stone-100 flex items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-stone-400 font-light block">
                        Mulai dari
                      </span>
                      <div className="flex items-baseline space-x-1">
                        <span className="font-serif text-2xl font-normal text-stone-900">
                          {formatRupiah(room.base_price_per_night)}
                        </span>
                        <span className="text-xs text-stone-500 font-light">/mlm</span>
                      </div>
                      {nights > 1 && (
                        <div className="text-[11px] font-medium text-amber-950 mt-0.5">
                          Total {nights} malam: {formatRupiah(estimatedTotal)}
                        </div>
                      )}
                    </div>

                    {isAvailable ? (() => {
                      const bookingUrl = `/book/${room.id}?check_in=${checkIn}&check_out=${checkOut}&adults=${adults}&children=${children}`;
                      const targetUrl = isAuthenticated ? bookingUrl : `/login?redirect=${encodeURIComponent(bookingUrl)}`;
                      return (
                        <Link
                          to={targetUrl}
                          aria-label={`Pesan ${room.name} seharga ${formatRupiah(room.base_price_per_night)} per malam`}
                          className="px-4 py-2.5 bg-stone-900 hover:bg-amber-950 text-white text-xs font-medium rounded-xl shadow-xs transition duration-200 shrink-0 cursor-pointer"
                        >
                          Pesan Suite
                        </Link>
                      );
                    })() : (
                      <button
                        type="button"
                        disabled
                        aria-label={`Kamar ${room.name} saat ini sudah penuh`}
                        className="px-4 py-2.5 bg-stone-100 text-stone-400 text-xs font-medium rounded-xl cursor-not-allowed shrink-0"
                        title="Kamar sudah penuh"
                      >
                        Penuh
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Spacious Horizontal List View */
        <div className="space-y-6">
          {safeRoomTypes.map((room, idx) => {
            const availableSlots = room.available_slots !== undefined 
              ? room.available_slots 
              : (room.available_count !== undefined 
                ? room.available_count 
                : (room.available_rooms_count !== undefined 
                  ? room.available_rooms_count 
                  : (room.is_available === false ? 0 : 1)));
            const isAvailable = availableSlots > 0 && room.is_available !== false;
            const pricePerNight = Number(room.base_price_per_night) || 0;
            const estimatedTotal = pricePerNight * nights;

            return (
              <div
                key={room.id}
                className="room-card bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-lg transition duration-300 flex flex-col lg:flex-row group"
              >
                {/* Room Image */}
                <div className="room-photo-wrap lg:w-2/5 relative h-64 lg:h-auto bg-stone-900 overflow-hidden shrink-0">
                  <RoomImage
                    src={room.image_url || room.featured_image}
                    alt={room.name}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    className={`room-photo w-full h-full object-cover transition duration-700 ${
                      !isAvailable
                        ? 'filter blur-[2px] opacity-75'
                        : 'group-hover:scale-105'
                    }`}
                  />

                  {!isAvailable && (
                    <div className="availability-label absolute inset-0 bg-stone-950/60 backdrop-blur-[1px] flex items-center justify-center p-4">
                      <span className="px-4 py-2 bg-rose-700 text-white font-medium text-xs rounded-lg shadow-sm">
                        Kamar Penuh
                      </span>
                    </div>
                  )}

                  <div className="absolute top-4 left-4 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-amber-200 flex items-center space-x-1.5 shadow-xs">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>Luxury Suite</span>
                  </div>
                  <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs text-stone-800 text-xs font-medium px-2.5 py-1 rounded-lg shadow-xs">
                    {formatRoomSize(room)}
                  </div>
                </div>

                {/* Room Content */}
                <div className="p-6 sm:p-8 lg:w-3/5 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h3 className="font-serif text-2xl font-normal text-stone-900 group-hover:text-amber-950 transition">
                        {room.name}
                      </h3>
                      <span
                        className={`text-xs font-medium px-3 py-1 rounded-full border ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {isAvailable
                          ? `Tersedia ${availableSlots} Kamar`
                          : 'Penuh (Sold Out)'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
                      {room.description}
                    </p>

                    {/* Room Attributes */}
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-700">
                      <span className="bg-stone-50 border border-stone-200/60 px-3 py-1.5 rounded-lg font-medium">
                        🛏️ {room.bed_type}
                      </span>
                      <span className="bg-stone-50 border border-stone-200/60 px-3 py-1.5 rounded-lg font-medium">
                        👥 Max {formatRoomCapacity(room)}
                      </span>
                      <span className="bg-stone-50 border border-stone-200/60 px-3 py-1.5 rounded-lg font-medium">
                        📐 {formatRoomSize(room)}
                      </span>
                    </div>

                    {/* Amenities Checklist */}
                    {room.amenities && room.amenities.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap gap-2">
                        {room.amenities.map((amenity) => (
                          <span
                            key={amenity.id}
                            className="text-xs text-stone-600 bg-stone-50 border border-stone-200/60 px-2.5 py-1 rounded-lg flex items-center space-x-1"
                          >
                            <Check className="w-3 h-3 text-amber-700" />
                            <span>{amenity.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pricing and Book Button */}
                  <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <div className="text-xs text-stone-500 font-light">
                        Harga Kamar / Malam
                      </div>
                      <div className="flex items-baseline space-x-2">
                        <span className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
                          {formatRupiah(room.base_price_per_night)}
                        </span>
                        <span className="text-xs text-stone-500 font-light">/ malam</span>
                      </div>
                      {nights > 1 && (
                        <div className="text-xs font-medium text-amber-950 mt-1">
                          Estimasi {nights} malam: {formatRupiah(estimatedTotal)} (belum termasuk tax/add-on)
                        </div>
                      )}
                    </div>

                    {isAvailable ? (() => {
                      const bookingUrl = `/book/${room.id}?check_in=${checkIn}&check_out=${checkOut}&adults=${adults}&children=${children}`;
                      const targetUrl = isAuthenticated ? bookingUrl : `/login?redirect=${encodeURIComponent(bookingUrl)}`;
                      return (
                        <Link
                          to={targetUrl}
                          aria-label={`Pilih dan pesan kamar ${room.name} dengan tarif ${formatRupiah(room.base_price_per_night)} per malam`}
                          className="px-6 py-3.5 bg-stone-900 hover:bg-amber-950 text-white font-medium text-xs rounded-xl shadow-xs transition duration-200 flex items-center justify-center space-x-2 self-stretch sm:self-auto cursor-pointer"
                        >
                          <span>Pilih & Pesan Suite</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      );
                    })() : (
                      <button
                        type="button"
                        disabled
                        aria-label={`Kamar ${room.name} saat ini sudah penuh`}
                        className="px-6 py-3.5 bg-stone-100 text-stone-400 font-medium text-xs rounded-xl transition flex items-center justify-center space-x-2 self-stretch sm:self-auto cursor-not-allowed"
                        title="Kamar sudah penuh"
                      >
                        <span>Kamar Penuh</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
