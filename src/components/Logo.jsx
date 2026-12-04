'use client';

// logo klinik dari public/images/logo.jpeg. bila file belum ada, tampil ikon gigi sebagai pengganti.
// bila logo sudah memuat tulisan dental sintara, ubah nilai bawaan show text menjadi false
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaTooth } from 'react-icons/fa';
import { cn } from './ui';

export default function Logo({ href = '/', showText = true, subtitle = 'Klinik Gigi Terintegrasi', light = false, className, textClassName }) {
  const [gagalMuat, setGagalMuat] = useState(false);
  const gambar = useRef(null);

  // gambar bisa saja sudah gagal dimuat sebelum react aktif di browser, jadi dicek sekali lagi
  useEffect(() => {
    const el = gambar.current;
    if (el && el.complete && el.naturalWidth === 0) setGagalMuat(true);
  }, []);

  let warnaNama = 'text-navy';
  let warnaSub = 'text-teks-pudar';
  if (light) {
    warnaNama = 'text-white';
    warnaSub = 'text-white/70';
  }
  return (
    <Link href={href} className={cn('inline-flex min-w-0 items-center gap-2.5', className)} aria-label="Dental Sintara">
      {gagalMuat && (
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-biru to-toska text-white shadow-[0_8px_18px_-8px_rgba(30,99,233,0.8)]">
          <FaTooth size={16} />
        </span>
      )}
      {!gagalMuat && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={gambar} src="/images/logo.png" alt="" onError={() => setGagalMuat(true)} className="h-9 w-auto shrink-0 object-contain" />
      )}
      {showText && (
        <span className={cn('leading-tight whitespace-nowrap', textClassName)}>
          <span className={cn('block text-[17px] font-extrabold tracking-tight', warnaNama)}>Dental Sintara</span>
          {subtitle && <small className={cn('block text-[11px]', warnaSub)}>{subtitle}</small>}
        </span>
      )}
    </Link>
  );
}
