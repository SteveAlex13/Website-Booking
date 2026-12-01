import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { paymentService } from "../../services/paymentService";
import api from "../../services/api";
import {
  formatRupiah,
  formatDate,
  formatCheckoutTime,
  BOOKING_STATUS_CONFIG,
} from "../../utils/format";
import InvoiceModal from "../../components/common/InvoiceModal";
import QrisDownloadModal from "../../components/common/QrisDownloadModal";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  Hotel,
  Calendar,
  Banknote,
  FileText,
  QrCode,
  Download,
  Sparkles,
  Coffee,
  Tag,
  Info,
} from "lucide-react";

export default function PaymentResultPage() {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [qrisModalOpen, setQrisModalOpen] = useState(false);

  const fetchPayment = async () => {
    try {
      try {
        await paymentService.checkStatus(paymentId);
      } catch (e) {
        console.warn("Check midtrans status background notice:", e);
      }

      const res = await paymentService.getPayment(paymentId);
      const paymentData = res.data || res;
      if (paymentData && (paymentData.id || paymentData.order_id)) {
        setPayment(paymentData);
      } else {
        setError("Data pembayaran tidak ditemukan.");
      }
    } catch (err) {
      console.error("Fetch payment error:", err);
      setError(
        err.response?.data?.message || "Gagal memuat status pembayaran.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayment();
  }, [paymentId]);

  // Hold Countdown Timer (Section 5, Step 2: "Show the timer to the customer: Room held for you. Complete payment within 13:00")
  useEffect(() => {
    if (
      !payment ||
      payment.status === "PAID" ||
      payment.payment_type === "cash"
    ) {
      setTimeLeft("");
      return;
    }

    const expireAt = payment.expired_at || payment.booking?.expires_at;
    if (!expireAt) return;

    const targetTime = new Date(expireAt).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft("00:00");
        return;
      }

      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      setTimeLeft(
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
      );
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [payment]);

  const handleCheckStatus = async () => {
    setRefreshing(true);
    try {
      await paymentService.checkStatus(paymentId);
      await fetchPayment();
    } catch (err) {
      console.error(err);
      setRefreshing(false);
    }
  };

  // Development sandbox helper: simulate instant settlement
  const handleSimulatePayment = async () => {
    if (!payment) return;
    setSimulating(true);
    try {
      await api.post("/webhooks/midtrans", {
        order_id: payment.order_id,
        status_code: "200",
        gross_amount: Math.round(payment.gross_amount).toFixed(2),
        signature_key: "SIMULATED_SIGNATURE",
        transaction_status: "settlement",
        payment_type: "qris",
        transaction_id: "SIM-" + Date.now(),
      });
      await fetchPayment();
    } catch (err) {
      alert("Simulasi gagal: " + (err.response?.data?.message || err.message));
    } finally {
      setSimulating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-600 border-t-transparent mx-auto"></div>
        <p className="text-slate-500 text-xs mt-3">
          Memeriksa status transaksi pembayaran hotel...
        </p>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center">
        <p className="text-rose-600 font-bold">
          {error || "Data pembayaran tidak ditemukan."}
        </p>
      </div>
    );
  }

  const isPaid = payment.status === "PAID";
  // Resolve the related booking before deriving any status from it.
  // Referencing `booking` before its declaration causes a TDZ ReferenceError
  // and leaves the payment result page completely blank.
  const booking = payment.booking;
  const extraItems = booking?.extra_items || booking?.extraItems || [];
  const discountAmount = Number(booking?.discount_amount || 0);
  const discountCode = booking?.discount_code || "";
  const isPaidNoSlot =
    payment.status === "PAID_NO_SLOT" || booking?.status === "PAID_NO_SLOT";
  const isExpired =
    payment.status === "EXPIRED" || booking?.status === "EXPIRED";
  const isCash =
    payment.payment_type === "cash" ||
    String(payment.order_id || "").startsWith("CASH-");
  const statusCfg =
    BOOKING_STATUS_CONFIG[booking?.status] ||
    BOOKING_STATUS_CONFIG.PENDING_PAYMENT;
  const roomName =
    booking?.room_type?.name || booking?.service_name || "Luxury Suite";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center space-y-6">
        {/* Status Icon */}
        <div className="flex justify-center">
          {isPaidNoSlot ? (
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 shadow-inner">
              <AlertTriangle className="w-10 h-10" />
            </div>
          ) : isExpired ? (
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shadow-inner">
              <Clock className="w-10 h-10" />
            </div>
          ) : isCash ? (
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <Banknote className="w-10 h-10" />
            </div>
          ) : isPaid ? (
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
              <Clock className="w-10 h-10" />
            </div>
          )}
        </div>

        {/* Status Heading */}
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {isPaidNoSlot
              ? "Pembayaran Diterima - Kamar Terisi Penuh"
              : isExpired
                ? "Batas Waktu Pembayaran Habis"
                : isCash
                  ? "Reservasi Berhasil Dikonfirmasi!"
                  : isPaid
                    ? "Pembayaran Berhasil Diverifikasi!"
                    : "Menunggu Konfirmasi Pembayaran"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {isPaidNoSlot
              ? "Pembayaran Anda masuk setelah batas waktu hold habis dan kamar telah terisi penuh oleh tamu lain."
              : isExpired
                ? "Hold kamar telah kedaluwarsa dan kamar telah dilepaskan kembali. Tidak ada dana yang ditarik."
                : isCash
                  ? "Pilihan Pembayaran: Bayar di Tempat. Silakan lakukan pelunasan di meja Front Desk saat Check-In."
                  : isPaid
                    ? "Terima kasih, reservasi kamar suite Anda telah resmi dikonfirmasi dan diamankan."
                    : "Kamar ditahan sementara untuk Anda. Silakan selesaikan pembayaran sebelum batas waktu berakhir."}
          </p>
        </div>

        {/* Section 5, Step 2: Hold Countdown Timer */}
        {!isPaid && !isCash && !isExpired && !isPaidNoSlot && timeLeft && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 max-w-sm mx-auto flex items-center justify-center space-x-3">
            <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
            <div className="text-left">
              <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                Sisa Waktu Pembayaran (Hold)
              </div>
              <div className="text-xl font-black font-mono text-amber-900">
                {timeLeft}
              </div>
            </div>
          </div>
        )}

        {/* Section 7 & 9: PAID_NO_SLOT Refund Guidance */}
        {isPaidNoSlot && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-left flex items-start space-x-3 text-xs text-orange-900">
            <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-orange-950">
                Informasi Pengembalian Dana (100% Refund):
              </p>
              <p className="mt-1 text-[11px] text-orange-800 leading-relaxed">
                Karena dana Anda masuk setelah kamar penuh, sistem kami menandai
                transaksi ini untuk pengembalian dana penuh. Anda tidak akan
                dirugikan. Tim keuangan resort kami akan segera memproses refund
                dana Anda sesuai instruksi pembayaran Midtrans atau Anda dapat
                menghubungi concierge resort kami.
              </p>
            </div>
          </div>
        )}

        {/* Cash Notice Box */}
        {isCash && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-left flex items-start space-x-3 text-xs text-emerald-900">
            <Hotel className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-950">
                Petunjuk Bayar di Tempat (Front Desk):
              </p>
              <ul className="list-disc list-inside mt-1 space-y-1 text-[11px] text-emerald-800">
                <li>
                  Tunjukkan Kode Reservasi{" "}
                  <strong>{booking?.booking_code}</strong> ke staf resepsionis
                  saat kedatangan.
                </li>
                <li>
                  Siapkan pembayaran pas sebesar{" "}
                  <strong>{formatRupiah(payment.gross_amount)}</strong> saat
                  proses Check-In.
                </li>
                <li>
                  Staf kami akan segera menyerahkan kartu kunci kamar dan struk
                  bukti pembayaran lunas.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Receipt Box */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-left space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Kode Reservasi:</span>
            <span className="font-mono font-bold text-slate-900">
              {booking?.booking_code}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">
              {isCash ? "ID Referensi Bayar di Tempat:" : "Order ID Midtrans:"}
            </span>
            <span className="font-mono text-slate-700">{payment.order_id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Metode Pembayaran:</span>
            <span className="font-bold text-slate-900">
              {isCash
                ? "💵 Bayar di Tempat (Front Desk)"
                : `💳 Online Midtrans (${payment.payment_type?.toUpperCase() || "QRIS/VA"})`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tipe Suite:</span>
            <span className="font-bold text-slate-900">{roomName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Periode Menginap:</span>
            <span className="font-bold text-slate-900 text-right">
              {formatDate(booking?.check_in_date)} (14:00) -{" "}
              {formatCheckoutTime(
                booking?.check_out_date,
                booking?.checked_out_at,
              )}
              <span className="block text-[11px] text-amber-700 font-semibold">
                ({booking?.total_nights || 1} Malam)
              </span>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Status Reservasi:</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
            >
              {statusCfg.label}
            </span>
          </div>

          {/* Layanan Tambahan (Add-On) yang Dipesan */}
          {extraItems.length > 0 && (
            <div className="pt-2.5 pb-1 border-t border-slate-200 space-y-1.5">
              <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                <Coffee className="w-3.5 h-3.5 text-amber-600" />
                <span>Layanan Tambahan (Add-On) Dipesan:</span>
              </span>
              <div className="space-y-1 bg-white p-2.5 rounded-xl border border-slate-200">
                {extraItems.map((item, idx) => {
                  const serviceName =
                    item.name ||
                    item.service_name ||
                    item.extra_service?.name ||
                    "Layanan Tambahan";
                  const priceType =
                    item.extra_service?.price_type || item.pricing_type;
                  const typeLabel =
                    priceType === "per_night"
                      ? `Per Malam x ${booking?.total_nights || 1}`
                      : "Per Menginap";
                  return (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-[11px]"
                    >
                      <span className="text-slate-700 font-medium">
                        &bull; {serviceName}
                        <span className="text-[10px] text-slate-400 ml-1 font-normal">
                          ({typeLabel} &bull; Qty: {item.quantity})
                        </span>
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(
                          item.subtotal || item.price * item.quantity,
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Potongan Diskon Promo */}
          {discountAmount > 0 && (
            <div className="flex justify-between items-center text-emerald-700 font-bold bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
              <span className="flex items-center space-x-1.5 text-xs">
                <Tag className="w-3.5 h-3.5" />
                <span>Potongan Diskon Promo ({discountCode}):</span>
              </span>
              <span className="text-xs font-black">
                -{formatRupiah(discountAmount)}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
            <span className="font-bold text-slate-700">
              {isCash ? "Total yang Harus Dibayar:" : "Total Nominal Lunas:"}
            </span>
            <span className="text-xl font-black text-amber-700">
              {formatRupiah(payment.gross_amount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-2">
          {/* QRIS Download Button for Pending Payment */}
          {!isPaid && !isCash && !isExpired && (
            <button
              type="button"
              onClick={() => setQrisModalOpen(true)}
              className="w-full py-3 px-4 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-700 hover:to-rose-700 text-white font-black rounded-xl shadow-md transition flex items-center justify-center space-x-2 text-xs"
            >
              <QrCode className="w-4 h-4" />
              <span>Tampilkan & Unduh QRIS Pembayaran (PNG)</span>
            </button>
          )}

          {/* Invoice Download Button for Paid / Confirmed Booking */}
          {(isPaid || isCash) && (
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(true)}
              className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 font-black rounded-xl shadow-md transition flex items-center justify-center space-x-2 text-xs border border-slate-800"
            >
              <FileText className="w-4 h-4" />
              <span>Unduh / Cetak Invoice Resmi (PDF)</span>
            </button>
          )}

          {!isPaid && !isCash && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={refreshing}
                onClick={handleCheckStatus}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition flex items-center justify-center space-x-2 text-xs"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
                <span>Cek Status Midtrans</span>
              </button>

              {/* for now showing the payment */}
              {import.meta.env.DEV && (
                <button
                  type="button"
                  disabled={simulating}
                  onClick={handleSimulatePayment}
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow transition flex items-center justify-center space-x-2 text-xs"
                  title="Gunakan ini untuk langsung mengonfirmasi pembayaran di environment pengujian/sandbox"
                >
                  {simulating ? (
                    <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                  ) : (
                    <span>Simulasi Bayar QRIS Berhasil</span>
                  )}
                </button>
              )}
            </div>
          )}

          <Link
            to="/customer/dashboard"
            className="block w-full py-3.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl shadow-md transition text-center text-xs"
          >
            Buka Dashboard Reservasi Saya
          </Link>
        </div>
      </div>

      {/* Invoice Modal */}
      {booking && (
        <InvoiceModal
          isOpen={invoiceModalOpen}
          onClose={() => setInvoiceModalOpen(false)}
          booking={booking}
          payment={payment}
        />
      )}

      {/* QRIS Download Modal */}
      {booking && (
        <QrisDownloadModal
          isOpen={qrisModalOpen}
          onClose={() => setQrisModalOpen(false)}
          booking={booking}
          grossAmount={payment.gross_amount}
        />
      )}
    </div>
  );
}
