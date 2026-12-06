'use client';

// jendela dialog dengan latar buram. tutup lewat tombol x, klik di luar, atau tombol esc
import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

export default function Modal({ open, title, subtitle, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const tekanTombol = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', tekanTombol);
    const overflowLama = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tekanTombol);
      document.body.style.overflow = overflowLama;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] grid place-items-center bg-navy/30 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-pop-in max-h-[calc(100vh-32px)] w-full max-w-[640px] overflow-y-auto rounded-[28px] border border-white bg-white/95 p-6 text-left shadow-[0_40px_80px_-30px_rgba(11,42,91,0.5)]"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-1 text-[13px] text-teks-pudar">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Tutup" className="grid size-9 place-items-center rounded-full text-teks-sedang hover:bg-navy/5">
            <FiX size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}