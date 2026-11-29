import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { serviceService } from '../../services/serviceService';
import { formatRupiah, formatRoomCapacity, formatRoomSize } from '../../utils/format';
import RoomImage from '../../components/common/RoomImage';
import {
  Hotel,
  Calendar,
  Users,
  Star,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Coffee,
  Waves,
  Wifi,
  Tv,
  Car,
  Utensils,
  Award,
} from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [roomTypes, setRoomTypes] = useState([]);
  const [extraServices, setExtraServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search Bar State
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hotelRes, roomRes, extrasRes] = await Promise.all([
          serviceService.getHotel(),
          serviceService.getRoomTypes({
            check_in: checkIn,
            check_out: checkOut,
            adults,
            children,
          }),
          serviceService.getExtraServices(),
        ]);
        if (hotelRes.data) setHotel(hotelRes.data);
        if (roomRes.data) {
          const typesList = Array.isArray(roomRes.data)
            ? roomRes.data
            : roomRes.data?.room_types || roomRes.data?.data || [];
          setRoomTypes(typesList);
        }
        if (extrasRes.data) {
          const extrasList = Array.isArray(extrasRes.data)
            ? extrasRes.data
            : extrasRes.data?.data || [];
          setExtraServices(extrasList);
        }
      } catch (err) {
        console.error('Error fetching hotel data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(
      `/services?check_in=${checkIn}&check_out=${checkOut}&adults=${adults}&children=${children}`
    );
  };

  const safeRoomTypes = Array.isArray(roomTypes)
    ? roomTypes
    : roomTypes?.room_types || roomTypes?.data || [];

  const nights = Math.max(
    1,
    Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
  );

  return (
    <div className="space-y-24 pb-24 font-sans text-stone-800">
      {/* Cinematic Hero Section */}
      <section className="relative min-h-[82vh] flex items-center justify-center overflow-hidden bg-stone-950 text-white pt-20 pb-28">
        {/* Full-bleed photography with local fallback */}
        <div className="absolute inset-0 z-0 bg-[#111722]">
          <img
            src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=2000&q=85"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/hero-fallback.svg';
            }}
            alt="The Royal Nusantara Resort Panorama"
            className="w-full h-full object-cover scale-105"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/60 to-stone-950/40" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center space-x-3 text-amber-200/90 text-xs tracking-widest uppercase font-medium">
            <span className="w-8 h-[1px] bg-amber-400/60" />
            <span>Nusa Dua · Bali</span>
            <span className="w-8 h-[1px] bg-amber-400/60" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-stone-100 leading-[1.12]">
            Ketenangan Abadi di <span className="italic font-normal text-amber-200">Pesisir Samudra</span>
          </h1>

          <p className="font-light text-stone-300 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            Koleksi suite privat dengan panorama laut lepas Nusa Dua, kolam renang infinity tepi tebing, dan sentuhan pelayanan butler personal 24 jam.
          </p>

          {/* Trust Indicators Strip */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-1 text-xs text-stone-300">
            <div className="flex items-center space-x-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-medium text-stone-100">4.9 / 5.0</span>
              <span className="text-stone-400 font-light">(1.200+ Tamu Terverifikasi)</span>
            </div>
            <div className="hidden sm:inline text-stone-600">&bull;</div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="font-medium text-stone-100">Best Direct Rate Guarantee</span>
            </div>
            <div className="hidden sm:inline text-stone-600">&bull;</div>
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="font-medium text-stone-100">Konfirmasi Waktu-Nyata</span>
            </div>
          </div>

          {/* Unified Compact Search Dock */}
          <div className="pt-6 max-w-4xl mx-auto">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-4 text-stone-800 shadow-xl border border-stone-200/80">
              <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                <div className="text-left px-2">
                  <label htmlFor="home-checkin" className="block text-[11px] font-medium text-stone-500 mb-1">
                    Check-In
                  </label>
                  <div className="relative flex items-center">
                    <Calendar className="w-4 h-4 text-amber-900 absolute left-3 pointer-events-none" />
                    <input
                      id="home-checkin"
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
                      className="w-full pl-9 pr-2.5 py-2.5 bg-stone-50 hover:bg-stone-100/80 border border-stone-200/80 rounded-xl text-xs font-medium text-stone-800 focus:ring-1 focus:ring-amber-800 focus:outline-none transition cursor-pointer"
                      required
                    />
                  </div>
                </div>

                <div className="text-left px-2 sm:border-l sm:border-stone-200/60">
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="home-checkout" className="block text-[11px] font-medium text-stone-500">
                      Check-Out
                    </label>
                    <span className="text-[10px] text-amber-900 font-medium bg-amber-50 px-1.5 py-0.2 rounded">
                      {nights} Malam
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <Calendar className="w-4 h-4 text-amber-900 absolute left-3 pointer-events-none" />
                    <input
                      id="home-checkout"
                      type="date"
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full pl-9 pr-2.5 py-2.5 bg-stone-50 hover:bg-stone-100/80 border border-stone-200/80 rounded-xl text-xs font-medium text-stone-800 focus:ring-1 focus:ring-amber-800 focus:outline-none transition cursor-pointer"
                      required
                    />
                  </div>
                </div>

                <div className="text-left px-2 sm:border-l sm:border-stone-200/60">
                  <label htmlFor="home-guests" className="block text-[11px] font-medium text-stone-500 mb-1">
                    Kamar & Tamu
                  </label>
                  <div className="relative flex items-center">
                    <Users className="w-4 h-4 text-amber-900 absolute left-3 pointer-events-none" />
                    <select
                      id="home-guests"
                      value={`${adults}-${children}`}
                      onChange={(e) => {
                        const [a, c] = e.target.value.split('-').map(Number);
                        setAdults(a);
                        setChildren(c);
                      }}
                      className="w-full pl-9 pr-2.5 py-2.5 bg-stone-50 hover:bg-stone-100/80 border border-stone-200/80 rounded-xl text-xs font-medium text-stone-800 focus:ring-1 focus:ring-amber-800 focus:outline-none transition cursor-pointer"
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

                <div className="px-1 sm:pt-4">
                  <button
                    type="submit"
                    aria-label="Cek ketersediaan kamar hotel"
                    className="w-full py-3 px-5 bg-stone-900 hover:bg-amber-950 text-white font-medium text-xs rounded-xl shadow-xs transition duration-200 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>Cari Kamar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Storytelling Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2">
              <span className="w-6 h-[1px] bg-amber-800" />
              <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-[0.25em]">
                The Sanctuary Experience
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 leading-[1.2]">
              Harmoni Kemewahan & Tradisi Nusantara
            </h2>

            <p className="text-stone-600 text-sm sm:text-base leading-relaxed font-light">
              Tersembunyi di pesisir Nusa Dua yang tenang, The Royal Nusantara merayakan kemurnian lanskap tropis Bali melalui arsitektur kayu jati pilihan, panorama tanpa batas ke samudra Hindia, dan ketenangan yang meremajakan jiwa.
            </p>

            <p className="text-stone-600 text-sm leading-relaxed font-light">
              Mulai dari sarapan apung privat di kolam renang villa Anda, relaksasi spa holistik tradisional, hingga santapan kuliner pesisir segar dari chef berpengalaman kami - setiap detail dirancang dengan cermat untuk menghadirkan pengalaman menginap tak terlupakan.
            </p>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-stone-200">
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 block">100%</span>
                <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold mt-1 block">Beachfront</span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 block">24 Jam</span>
                <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold mt-1 block">Butler Pribadi</span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 block inline-flex items-center gap-1">
                  <span>5.0</span>
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-500 text-amber-500" aria-hidden="true" />
                </span>
                <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold mt-1 block">Standard</span>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Asymmetric Photo Collage */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3] bg-stone-900">
              <img
                src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80"
                alt="Infinity Pool Facing Ocean"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            {/* Overlapping Floating Photo */}
            <div className="hidden sm:block absolute -bottom-6 -left-6 w-1/2 aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-stone-800">
              <img
                src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=600&q=80"
                alt="Tropical Private Lounge"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Suites & Rooms Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-stone-200 pb-6">
          <div>
            <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-[0.25em]">
              Koleksi Kamar & Suite
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900 mt-1">
              Ruang Menginap Eksklusif
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1 max-w-xl">
              Setiap suite dirancang dengan interior kayu jati Nusantara, linen sutra katun Mesir, teras balkon pribadi, dan pemandangan laut lepas.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 hover:text-amber-800 transition group self-start sm:self-auto"
          >
            <span>Semua Tipe Kamar ({safeRoomTypes.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </Link>
        </div>

        {loading ? (
          <div className="py-20 text-center text-stone-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-stone-800 border-t-transparent mx-auto mb-2"></div>
            Memuat katalog kamar...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {safeRoomTypes.slice(0, 3).map((room, idx) => {
              const availableSlots = room.available_slots !== undefined 
                ? room.available_slots 
                : (room.available_count !== undefined 
                  ? room.available_count 
                  : (room.available_rooms_count !== undefined 
                    ? room.available_rooms_count 
                    : (room.is_available === false ? 0 : 1)));
              const isAvailable = availableSlots > 0 && room.is_available !== false;

              return (
              <div
                key={room.id}
                className={`room-card bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group ${
                  !isAvailable ? 'is-unavailable' : ''
                }`}
              >
                {/* Image / Banner */}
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

                  {/* Overlay Label Tidak Tersedia */}
                  {!isAvailable && (
                    <div className="availability-label absolute inset-0 bg-stone-950/60 backdrop-blur-[1px] flex items-center justify-center p-4">
                      <span className="px-3 py-1 bg-rose-700 text-white font-medium text-xs rounded-lg shadow-sm">
                        Kamar Penuh
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3.5 left-3.5 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-amber-200 flex items-center space-x-1.5 shadow-xs">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>
                      {idx === 0
                        ? 'Best Seller'
                        : room.name.toLowerCase().includes('ocean')
                        ? 'Ocean View'
                        : room.name.toLowerCase().includes('pool')
                        ? 'Private Pool'
                        : 'Luxury Suite'}
                    </span>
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

                  {/* Price and CTA */}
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
        )}
      </section>

      {/* Extra Services & Experiences */}
      {extraServices.length > 0 && (
        <section className="bg-stone-100/70 py-20 border-y border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-[0.25em]">
                Kurasi Pengalaman
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
                Layanan Tambahan Mewah
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 font-light">
                Sempurnakan waktu istirahat Anda dengan pilihan layanan eksklusif yang dapat langsung Anda tentukan saat reservasi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {extraServices.map((extra) => (
                <div
                  key={extra.id}
                  className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs flex items-start space-x-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 text-amber-900 flex items-center justify-center shrink-0">
                    <Coffee className="w-5 h-5 text-amber-800" />
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-normal text-stone-900">{extra.name}</h4>
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed font-light">{extra.description}</p>
                    <span className="text-xs font-semibold text-amber-900 mt-2 block">
                      +{formatRupiah(extra.price)} ({extra.price_type === 'per_night' ? 'per malam' : 'per masa inap'})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Guest Reviews & Hospitality Assurance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 sm:p-14 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="space-y-5 max-w-2xl">
            <div className="flex text-amber-400 space-x-1">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal leading-snug text-stone-100">
              &ldquo;Pengalaman menginap paling berkesan, tenang, dan mewah di pesisir Nusa Dua.&rdquo;
            </h3>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
              Proses reservasi sangat cepat dan transparan. Konfirmasi instan, sambutan butler yang sangat hangat, dan saat tiba di suite pemandangan matahari terbenamnya luar biasa indah.
            </p>
            <div className="pt-2 text-xs uppercase tracking-wider font-medium text-amber-300/90">
              &mdash; Budi Santoso &bull; Tamu Presidential Suite
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto shrink-0">
            <Link
              to="/services"
              className="px-8 py-4 bg-white hover:bg-amber-100 text-stone-950 font-semibold text-xs uppercase tracking-[0.16em] rounded-xl shadow-md transition text-center"
            >
              Lihat Pilihan Kamar
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
