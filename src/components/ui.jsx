// komponen tampilan dasar. aman dipakai di server component maupun client component.
import { cloneElement, isValidElement } from 'react';
import Link from 'next/link';
import { FiAlertCircle, FiArrowUpRight } from 'react-icons/fi';
import { STATUS_KUNJUNGAN, STATUS_TRANSAKSI, STATUS_VERIFIKASI, STOK_MENIPIS } from '@/lib/konstanta';
import { adaAlergi, inisial } from '@/lib/format';

/** menggabungkan kelas css, nilai kosong / false diabaikan */
export function cn(...kelas) {
  return kelas.filter(Boolean).join(' ');
}

const VARIAN_TOMBOL = {
  primer:
    'bg-navy text-white shadow-[0_10px_24px_-10px_rgba(11,42,91,0.75)] hover:bg-biru-hover hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-12px_rgba(20,72,184,0.8)]',
  biru: 'bg-gradient-to-br from-biru to-[#3b8bff] text-white shadow-[0_10px_24px_-10px_rgba(30,99,233,0.85)] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(30,99,233,0.9)]',
  kaca: 'bg-white/80 border border-white text-navy backdrop-blur-md shadow-[0_8px_20px_-12px_rgba(20,72,184,0.5)] hover:bg-white hover:-translate-y-0.5',
  lembut:
    'bg-biru-muda text-biru border border-biru/15 shadow-[0_8px_20px_-12px_rgba(30,99,233,0.7)] hover:bg-biru hover:text-white hover:-translate-y-0.5',
  hantu: 'text-teks-sedang hover:bg-biru/10 hover:text-biru',
  bahaya: 'bg-merah/10 text-merah hover:bg-merah hover:text-white',
  sukses: 'bg-hijau/12 text-hijau hover:bg-hijau hover:text-white',
};

const UKURAN_TOMBOL = {
  md: 'h-11 px-5 text-sm',
  sm: 'h-9 px-3.5 text-[13px]',
  xs: 'h-8 px-3 text-xs',
  ikon: 'size-11',
  ikonKecil: 'size-8',
};

// tombol nonaktif selalu abu-abu agar jelas tidak bisa dipakai
const TOMBOL_NONAKTIF = 'disabled:pointer-events-none disabled:bg-teks-pudar/15 disabled:text-teks-pudar disabled:shadow-none disabled:border-transparent';

/** tombol biasa, atau tautan bila diberi href */
export function Button({ href, variant = 'primer', size = 'md', className, children, type = 'button', ...props }) {
  const kelas = cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap duration-300 ease-halus',
    VARIAN_TOMBOL[variant],
    UKURAN_TOMBOL[size],
    TOMBOL_NONAKTIF,
    className,
  );
  if (href) {
    return (
      <Link href={href} className={kelas} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={kelas} {...props}>
      {children}
    </button>
  );
}

/** keterangan yang muncul saat kursor diarahkan (desktop) / tampil sebagai teks kecil (hp) */
export function Tooltip({ teks, children, className }) {
  if (!teks) return children;
  return (
    <span className={cn('group/tip relative inline-flex flex-wrap items-center gap-x-2', className)} tabIndex={0} aria-label={teks}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-[calc(100%+8px)] right-0 z-30 hidden w-max max-w-[240px] translate-y-1 rounded-xl bg-navy px-3 py-2 text-left text-xs leading-snug font-medium whitespace-normal text-white opacity-0 shadow-[0_12px_30px_-10px_rgba(11,42,91,0.6)] transition-all duration-200 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus/tip:translate-y-0 group-focus/tip:opacity-100 md:block"
      >
        {teks}
      </span>
      <span className="basis-full text-[11px] leading-snug text-teks-pudar md:hidden">{teks}</span>
    </span>
  );
}

const WARNA_BADGE = {
  kuning: 'bg-kuning/12 text-kuning',
  biru: 'bg-biru/10 text-biru',
  ungu: 'bg-ungu/12 text-ungu',
  toska: 'bg-toska/15 text-[#0e8396]',
  hijau: 'bg-hijau/12 text-hijau',
  merah: 'bg-merah/10 text-merah',
  abu: 'bg-teks-pudar/12 text-teks-sedang',
};

export function Badge({ warna = 'biru', titik = true, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', WARNA_BADGE[warna], className)}>
      {titik && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function StatusKunjungan({ status }) {
  let s = STATUS_KUNJUNGAN[status];
  if (!s) s = { label: status, warna: 'abu' };
  return <Badge warna={s.warna}>{s.label}</Badge>;
}

export function StatusTransaksi({ status }) {
  let s = STATUS_TRANSAKSI[status];
  if (!s) s = { label: status, warna: 'abu' };
  return <Badge warna={s.warna}>{s.label}</Badge>;
}

/** badge verifikasi identitas pasien (ktp/kk) */
export function StatusVerifikasi({ status, className }) {
  let info = STATUS_VERIFIKASI.BELUM_VERIFIKASI;
  if (status === 'TERVERIFIKASI') info = STATUS_VERIFIKASI.TERVERIFIKASI;
  return (
    <Badge warna={info.warna} className={className}>
      {info.label}
    </Badge>
  );
}

export function StatusAktif({ aktif, labelAktif = 'Aktif', labelNonaktif = 'Nonaktif' }) {
  if (aktif) return <Badge warna="hijau">{labelAktif}</Badge>;
  return <Badge warna="abu">{labelNonaktif}</Badge>;
}

export function StokBadge({ stok }) {
  if (stok <= 0) return <Badge warna="merah">Stok habis</Badge>;
  if (stok <= STOK_MENIPIS) return <Badge warna="kuning">Sisa {stok}, menipis</Badge>;
  return <Badge warna="hijau">Stok {stok}</Badge>;
}

export function KuotaText({ sisa, kuota }) {
  if (sisa <= 0) return <span className="text-xs font-semibold whitespace-nowrap text-merah">Kuota penuh</span>;
  let warna = 'text-hijau';
  if (sisa / kuota <= 0.3) warna = 'text-kuning';
  return (
    <span className={cn('text-xs font-semibold whitespace-nowrap', warna)}>
      Sisa {sisa}/{kuota}
    </span>
  );
}

/** panel kaca */
export function Card({ className, children, as: Tag = 'section', ...props }) {
  return (
    <Tag className={cn('glass rounded-3xl p-5 md:p-6', className)} {...props}>
      {children}
    </Tag>
  );
}

export function CardHead({ title, subtitle, children, className }) {
  return (
    <div className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>
      <div>
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] text-teks-pudar">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-teks-pudar">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Empty({ icon, children }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-10 text-center text-sm text-teks-pudar">
      {icon && <span className="text-es">{icon}</span>}
      <div>{children}</div>
    </div>
  );
}

/** label + input + pesan error / petunjuk. input otomatis ditandai merah bila ada error */
export function Field({ label, hint, error, className, children }) {
  let isi = children;
  if (error && isValidElement(children)) isi = cloneElement(children, { 'aria-invalid': true });
  return (
    <label className={cn('grid content-start gap-1.5', className)}>
      <span className="text-[13px] font-semibold text-teks-sedang">{label}</span>
      {isi}
      {error && (
        <small key={error} className="animate-goyang flex items-start gap-1.5 text-xs font-medium text-merah">
          <FiAlertCircle className="mt-px shrink-0" />
          {error}
        </small>
      )}
      {!error && hint && <small className="text-xs text-teks-pudar">{hint}</small>}
    </label>
  );
}

const GRADASI_AVATAR = [
  'from-biru to-toska',
  'from-[#6d4bd8] to-[#a78bfa]',
  'from-[#e2586b] to-[#f59e9e]',
  'from-[#12a376] to-[#5ad1a6]',
  'from-[#1448b8] to-[#7cc4ff]',
];

const UKURAN_AVATAR = {
  besar: 'size-14 rounded-2xl text-lg',
  sedang: 'size-11 rounded-full text-sm',
  kecil: 'size-9 rounded-xl text-xs',
};

export function Avatar({ nama = '', ukuran = 'sedang', className }) {
  const kode = [...nama].reduce((n, huruf) => n + huruf.charCodeAt(0), 0);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center bg-gradient-to-br font-bold text-white shadow-[0_10px_20px_-10px_rgba(30,99,233,0.8)]',
        GRADASI_AVATAR[kode % GRADASI_AVATAR.length],
        UKURAN_AVATAR[ukuran],
        className,
      )}
    >
      {inisial(nama)}
    </span>
  );
}

export function NomorAntrean({ nomor, className }) {
  if (!nomor) {
    return <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-navy/5 font-extrabold text-teks-pudar', className)}>–</span>;
  }
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-biru to-toska font-extrabold text-white', className)}>
      {nomor}
    </span>
  );
}

/** kartu angka ringkasan. bisa memakai href (tautan) atau fungsi klik (filter langsung) */
export function Kpi({ icon, value, label, href, onClick, gelap, aktif }) {
  let gayaIkon = 'bg-biru/10 text-biru';
  let gayaLabel = 'text-teks-pudar';
  let lapisanGelap = 'opacity-0';
  if (gelap) {
    gayaIkon = 'bg-white/15 text-white';
    gayaLabel = 'text-white/75';
    lapisanGelap = 'opacity-100';
  }

  const kelas = cn(
    'glass group hover-lift relative flex w-full items-center gap-3.5 overflow-hidden rounded-3xl p-4 text-left transition-all duration-300 ease-halus md:p-5',
    gelap && 'text-white shadow-[0_18px_40px_-20px_rgba(11,42,91,0.8)]',
    aktif && 'ring-2 ring-biru ring-offset-2 ring-offset-latar',
  );

  const isi = (
    <>
      <span
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-0 bg-gradient-to-br from-navy to-biru-hover transition-opacity duration-300 ease-halus', lapisanGelap)}
      />
      {icon && <span className={cn('relative z-10 hidden size-11 shrink-0 place-items-center rounded-2xl transition-colors duration-300 ease-halus sm:grid', gayaIkon)}>{icon}</span>}
      <div className="relative z-10 min-w-0">
        <b className="block text-xl font-extrabold tracking-tight transition-colors duration-300 ease-halus md:text-2xl">{value}</b>
        <span className={cn('block text-xs leading-snug transition-colors duration-300 ease-halus', gayaLabel)}>{label}</span>
      </div>
      <FiArrowUpRight className="absolute top-3.5 right-3.5 z-10 size-4 opacity-0 transition-all duration-300 group-hover:opacity-70 group-hover:rotate-45" />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={kelas}>
        {isi}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={Boolean(aktif)} className={kelas}>
      {isi}
    </button>
  );
}

export function KpiRow({ children }) {
  return <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">{children}</div>;
}

/** peringatan riwayat alergi obat pasien */
export function AlergiAlert({ alergi, iconBahaya, iconAman, pesanBahaya, pesanAman }) {
  if (adaAlergi(alergi)) {
    return (
      <div role="alert" className="mb-5 flex items-center gap-3.5 rounded-3xl border border-merah/30 bg-gradient-to-r from-merah/12 to-merah/5 p-4 text-[#8f1d2a]">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-merah text-white">{iconBahaya}</span>
        <div className="text-sm">
          <b>Alergi obat: {alergi}</b>
          <div className="text-[13px]">{pesanBahaya}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="mb-5 flex items-center gap-3.5 rounded-3xl border border-hijau/25 bg-hijau/8 p-4 text-[#0b6b4e]">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-hijau text-white">{iconAman}</span>
      <div className="text-sm">
        <b>Tidak ada riwayat alergi obat</b>
        <div className="text-[13px]">{pesanAman}</div>
      </div>
    </div>
  );
}