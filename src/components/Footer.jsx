import React from 'react';
import { MessageCircle, MapPin, Clock, ShieldCheck } from 'lucide-react';

export default function Footer({ waAdmin = '6281234567890' }) {
  const cleanWa = String(waAdmin || '6281234567890').replace(/\D/g, '');
  const waLink = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Halo Reikon Apparel, saya mau tanya info jersey & pemesanan.'
  )}`;

  return (
    <footer className="bg-[#0F1F40] text-slate-200 border-t border-white/10 px-4 pt-10 pb-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 text-xs sm:text-sm">
        {/* Identitas Brand */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FACC15]" />
            <span className="font-black tracking-tight text-base text-white">
              REIKON <span className="text-sky-300 font-bold">APPAREL</span>
            </span>
          </div>
          <p className="text-slate-300 leading-relaxed text-xs">
            Katalog jersey satuan, tim komunitas, hingga kebutuhan turnamen. Bahan adem menyerap keringat dengan detail sablon presisi.
          </p>
        </div>

        {/* Tautan Cepat */}
        <div className="space-y-2">
          <h4 className="font-bold uppercase tracking-wider text-xs text-sky-300">
            Menu Cepat
          </h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <a href="#katalog" className="text-slate-300 hover:text-[#FACC15] transition">
                Katalog Jersey
              </a>
            </li>
            <li>
              <a href="#custom" className="text-slate-300 hover:text-[#FACC15] transition">
                Pasang Nama & Nomor Punggung
              </a>
            </li>
            <li>
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Chat Admin via WhatsApp
              </a>
            </li>
          </ul>
        </div>

        {/* Informasi Layanan */}
        <div className="space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-sky-300">
            Layanan & Pengiriman
          </h4>
          <p className="flex items-start gap-2 text-slate-300">
            <Clock className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
            <span>Senin – Sabtu, 09.00 – 20.00 WIB</span>
          </p>
          <p className="flex items-start gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
            <span>Pengiriman ke seluruh Indonesia</span>
          </p>
          <p className="flex items-start gap-2 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
            <span>Verifikasi cepat dengan kode unik QRIS & Transfer</span>
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} Reikon Apparel. Seluruh hak cipta dilindungi.</p>
        <p>Sportswear & Custom Kits</p>
      </div>
    </footer>
  );
}