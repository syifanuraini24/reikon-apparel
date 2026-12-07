import React, { useEffect, useState } from 'react';
import { ShoppingBag, Sparkles, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';
import { fetchInitData } from './api';
import CheckoutModal from './components/CheckoutModal';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';

const DEFAULT_PRODUCTS = [
  {
    id: 'PRD-01',
    nama: 'Reikon Home Royal Navy',
    kategori: 'Sepak Bola',
    bahan: 'Dry-Fit Milano 165 GSM',
    harga: 155000,
    warna_utama: '#162A56',
    warna_aksen: '#FACC15',
    gambar_url: '',
    stok: 'Tersedia',
  },
  {
    id: 'PRD-02',
    nama: 'Reikon Court Sky Velocity',
    kategori: 'Badminton & Padel',
    bahan: 'Drifit Benzema Adem',
    harga: 145000,
    warna_utama: '#1E3A70',
    warna_aksen: '#38BDF8',
    gambar_url: '',
    stok: 'Tersedia',
  },
  {
    id: 'PRD-03',
    nama: 'Reikon Polo Classic Gold',
    kategori: 'Kerah Klasik',
    bahan: 'Lacoste Pique Sport',
    harga: 175000,
    warna_utama: '#13274F',
    warna_aksen: '#FACC15',
    gambar_url: '',
    stok: 'Tersedia',
  },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const CATEGORIES = ['Semua', 'Sepak Bola', 'Badminton & Padel', 'Kerah Klasik'];

const formatRp = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(num || 0));

function JerseyArt({ mainColor = '#162A56', accentColor = '#FACC15', imageUrl = '', nameText = '', numberText = '' }) {
  if (imageUrl) {
    return (
      <div className="relative h-44 w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-100">
        <img src={imageUrl} alt="Jersey" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="relative h-44 w-full flex flex-col items-center justify-center rounded-xl bg-slate-100 select-none">
      <svg viewBox="0 0 200 180" className="h-36 w-36 drop-shadow-sm">
        <path
          d="M52 24 L78 14 Q100 28 122 14 L148 24 L182 54 L160 82 L140 66 L140 162 L60 162 L60 66 L40 82 L18 54 Z"
          fill={mainColor}
          stroke={accentColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M78 14 Q100 30 122 14" fill="none" stroke={accentColor} strokeWidth="4" />
        <rect x="92" y="42" width="16" height="6" rx="2" fill={accentColor} />
      </svg>
      {(nameText || numberText) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pt-3">
          {nameText && (
            <span className="text-[10px] font-black tracking-widest uppercase px-1.5 py-0.5 rounded bg-black/35 text-white">
              {nameText}
            </span>
          )}
          {numberText && (
            <span className="text-xl font-black leading-none mt-0.5 text-yellow-300 drop-shadow">
              {numberText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [produk, setProduk] = useState(DEFAULT_PRODUCTS);
  const [pengaturan, setPengaturan] = useState({
    no_wa_admin: '6281234567890',
    rekening_bank: 'BCA 1234567890 a.n Reikon Apparel',
    qris_url: '',
  });
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Studio Nameset
  const [customName, setCustomName] = useState('REIKON');
  const [customNumber, setCustomNumber] = useState('10');
  const [customSize, setCustomSize] = useState('L');
  const [customBasePrice] = useState(165000);

  // Deteksi rute khusus Admin (/admin atau ?admin=1)
  const isAdminRoute =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('admin') === '1' ||
      window.location.pathname.replace(/\/+$/, '') === '/admin');

  const loadStoreData = async () => {
    try {
      const data = await fetchInitData();
      if (data?.status === 'success') {
        if (Array.isArray(data.produk) && data.produk.length > 0) {
          setProduk(data.produk);
        }
        if (data.pengaturan) {
          setPengaturan((prev) => ({ ...prev, ...data.pengaturan }));
        }
      }
    } catch {
      // Tetap pakai katalog awal jika offline/belum terhubung
    }
  };

  useEffect(() => {
    loadStoreData();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const addToCart = (item, size, nameset = '', nomor = '', overridePrice = null) => {
    const finalSize = size || 'L';
    const price = overridePrice ?? Number(item.harga || 155000);
    setCart((prev) => [
      ...prev,
      {
        uid: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        id: item.id,
        nama: item.nama,
        ukuran: finalSize,
        nameset: nameset.trim(),
        nomor: nomor.trim(),
        harga: price,
        qty: 1,
      },
    ]);
    showToast(`Ditambahkan: ${item.nama} (${finalSize})`);
  };

  const updateQty = (uid, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.uid === uid ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);

  const filteredProducts =
    selectedCategory === 'Semua'
      ? produk
      : produk.filter((p) => p.kategori === selectedCategory);

  // Jika diakses melalui link khusus admin (/admin atau ?admin=1)
  if (isAdminRoute) {
    return (
      <AdminPanel
        produk={produk}
        onReloadProducts={loadStoreData}
        onClose={() => {
          window.location.href = '/';
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Toast Notifikasi */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#162A56] text-white px-4 py-2 text-xs font-bold shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-yellow-300" />
          {toast}
        </div>
      )}

      {/* Navbar Royal Navy */}
      <header className="sticky top-0 z-30 bg-[#162A56] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FACC15]" />
            <span className="font-black tracking-tight text-base sm:text-lg">
              REIKON <span className="text-sky-300 font-bold">APPAREL</span>
            </span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#162A56] px-3 py-1.5 text-xs font-extrabold transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Keranjang</span>
            {totalQty > 0 && (
              <span className="ml-0.5 rounded-full bg-[#162A56] text-white px-1.5 py-0.2 text-[11px]">
                {totalQty}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section Royal Navy Cerah */}
        <section className="bg-gradient-to-br from-[#162A56] via-[#1E3A70] to-[#13274F] text-white px-4 py-8 sm:py-12">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 text-center md:text-left max-w-xl">
              <span className="inline-block rounded-full bg-sky-400/20 text-sky-200 px-3 py-1 text-xs font-bold">
                Jersey Tim, Komunitas & Satuan
              </span>
              <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                Jersey Nyaman Dipakai Main, <span className="text-[#FACC15]">Tampil Tajam</span> di Lapangan.
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                Pilih katalog siap kirim atau pasang nama & nomor punggung tim kamu. Pembayaran mudah lewat QRIS atau Transfer Bank dengan kode unik otomatis.
              </p>
              <div className="pt-1 flex flex-wrap justify-center md:justify-start gap-2.5">
                <a
                  href="#katalog"
                  className="rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#162A56] font-extrabold px-5 py-2.5 text-xs sm:text-sm transition"
                >
                  Lihat Katalog
                </a>
                <a
                  href="#custom"
                  className="rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold px-5 py-2.5 text-xs sm:text-sm transition"
                >
                  Pasang Nameset
                </a>
              </div>
            </div>

            <div className="w-48 sm:w-56 shrink-0">
              <JerseyArt mainColor="#1E3A70" accentColor="#FACC15" nameText="REIKON" numberText="07" />
            </div>
          </div>
        </section>

        {/* Katalog Produk (Latar Putih Bersih) */}
        <section id="katalog" className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-black text-[#162A56]">Katalog Jersey</h2>
              <p className="text-xs text-slate-500">Tap ukuran lalu masukkan ke keranjang</p>
            </div>

            {/* Filter Kategori Scrollable di HP */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedCategory === cat
                      ? 'bg-[#162A56] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((item) => {
              const activeSize = selectedSizes[item.id] || 'L';
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs flex flex-col justify-between gap-3"
                >
                  <div>
                    <JerseyArt
                      mainColor={item.warna_utama}
                      accentColor={item.warna_aksen}
                      imageUrl={item.gambar_url}
                    />
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                          {item.kategori || 'Sportswear'}
                        </span>
                        <h3 className="font-bold text-base text-slate-900 mt-1">{item.nama}</h3>
                        <p className="text-xs text-slate-500">{item.bahan}</p>
                      </div>
                      <span className="text-sm font-black text-[#162A56] shrink-0">
                        {formatRp(item.harga)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="grid grid-cols-5 gap-1">
                      {SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSizes((prev) => ({ ...prev, [item.id]: sz }))}
                          className={`rounded-lg py-1.5 text-xs font-bold border transition ${
                            activeSize === sz
                              ? 'bg-[#162A56] text-white border-[#162A56]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(item, activeSize)}
                      className="w-full rounded-xl bg-[#162A56] hover:bg-[#1E3A70] text-white font-bold py-2.5 text-xs sm:text-sm transition"
                    >
                      + Tambah ke Keranjang ({activeSize})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Studio Nameset Simpel */}
        <section id="custom" className="bg-[#162A56] text-white px-4 py-8">
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="bg-white/10 rounded-2xl p-4 flex flex-col items-center">
              <span className="text-xs font-bold text-sky-200 mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" /> Pratinjau Punggung
              </span>
              <JerseyArt
                mainColor="#1E3A70"
                accentColor="#FACC15"
                nameText={customName}
                numberText={customNumber}
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-xl font-black">Pasang Nama & Nomor Punggung</h2>
              <p className="text-xs text-sky-100">
                Cek tampilan nama dan nomor punggung sebelum dimasukkan ke pesanan.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-sky-200 mb-1">Nama Punggung</label>
                  <input
                    type="text"
                    maxLength={14}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full rounded-xl bg-white text-slate-900 px-3 py-2 text-sm font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sky-200 mb-1">Nomor</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={customNumber}
                    onChange={(e) => setCustomNumber(e.target.value)}
                    className="w-full rounded-xl bg-white text-slate-900 px-3 py-2 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-sky-200 mb-1">Ukuran</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setCustomSize(sz)}
                      className={`rounded-lg py-1.5 text-xs font-bold ${
                        customSize === sz
                          ? 'bg-[#FACC15] text-[#162A56]'
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(
                    { id: 'CUSTOM', nama: 'Reikon Custom Nameset' },
                    customSize,
                    customName,
                    customNumber,
                    customBasePrice
                  )
                }
                className="w-full rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#162A56] font-extrabold py-3 text-sm transition"
              >
                Masukkan Custom ({formatRp(customBasePrice)})
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Toko */}
      <Footer waAdmin={pengaturan.no_wa_admin} />

      {/* Drawer Keranjang */}
      {cartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/60">
          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between p-5">
            <div className="overflow-y-auto space-y-3">
              <div className="flex items-center justify-between pb-3 border-b">
                <h3 className="font-black text-base text-[#162A56]">Keranjang ({totalQty})</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Tutup
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-slate-500 py-10 text-center">Keranjang masih kosong.</p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.uid}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.nama} <span className="text-xs text-sky-700">({item.ukuran})</span>
                      </p>
                      {item.nameset && (
                        <p className="text-[11px] text-slate-500">
                          Nameset: {item.nameset.toUpperCase()} #{item.nomor || '-'}
                        </p>
                      )}
                      <p className="text-xs font-extrabold text-[#162A56] mt-0.5">
                        {formatRp(item.harga * item.qty)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.uid, -1)}
                        className="rounded-lg bg-slate-100 p-1.5 text-slate-700"
                      >
                        {item.qty === 1 ? (
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.uid, 1)}
                        className="rounded-lg bg-slate-100 p-1.5 text-slate-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-3 border-t space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-semibold text-slate-600">Subtotal</span>
                  <span className="text-lg font-black text-[#162A56]">{formatRp(subtotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#162A56] font-extrabold py-3 text-sm"
                >
                  Checkout (QRIS / Transfer Kode Unik)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Checkout Kode Unik */}
      {checkoutOpen && (
        <CheckoutModal
          cart={cart}
          pengaturan={pengaturan}
          onClose={() => setCheckoutOpen(false)}
          onClearCart={() => setCart([])}
        />
      )}
    </div>
  );
}