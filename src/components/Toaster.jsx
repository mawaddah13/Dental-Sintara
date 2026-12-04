'use client';

// tempat notifikasi muncul (pojok kanan bawah)
import { FiAlertCircle, FiCheckCircle, FiX } from 'react-icons/fi';
import { NotifikasiContext, useDaftarNotifikasi } from '@/lib/browser/notifikasi';

function IkonNotifikasi({ jenis }) {
  if (jenis === 'gagal') return <FiAlertCircle className="mt-0.5 size-[18px] shrink-0 text-merah" />;
  return <FiCheckCircle className="mt-0.5 size-[18px] shrink-0 text-hijau" />;
}

export default function Toaster({ children }) {
  const { daftar, tampilkan, tutup } = useDaftarNotifikasi();
  return (
    <NotifikasiContext.Provider value={tampilkan}>
      {children}
      <div className="fixed right-4 bottom-4 z-[80] grid w-[min(380px,calc(100vw-32px))] gap-2.5" role="status" aria-live="polite">
        {daftar.map((n) => (
          <div key={n.id} className="glass-pekat animate-pop-in flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm">
            <IkonNotifikasi jenis={n.jenis} />
            <div className="flex-1">{n.pesan}</div>
            <button onClick={() => tutup(n.id)} aria-label="Tutup" className="rounded-full p-1 text-teks-pudar hover:bg-navy/5">
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </NotifikasiContext.Provider>
  );
}
