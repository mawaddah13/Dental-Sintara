// kartu dokter: foto potret, nama, spesialisasi, jadwal, tombol booking & lihat profil
import Link from 'next/link';
import { FiArrowRight, FiCalendar } from 'react-icons/fi';
import FotoDokter from './FotoDokter';
import { Button, KuotaText } from './ui';
import { jam, tanggal } from '@/lib/format';

export function DaftarJadwal({ jadwal }) {
  if (jadwal.length === 0) return <p className="text-[13px] text-teks-pudar">Belum ada jadwal praktik aktif.</p>;
  return (
    <ul className="grid gap-1.5">
      {jadwal.map((j) => (
        <li
          key={j.id}
          title={`Kuota untuk ${tanggal(j.tanggal_terdekat)}`}
          className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-white/75 px-3 py-2 text-[12.5px]"
        >
          <b>{j.hari_praktik.slice(0, 3)}</b>
          <span className="whitespace-nowrap">
            {jam(j.jam_mulai)} - {jam(j.jam_selesai)}
          </span>
          <KuotaText sisa={j.sisa_kuota} kuota={j.kuota_harian} />
        </li>
      ))}
    </ul>
  );
}

/**
 * kartu tidak dibungkus satu tautan besar, karena di dalamnya ada dua tujuan berbeda:
 * foto & nama ke halaman profil, tombol booking ke halaman booking
 */
export default function DoctorCard({ dokter, index = 0 }) {
  const profil = `/dokter/${dokter.id}`;
  return (
    <article
      className="glass hover-lift animate-stagger grid w-full grid-cols-1 gap-4 rounded-3xl p-3.5 sm:grid-cols-[minmax(0,38%)_minmax(0,1fr)]"
      style={{ '--i': index }}
    >
      {/* hp: foto melebar di atas. layar lebih besar: foto potret di kiri */}
      <Link href={profil} aria-label={`Lihat profil ${dokter.nama_dokter}`} className="block">
        <FotoDokter src={dokter.foto} nama={dokter.nama_dokter} className="aspect-[4/3] w-full rounded-2xl sm:aspect-auto sm:h-full sm:min-h-[250px]" />
      </Link>
      <div className="flex min-w-0 flex-col gap-3 px-1 pb-1 sm:py-1.5 sm:pr-1 sm:pl-0">
        <div>
          <div className="text-xs font-semibold text-biru">{dokter.spesialisasi}</div>
          <Link href={profil} className="mt-0.5 block text-[17px] leading-snug font-bold hover:text-biru">
            {dokter.nama_dokter}
          </Link>
        </div>
        <DaftarJadwal jadwal={dokter.jadwal} />
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <Button href={dokter.bookingHref} size="sm" className="flex-1">
            <FiCalendar /> Booking
          </Button>
          <Button href={profil} variant="kaca" size="sm" className="flex-1">
            Lihat profil <FiArrowRight />
          </Button>
        </div>
      </div>
    </article>
  );
}