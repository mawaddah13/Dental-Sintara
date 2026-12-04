// footer halaman publik
import Link from 'next/link';
import Logo from './Logo';
import { KLINIK } from '@/data/klinik';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-navy/8 bg-white/40 py-9 text-sm text-teks-pudar backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-5 px-5">
        <div>
          <Logo />
          <p className="mt-2 text-[13px]">{KLINIK.alamat}</p>
        </div>
        <nav className="flex flex-wrap gap-5" aria-label="Tautan footer">
          <Link href="/#layanan" className="hover:text-biru">Layanan</Link>
          <Link href="/jadwal-dokter" className="hover:text-biru">Dokter & Jadwal</Link>
          <Link href="/obat" className="hover:text-biru">Apotek</Link>
          <Link href="/login" className="hover:text-biru">Masuk / Daftar</Link>
        </nav>
        <p className="text-[13px]">© {new Date().getFullYear()} Dental Sintara, Kelompok 5</p>
      </div>
    </footer>
  );
}
