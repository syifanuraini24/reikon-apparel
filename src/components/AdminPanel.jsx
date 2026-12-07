import React, { useEffect, useState } from 'react';
import { Lock, Plus, Trash2, Edit3, RefreshCw, ArrowLeft, PackageCheck } from 'lucide-react';
import { fetchOrders, postAction } from '../api';

const formatRp = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(num || 0));

const emptyForm = {
  id: '',
  nama: '',
  kategori: 'Sepak Bola',
  bahan: 'Dry-Fit Milano 165 GSM',
  harga: 155000,
  warna_utama: '#162A56',
  warna_aksen: '#FACC15',
  gambar_url: '',
  stok: 'Tersedia',
};

export default function AdminPanel({ produk, onReloadProducts, onClose }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [checkingPin, setCheckingPin] = useState(false);

  const [tab, setTab] = useState('produk'); // 'produk' | 'pesanan'
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setCheckingPin(true);
    setPinError('');
    try {
      const res = await postAction({ action: 'verify_admin', pin });
      if (res.status === 'success') {
        setUnlocked(true);
      } else {
        setPinError(res.message || 'PIN salah');
      }
    } catch {
      setPinError('Gagal verifikasi PIN');
    } finally {
      setCheckingPin(false);
    }
  };

  const loadOrdersList = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetchOrders();
      if (res.status === 'success') setOrders(res.orders || []);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (unlocked && tab === 'pesanan') {
      loadOrdersList();
    }
  }, [unlocked, tab]);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await postAction({ action: 'save_product', product: form });
      if (res.status === 'success') {
        setForm(emptyForm);
        await onReloadProducts();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (item) => {
    setForm({
      id: item.id,
      nama: item.nama,
      kategori: item.kategori || 'Sepak Bola',
      bahan: item.bahan || 'Dry-Fit Milano 165 GSM',
      harga: item.harga,
      warna_utama: item.warna_utama || '#162A56',
      warna_aksen: item.warna_aksen || '#FACC15',
      gambar_url: item.gambar_url || '',
      stok: item.stok || 'Tersedia',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus produk ini dari katalog?')) return;
    setSaving(true);
    try {
      await postAction({ action: 'delete_product', id });
      await onReloadProducts();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12">
      <div className="bg-[#162A56] text-white px-4 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-yellow-300" />
          <span className="font-bold text-sm sm:text-base">Admin Reikon Apparel</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Ke Halaman Toko
        </button>
      </div>

      {!unlocked ? (
        <div className="max-w-sm mx-auto mt-14 px-4">
          <form onSubmit={handleLogin} className="rounded-2xl bg-white p-6 shadow-md space-y-4">
            <h2 className="text-lg font-extrabold text-[#162A56]">Masuk Panel Admin</h2>
            <p className="text-xs text-slate-500">
              Masukkan PIN admin yang tersimpan di tab <b>Pengaturan</b> Google Sheets.
            </p>
            <input
              type="password"
              inputMode="numeric"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Masukkan PIN (default: 123456)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#162A56] focus:outline-none"
            />
            {pinError && <p className="text-xs font-semibold text-red-600">{pinError}</p>}
            <button
              type="submit"
              disabled={checkingPin}
              className="w-full rounded-xl bg-[#162A56] hover:bg-[#1E3A70] text-white font-bold py-3 text-sm transition"
            >
              {checkingPin ? 'Memeriksa...' : 'Buka Panel Admin'}
            </button>
          </form>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
          {/* Switcher Tab */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setTab('produk')}
              className={`rounded-lg py-2.5 text-xs sm:text-sm font-bold transition ${
                tab === 'produk' ? 'bg-[#162A56] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Kelola Katalog ({produk.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('pesanan')}
              className={`rounded-lg py-2.5 text-xs sm:text-sm font-bold transition ${
                tab === 'pesanan' ? 'bg-[#162A56] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Pesanan & Kode Unik
            </button>
          </div>

          {tab === 'produk' ? (
            <>
              {/* Form Tambah / Edit */}
              <form onSubmit={handleSaveProduct} className="rounded-2xl bg-white p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-[#162A56]">
                    {form.id ? `Edit Produk (${form.id})` : 'Tambah Jersey Baru'}
                  </h3>
                  {form.id && (
                    <button
                      type="button"
                      onClick={() => setForm(emptyForm)}
                      className="text-xs text-slate-500 underline"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Jersey</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      placeholder="Reikon Away Sky"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.harga}
                      onChange={(e) => setForm({ ...form, harga: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                    <select
                      value={form.kategori}
                      onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option>Sepak Bola</option>
                      <option>Badminton & Padel</option>
                      <option>Kerah Klasik</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bahan Kain</label>
                    <input
                      type="text"
                      value={form.bahan}
                      onChange={(e) => setForm({ ...form, bahan: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">URL Gambar (Opsional)</label>
                    <input
                      type="url"
                      value={form.gambar_url}
                      onChange={(e) => setForm({ ...form, gambar_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Warna Utama</label>
                      <input
                        type="color"
                        value={form.warna_utama}
                        onChange={(e) => setForm({ ...form, warna_utama: e.target.value })}
                        className="h-9 w-full rounded-lg cursor-pointer"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Warna Aksen</label>
                      <input
                        type="color"
                        value={form.warna_aksen}
                        onChange={(e) => setForm({ ...form, warna_aksen: e.target.value })}
                        className="h-9 w-full rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-[#162A56] hover:bg-[#1E3A70] text-white font-bold px-5 py-2.5 text-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : form.id ? 'Simpan Perubahan' : 'Tambah ke Katalog'}
                </button>
              </form>

              {/* Daftar Produk */}
              <div className="space-y-2.5">
                {produk.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{item.nama}</p>
                      <p className="text-xs text-slate-500">
                        {item.kategori} • {item.bahan} • <b className="text-[#162A56]">{formatRp(item.harga)}</b>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditClick(item)}
                        className="rounded-lg bg-slate-100 hover:bg-slate-200 p-2 text-slate-700"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg bg-red-50 hover:bg-red-100 p-2 text-red-600"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[#162A56]" />
                  Cocokkan nominal transfer/QRIS dengan kolom Total Bayar
                </span>
                <button
                  type="button"
                  onClick={loadOrdersList}
                  className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#162A56] shadow-2xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
                  {loadingOrders ? 'Memuat pesanan...' : 'Belum ada pesanan masuk.'}
                </div>
              ) : (
                orders.map((ord, idx) => (
                  <div key={ord.order_id || idx} className="rounded-2xl bg-white p-4 shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#162A56]">{ord.order_id}</span>
                      <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
                        {ord.metode_bayar} • Kode +{ord.kode_unik}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {ord.nama_pemesan} <span className="font-normal text-xs text-slate-500">({ord.no_wa})</span>
                    </p>
                    <p className="text-xs text-slate-600">{ord.detail_item}</p>
                    <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">{ord.tanggal}</span>
                      <span className="text-sm font-black text-emerald-700">
                        {formatRp(ord.total_bayar)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}