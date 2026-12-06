'use client';

// foto dokter sesuai path yang tersimpan di database (kolom dokter.foto).
// bila dokter belum punya foto atau file tidak ditemukan, tampil inisial nama
import { useEffect, useRef, useState } from 'react';
import { cn } from './ui';
import { inisial } from '@/lib/format';

/** foto potret dokter. ukuran & sudut diatur lewat class_name (bawaan potret 3:4) */
export default function FotoDokter({ src, nama, className = 'aspect-[3/4] rounded-2xl' }) {
  const [gagal, setGagal] = useState(!src);
  const gambar = useRef(null);

  // gambar bisa saja sudah gagal dimuat sebelum react aktif di browser, jadi dicek sekali lagi
  useEffect(() => {
    const el = gambar.current;
    if (el && el.complete && el.naturalWidth === 0) setGagal(true);
  }, []);

  return (
    <div className={cn('relative overflow-hidden bg-[radial-gradient(80%_70%_at_50%_30%,#ffffff,transparent_70%),linear-gradient(170deg,var(--biru-muda),#dbeaff)]', className)}>
      {!gagal && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={gambar}
          src={src}
          alt={`Foto ${nama}`}
          loading="lazy"
          onError={() => setGagal(true)}
          className="absolute inset-0 size-full object-cover object-top"
        />
      )}
      {gagal && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-biru to-toska text-2xl font-bold text-white shadow-[0_16px_30px_-14px_rgba(20,72,184,0.8)]">
            {inisial(nama)}
          </span>
        </div>
      )}
    </div>
  );
}