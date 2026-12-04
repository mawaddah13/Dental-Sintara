// kartu dokter beserta jadwal praktik & sisa kuota
import { FiCalendar } from 'react-icons/fi';
import { Avatar, Button, KuotaText } from './ui';
import { jam, tanggal } from '@/lib/format';

function DaftarJadwal({ jadwal }) {
  if (jadwal.length === 0) return <p className="text-[13px] text-teks-pudar">Belum ada jadwal praktik aktif.</p>;
  return (
    <ul className="grid gap-2">
      {jadwal.map((j) => (
        <li
          key={j.id}
          title={`Kuota untuk ${tanggal(j.tanggal_terdekat)}`}
          className="grid grid-cols-[64px_1fr_auto] items-center gap-2.5 rounded-2xl bg-white/70 px-3.5 py-2.5 text-[13px]"
        >
          <b>{j.hari_praktik}</b>
          <span>
            {jam(j.jam_mulai)}–{jam(j.jam_selesai)}
          </span>
          <KuotaText sisa={j.sisa_kuota} kuota={j.kuota_harian} />
        </li>
      ))}
    </ul>
  );
}

export default function DoctorCard({ dokter, index = 0 }) {
  return (
    <article className="glass hover-lift animate-stagger flex flex-col gap-4 rounded-3xl p-5" style={{ '--i': index }}>
      <div className="flex items-center gap-3.5">
        <Avatar nama={dokter.nama_dokter} ukuran="besar" />
        <div className="min-w-0">
          <h3 className="text-[17px] leading-snug font-bold">{dokter.nama_dokter}</h3>
          <div className="text-[13px] font-semibold text-biru">{dokter.spesialisasi}</div>
        </div>
      </div>
      <DaftarJadwal jadwal={dokter.jadwal} />
      <Button href={dokter.bookingHref} variant="lembut" size="sm" className="mt-auto h-10 w-full">
        <FiCalendar /> Booking dengan {dokter.nama_dokter.split(',')[0]}
      </Button>
    </article>
  );
}
