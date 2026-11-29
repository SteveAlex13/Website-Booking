import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatRupiah } from '../../utils/format';
import { Plus, Edit2, Trash2, Coffee, Check, Sparkles, AlertCircle } from 'lucide-react';

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExtra, setEditingExtra] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [priceType, setPriceType] = useState('per_stay'); // 'per_stay' | 'per_night'
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [extraToDelete, setExtraToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExtras = async () => {
    setLoading(true);
    try {
      const res = await adminService.getExtraServices();
      const rawData = res?.data ?? res;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
      setExtras(list);
    } catch (err) {
      toast.error('Gagal memuat daftar layanan tambahan.');
      setExtras([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExtras();
  }, []);

  const openCreateModal = () => {
    setEditingExtra(null);
    setName('');
    setDescription('');
    setPrice('');
    setPriceType('per_stay');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingExtra(item);
    setName(item.name || '');
    setDescription(item.description || '');
    setPrice(item.price || '');
    setPriceType(item.price_type === 'per_night' ? 'per_night' : 'per_stay');
    setIsActive(Boolean(item.is_active));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description?.trim() || '',
        price: Number(price),
        price_type: priceType,
        is_active: Boolean(isActive),
      };

      if (editingExtra) {
        await adminService.updateExtraService(editingExtra.id, payload);
        toast.success(`Layanan tambahan "${name}" berhasil diperbarui!`);
      } else {
        await adminService.createExtraService(payload);
        toast.success(`Layanan tambahan "${name}" berhasil ditambahkan!`);
      }

      setIsModalOpen(false);
      fetchExtras();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan layanan tambahan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!extraToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteExtraService(extraToDelete.id);
      toast.success(`Layanan tambahan "${extraToDelete.name}" berhasil dihapus.`);
      setDeleteModalOpen(false);
      setExtraToDelete(null);
      fetchExtras();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus layanan tambahan.');
    } finally {
      setDeleting(false);
    }
  };

  const safeExtras = Array.isArray(extras) ? extras : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60 inline-block mb-2">
            Katalog Layanan & Add-Ons
          </span>
          <h1 className="font-serif text-2xl font-bold text-charcoal tracking-tight">
            Layanan Tambahan (Add-Ons)
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Kelola pengalaman eksklusif hotel seperti Floating Breakfast, Airport Transfer VIP, Spa, dan Extra Bed.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-charcoal hover:bg-stone-800 text-ivory text-xs font-semibold rounded-xl shadow-xs transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Tambah Add-On Baru</span>
        </button>
      </div>

      {/* Grid of Extra Services */}
      {loading ? (
        <div className="py-24 text-center text-stone-500 bg-white rounded-2xl border border-stone-200/80">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-charcoal border-t-transparent mx-auto mb-3"></div>
          <p className="text-xs font-medium">Memuat katalog layanan add-on...</p>
        </div>
      ) : safeExtras.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-dashed border-stone-300 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <Coffee className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-base font-semibold text-charcoal">Belum ada layanan add-on</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Tambahkan pengalaman tambahan yang dapat dipilih tamu saat melakukan reservasi kamar hotel.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-charcoal hover:bg-stone-800 text-ivory text-xs font-medium rounded-xl transition cursor-pointer mt-2"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Tambah Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {safeExtras.map((extra) => (
            <div
              key={extra.id}
              className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs hover:border-stone-300 hover:shadow-sm transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-100 flex items-center justify-center font-bold">
                    <Coffee className="w-5 h-5" />
                  </div>
                  <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition">
                    <button
                      onClick={() => openEditModal(extra)}
                      className="p-1.5 text-stone-400 hover:text-stone-800 rounded-lg hover:bg-stone-100 transition cursor-pointer"
                      title="Edit Layanan"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setExtraToDelete(extra);
                        setDeleteModalOpen(true);
                      }}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Hapus Layanan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif font-bold text-charcoal text-base leading-snug">
                    {extra.name}
                  </h3>
                  <span
                    className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      extra.is_active
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-stone-100 text-stone-600 border border-stone-200'
                    }`}
                  >
                    {extra.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <p className="text-xs text-stone-500 mt-2 line-clamp-3 leading-relaxed">
                  {extra.description || 'Tidak ada deskripsi rinci untuk layanan ini.'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between">
                <span className="text-[11px] text-stone-400 font-medium">
                  {extra.price_type === 'per_night' ? 'Per Malam Inap' : 'Per Reservasi (Flat)'}
                </span>
                <span className="text-sm font-semibold text-charcoal font-sans">
                  {formatRupiah(extra.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-charcoal">
                  {editingExtra ? 'Edit Layanan Add-On' : 'Tambah Layanan Add-On'}
                </h3>
                <p className="text-xs text-stone-500">
                  {editingExtra ? 'Perbarui informasi layanan add-on' : 'Daftarkan layanan baru yang dapat dipesan tamu'}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 flex items-center justify-center transition cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Layanan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Floating Breakfast in Pool"
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Harga Add-On (Rp) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="350000"
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:outline-none transition font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Model Perhitungan Tarif <span className="text-rose-500">*</span>
                </label>
                <select
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:outline-none transition cursor-pointer"
                >
                  <option value="per_stay">Per Masa Inap (Flat Sekali Bayar)</option>
                  <option value="per_night">Per Malam Inap (Dikalikan Jumlah Malam)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Deskripsi Layanan
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan detail fasilitas atau pengalaman yang didapatkan tamu..."
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:outline-none transition"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="activeToggle"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500 cursor-pointer w-4 h-4"
                />
                <label htmlFor="activeToggle" className="text-xs font-medium text-stone-700 cursor-pointer">
                  Aktif dan dapat dipilih oleh tamu saat reservasi kamar
                </label>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-ivory bg-charcoal hover:bg-stone-800 transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        type="danger"
        title="Hapus Layanan Add-On?"
        message={`Apakah Anda yakin ingin menghapus layanan "${extraToDelete?.name}"? Reservasi sebelumnya yang telah memesan layanan ini tetap tercatat.`}
        confirmText="Hapus Layanan"
        cancelText="Batal"
      />
    </div>
  );
}
