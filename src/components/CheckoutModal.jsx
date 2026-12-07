import React, { useState } from 'react';
import { X, QrCode, Landmark, Copy, Check, MessageCircle, Loader2, Upload, FileImage } from 'lucide-react';
import { postAction } from '../api';

const formatRp = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(num || 0));

export default function CheckoutModal({ cart, pengaturan, onClose, onClearCart }) {
  const [step, setStep] = useState('form'); // 'form' | 'payment'
  const [metode, setMetode] = useState('QRIS'); // 'QRIS' | 'Transfer Bank'
  const [nama, setNama] = useState('');
  const [wa, setWa] = useState('');
  const [alamat, setAlamat] = useState('');
  const [catatanDesain, setCatatanDesain] = useState('');

  // State upload desain custom client ke Google Drive
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [designError, setDesignError] = useState('');
  const [designLink, setDesignLink] = useState('');
  const [designFileName, setDesignFileName] = useState('');

  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [copied, setCopied] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);

  const ringkasanItem = cart
    .map(
      (item) =>
        `${item.nama} (${item.ukuran})${
          item.nameset ? ` [Name: ${item.nameset.toUpperCase()} #${item.nomor || '-'}]` : ''
        } x${item.qty}`
    )
    .join(', ');

  const detailItemLengkap = catatanDesain.trim()
    ? `${ringkasanItem} | Catatan Desain: ${catatanDesain.trim()}`
    : ringkasanItem;

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(String(text));
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleDesignUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDesignError('');
    if (!file.type.startsWith('image/')) {
      setDesignError('Pilih file gambar referensi desain (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDesignError('Ukuran file maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || '').split(',')[1];
      if (!base64) {
        setDesignError('Gagal membaca file gambar.');
        return;
      }

      setUploadingDesign(true);
      try {
        const res = await postAction({
          action: 'upload_design',
          nama_pemesan: nama.trim() || 'client',
          fileName: file.name,
          mimeType: file.type,
          base64,
        });

        if (res.status === 'success') {
          setDesignLink(res.view_url || res.url || '');
          setDesignFileName(file.name);
        } else {
          setDesignError(res.message || 'Gagal upload referensi desain ke Google Drive.');
        }
      } catch {
        setDesignError('Terjadi kesalahan saat mengupload file.');
      } finally {
        setUploadingDesign(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !wa.trim() || !alamat.trim() || uploadingDesign) return;
    setLoading(true);
    try {
      const res = await postAction({
        action: 'create_order',
        nama_pemesan: nama.trim(),
        no_wa: wa.trim(),
        alamat: alamat.trim(),
        detail_item: detailItemLengkap,
        subtotal,
        metode_bayar: metode,
        link_desain: designLink,
      });

      if (res.status === 'success') {
        setOrderResult(res);
        setStep('payment');
        onClearCart();
      } else {
        alert('Gagal membuat pesanan. Silakan coba lagi.');
      }
    } catch {
      alert('Terjadi gangguan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConfirm = () => {
    const adminWa = String(pengaturan?.no_wa_admin || '6281234567890').replace(/\D/g, '');
    const pesanLines = [
      `Halo *Reikon Apparel*, saya mau konfirmasi pembayaran pesanan:`,
      `• ID Order: *${orderResult.order_id}*`,
      `• Nama: ${nama}`,
      `• Item: ${ringkasanItem}`,
    ];

    if (catatanDesain.trim()) {
      pesanLines.push(`• Catatan Desain: ${catatanDesain.trim()}`);
    }
    if (designLink) {
      pesanLines.push(`• Referensi Desain: ${designLink}`);
    }

    pesanLines.push(
      `• Metode: *${metode}*`,
      `• Subtotal: ${formatRp(subtotal)}`,
      `• Kode Unik: *+${orderResult.kode_unik}*`,
      `• *Total Bayar: ${formatRp(orderResult.total_bayar)}*`,
      `• Alamat Kirim: ${alamat}`,
      `\n(Bukti bayar saya lampirkan di chat ini)`
    );

    window.open(`https://wa.me/${adminWa}?text=${encodeURIComponent(pesanLines.join('\n'))}`, '_blank');
  };

  const validQrisUrl =
    typeof pengaturan?.qris_url === 'string' && pengaturan.qris_url.startsWith('http')
      ? pengaturan.qris_url
      : '';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white text-slate-900 shadow-2xl">
        {/* Header Modal */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#162A56] px-5 py-4 text-white">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
              Reikon Apparel Checkout
            </p>
            <h3 className="text-lg font-bold">
              {step === 'form' ? 'Data Pemesan & Pembayaran' : 'Instruksi Pembayaran'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 hover:bg-white/20 transition"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleSubmitOrder} className="p-5 space-y-4">
            <div className="rounded-xl bg-slate-100 p-3.5 text-sm">
              <div className="flex justify-between text-slate-600 mb-1">
                <span>Jumlah Item</span>
                <span className="font-medium">{cart.reduce((a, b) => a + b.qty, 0)} pcs</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-slate-800">Subtotal Produk</span>
                <span className="text-lg font-extrabold text-[#162A56]">{formatRp(subtotal)}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                *Kode unik 3 digit otomatis ditambahkan saat pesanan dibuat untuk mempercepat pengecekan pembayaran.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Nama Lengkap / Nama Tim
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Raka / Tim Futsal Maju"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#162A56] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Nomor WhatsApp Aktif
              </label>
              <input
                type="tel"
                required
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#162A56] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Alamat Lengkap Pengiriman
              </label>
              <textarea
                rows={2}
                required
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Jalan, nomor rumah, kecamatan, kota..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#162A56] focus:outline-none"
              />
            </div>

            {/* Request Desain Custom (Opsional) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
              <div>
                <label className="block text-sm font-semibold text-slate-800">
                  Request Desain Sendiri / Logo Tim (Opsional)
                </label>
                <p className="text-xs text-slate-500">
                  Unggah sketsa, referensi motif, atau logo tim jika ingin custom desain.
                </p>
              </div>

              <input
                type="text"
                value={catatanDesain}
                onChange={(e) => setCatatanDesain(e.target.value)}
                placeholder="Catatan posisi logo, warna kerah, atau motif..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#162A56] focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#162A56] bg-white hover:bg-sky-50 px-3.5 py-2 text-xs font-bold text-[#162A56] cursor-pointer transition">
                  {uploadingDesign ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{uploadingDesign ? 'Mengupload ke Drive...' : 'Upload Referensi Desain'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDesignUpload}
                    disabled={uploadingDesign}
                    className="hidden"
                  />
                </label>

                {designLink && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 max-w-full">
                    <FileImage className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-[160px]">{designFileName || 'Desain terunggah'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setDesignLink('');
                        setDesignFileName('');
                      }}
                      className="text-red-600 hover:underline ml-1"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              {designError && <p className="text-xs font-semibold text-red-600">{designError}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Pilih Metode Pembayaran (Kode Unik)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMetode('QRIS')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 p-3 text-sm font-bold transition ${
                    metode === 'QRIS'
                      ? 'border-[#162A56] bg-sky-50 text-[#162A56]'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  QRIS All Payment
                </button>
                <button
                  type="button"
                  onClick={() => setMetode('Transfer Bank')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 p-3 text-sm font-bold transition ${
                    metode === 'Transfer Bank'
                      ? 'border-[#162A56] bg-sky-50 text-[#162A56]'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Landmark className="w-4 h-4" />
                  Transfer Bank
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || uploadingDesign}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-[#162A56] font-extrabold py-3.5 text-sm shadow-md transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Memproses Kode Unik...' : 'Lanjut & Generate Kode Unik'}
            </button>
          </form>
        ) : (
          <div className="p-5 space-y-4">
            <div className="rounded-2xl bg-[#162A56] text-white p-4">
              <div className="flex items-center justify-between text-xs text-sky-200 mb-1">
                <span>Order ID: {orderResult.order_id}</span>
                <span className="rounded-full bg-yellow-400 text-[#162A56] font-bold px-2.5 py-0.5">
                  Kode Unik +{orderResult.kode_unik}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-2">Total Bayar (Wajib Pas Hingga 3 Digit):</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-2xl font-black text-yellow-300">
                  {formatRp(orderResult.total_bayar)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(orderResult.total_bayar, 'nominal')}
                  className="flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold"
                >
                  {copied === 'nominal' ? (
                    <Check className="w-3.5 h-3.5 text-green-300" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied === 'nominal' ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </div>

            {metode === 'QRIS' ? (
              <div className="rounded-2xl border border-slate-200 p-4 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">Scan QRIS Reikon Apparel</p>
                {validQrisUrl ? (
                  <img
                    src={validQrisUrl}
                    alt="QRIS Reikon Apparel"
                    className="mx-auto max-h-60 w-auto rounded-xl border border-slate-200 object-contain"
                  />
                ) : (
                  <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500 p-4">
                    Isi link gambar QRIS pada tab Pengaturan di Google Sheets
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  Pastikan nominal pembayaran tepat <b>{formatRp(orderResult.total_bayar)}</b>.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Rekening Tujuan</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {pengaturan?.rekening_bank || 'BCA 1234567890 a.n Reikon Apparel'}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(pengaturan?.rekening_bank || '1234567890', 'rek')}
                    className="flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {copied === 'rek' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Salin
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleWhatsAppConfirm}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 text-sm shadow-md transition"
            >
              <MessageCircle className="w-5 h-5" />
              Konfirmasi & Kirim Bukti ke WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}