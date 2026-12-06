'use client';

// kerangka dashboard: sidebar kaca mengambang. desktop bisa diperkecil jadi ikon, hp jadi laci geser.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiChevronLeft, FiChevronRight, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { logoutAction } from '@/app/action/auth';
import Logo from './Logo';
import { Avatar, cn } from './ui';
import { ROLE_LABEL, SIDEBAR_EXTRA, SIDEBAR_MENU, menuAktif } from '@/data/navigasi';
import { PenyediaModal } from './LapisanModal';
import { useAksi } from '@/lib/browser/aksi';
import { segarkanKeranjang } from '@/lib/browser/keranjang';

const KUNCI_SIDEBAR = 'ds_sidebar_kecil';

function gayaMenu(aktif, bahaya, kecil) {
  let gaya = 'text-teks-sedang before:scale-y-0 hover:bg-white/70 hover:text-biru';
  if (aktif) {
    gaya = 'bg-gradient-to-r from-navy to-biru-hover font-semibold text-white shadow-[0_12px_24px_-14px_rgba(11,42,91,0.9)] before:scale-y-100';
  }
  if (bahaya) gaya = 'text-merah before:scale-y-0 hover:bg-merah/10 hover:text-merah';
  return cn(
    'group relative flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-sm font-medium',
    // garis penanda menu aktif di tepi kiri sidebar
    "before:absolute before:top-1/2 before:-left-3 before:h-6 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-biru before:transition-transform before:duration-300 before:content-['']",
    gaya,
    kecil && 'md:justify-center md:px-0',
  );
}

function gayaBadge(aktif) {
  if (aktif) return 'bg-white text-navy';
  return 'bg-biru text-white';
}

function ItemMenu({ href, label, icon: Ikon, aktif, bahaya, kecil, badge = 0, onClick }) {
  const adaBadge = badge > 0;
  const isi = (
    <>
      <span className="relative shrink-0">
        <Ikon className="size-5 transition-transform duration-300 ease-halus group-hover:translate-x-0.5" />
        {adaBadge && kecil && (
          <span className="absolute -top-1.5 -right-2 hidden min-w-4 items-center justify-center rounded-full bg-biru px-1 text-[10px] leading-4 font-bold text-white ring-2 ring-white md:inline-flex">
            {badge}
          </span>
        )}
      </span>
      <span className={cn('flex-1 truncate', kecil && 'md:hidden')}>{label}</span>
      {adaBadge && (
        <span
          className={cn(
            'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold',
            gayaBadge(aktif),
            kecil && 'md:hidden',
          )}
        >
          {badge}
        </span>
      )}
      {aktif && <FiChevronRight className={cn('size-4 shrink-0 opacity-80', kecil && 'md:hidden')} />}
    </>
  );
  let judul;
  if (kecil) {
    judul = label;
    if (adaBadge) judul = `${label} (${badge})`;
  }
  if (href) {
    return (
      <Link href={href} className={gayaMenu(aktif, bahaya, kecil)} title={judul}>
        {isi}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={gayaMenu(aktif, bahaya, kecil)} title={judul}>
      {isi}
    </button>
  );
}

function Garis() {
  return <div className="mx-2 my-3 h-px bg-gradient-to-r from-transparent via-navy/15 to-transparent" />;
}

export default function DashboardShell({ role, nama, sub, badges = {}, children }) {
  const pathname = usePathname();
  const [kecil, setKecil] = useState(false);
  const [laciBuka, setLaciBuka] = useState(false);
  // keranjang di memori dibuang saat keluar, isinya di basis data tetap tersimpan untuk akun ini
  const [jalankan, sedangKeluar] = useAksi({ setelahBerhasil: segarkanKeranjang });

  // ukuran sidebar diingat browser
  useEffect(() => {
    try {
      setKecil(localStorage.getItem(KUNCI_SIDEBAR) === '1');
    } catch {
      /* penyimpanan browser tidak tersedia */
    }
  }, []);

  // laci hp tertutup otomatis saat pindah halaman
  useEffect(() => setLaciBuka(false), [pathname]);

  const ubahUkuran = () => {
    const baru = !kecil;
    setKecil(baru);
    try {
      localStorage.setItem(KUNCI_SIDEBAR, String(Number(baru)));
    } catch {
      /* penyimpanan browser tidak tersedia */
    }
  };

  let menu = SIDEBAR_MENU[role];
  if (!menu) menu = [];
  let tambahan = SIDEBAR_EXTRA[role];
  if (!tambahan) tambahan = [];
  const aktif = menuAktif(menu, pathname);
  let berandaDashboard = '/';
  if (menu.length > 0) berandaDashboard = menu[0].href;

  let teksKeluar = 'Keluar';
  if (sedangKeluar) teksKeluar = 'Keluar…';
  let keteranganRole = ROLE_LABEL[role];
  if (sub) keteranganRole = `${ROLE_LABEL[role]}, ${sub}`;
  let labelUkuran = 'Perkecil sidebar';
  let IkonUkuran = FiChevronLeft;
  let jarakKonten = 'md:pl-[304px]';
  if (kecil) {
    labelUkuran = 'Perbesar sidebar';
    IkonUkuran = FiChevronRight;
    jarakKonten = 'md:pl-[112px]';
  }

  return (
    // penyedia modal membungkus seluruh isi halaman, supaya modal konfirmasi dirender di luar kartu kaca
    <PenyediaModal>
      <div className="min-h-screen">
      {/* bar atas khusus hp: logo di tengah, tombol menu di kanan */}
      <div className="sticky top-0 z-30 px-3 pt-3 md:hidden">
        {/* hamburger kiri, logo tengah (kolom kanan kosong sebagai penyeimbang) */}
        <div className="glass-sidebar grid h-14 grid-cols-[40px_1fr_40px] items-center rounded-full px-2">
          <button onClick={() => setLaciBuka(true)} className="grid size-10 place-items-center rounded-full bg-navy text-white" aria-label="Buka menu">
            <FiMenu />
          </button>
          <div className="flex justify-center">
            <Logo href={berandaDashboard} subtitle={null} />
          </div>
          <span aria-hidden="true" />
        </div>
      </div>

      {laciBuka && <div className="animate-fade-in fixed inset-0 z-40 bg-navy/30 backdrop-blur-[2px] md:hidden" onClick={() => setLaciBuka(false)} />}

      <aside
        aria-label="Menu dashboard"
        className={cn(
          'glass-sidebar fixed top-3 bottom-3 left-3 z-50 flex w-[268px] flex-col rounded-[28px] px-3 py-4',
          // di hp laci tetap kaca, tapi lebih pekat & blur lebih kuat supaya konten di belakang tidak membuat tulisan menu kabur
          'max-md:overflow-y-auto max-md:bg-[linear-gradient(165deg,rgba(255,255,255,0.86),rgba(226,238,255,0.78))] max-md:backdrop-blur-2xl max-md:shadow-[0_24px_60px_-20px_rgba(11,42,91,0.55)]',
          'transition-[width,translate] duration-500 ease-halus',
          laciBuka && 'animate-slide-in-left translate-x-0',
          !laciBuka && '-translate-x-[115%] md:translate-x-0',
          kecil && 'md:w-[76px]',
        )}
      >
        {/* tombol perbesar / perkecil di tepi kanan sidebar (desktop) */}
        <button
          onClick={ubahUkuran}
          aria-label={labelUkuran}
          title={labelUkuran}
          className="absolute top-8 -right-3.5 z-10 hidden size-7 place-items-center rounded-full border border-white bg-white text-navy shadow-[0_6px_16px_-6px_rgba(20,72,184,0.6)] hover:scale-110 hover:bg-navy hover:text-white md:grid"
        >
          <IkonUkuran className="size-4" />
        </button>

        <div className={cn('flex h-12 items-center justify-between gap-2 px-1.5', kecil && 'md:justify-center md:px-0')}>
          <Logo href={berandaDashboard} subtitle={null} textClassName={cn(kecil && 'md:hidden')} />
          <button onClick={() => setLaciBuka(false)} className="grid size-9 place-items-center rounded-full text-teks-sedang hover:bg-navy/5 md:hidden" aria-label="Tutup menu">
            <FiX />
          </button>
        </div>

        <Garis />
        <p className={cn('mb-2 px-3.5 text-xs font-semibold text-teks-pudar', kecil && 'md:hidden')}>Menu</p>

        <nav className="grid gap-1">
          {menu.map((m) => (
            <ItemMenu key={m.href} {...m} aktif={aktif === m.href} kecil={kecil} badge={badges[m.href] || 0} />
          ))}
        </nav>

        <Garis />

        <nav className="grid gap-1">
          {tambahan.map((m) => (
            <ItemMenu key={m.href} {...m} kecil={kecil} />
          ))}
          <ItemMenu label={teksKeluar} icon={FiLogOut} bahaya kecil={kecil} onClick={() => jalankan(() => logoutAction())} />
        </nav>

        <div className="mt-auto">
          <Garis />
          <div className={cn('flex items-center gap-3 px-1.5', kecil && 'md:justify-center md:px-0')}>
            <Avatar nama={nama} />
            <div className={cn('min-w-0', kecil && 'md:hidden')}>
              <b className="block truncate text-sm">{nama}</b>
              <span className="block truncate text-[11px] text-teks-pudar">{keteranganRole}</span>
            </div>
          </div>
        </div>
      </aside>

        <main className={cn('px-4 pt-5 pb-12 transition-[padding] duration-500 ease-halus md:pt-7 md:pr-7', jarakKonten)}>
          <div key={pathname} className="animate-page-in mx-auto max-w-[1280px]">
            {children}
          </div>
        </main>
      </div>
    </PenyediaModal>
  );
}