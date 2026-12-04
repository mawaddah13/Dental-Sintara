// tampilan profil dokter layar penuh
import Link from 'next/link';
import { FiArrowLeft, FiAward, FiBriefcase, FiCalendar, FiCheckCircle, FiList } from 'react-icons/fi';
import FotoDokter from '@/components/FotoDokter';
import { Button } from '@/components/ui';
import { rupiah } from '@/lib/format';

function Angka({ ikon, nilai, label }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-biru to-toska text-white">{ikon}</span>
      <div>
        <b className="block text-xl leading-tight tracking-tight text-navy">{nilai}</b>
        <span className="text-xs text-teks-pudar">{label}</span>
      </div>
    </div>
  );
}

function DaftarLayanan({ judul, layanan }) {
  if (layanan.length === 0) return null;
  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-2 text-xs font-semibold text-teks-pudar">{judul}</div>
      <ul className="grid gap-1.5 text-sm">
        {layanan.map((l) => (
          <li key={l.id} className="flex justify-between gap-3 border-b border-navy/5 pb-1.5 last:border-0 last:pb-0">
            <span>{l.nama}</span>
            <span className="whitespace-nowrap text-teks-pudar">{rupiah(l.biaya)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Bagian({ judul, children }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-bold text-navy">{judul}</h2>
      {children}
    </section>
  );
}

export default function ProfilDokterView({ dokter, bookingHref }) {
  let teksPengalaman = 'Dokter baru';
  if (dokter.tahunPengalaman > 0) teksPengalaman = `${dokter.tahunPengalaman}+ tahun`;
  const namaPendek = dokter.nama.split(',')[0];
  const jumlahLayanan = dokter.layananUmum.length + dokter.layananKhusus.length;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-8 pb-10 md:pt-12">
      <Link href="/#dokter" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-teks-sedang hover:text-biru">
        <FiArrowLeft /> Semua dokter
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-12">
        <div className="mx-auto w-full max-w-[340px] lg:sticky lg:top-28 lg:max-w-none">
          <FotoDokter src={dokter.foto} nama={dokter.nama} className="aspect-[3/4] w-full rounded-[32px] shadow-[0_40px_80px_-40px_rgba(20,72,184,0.6)]" />
        </div>

        <div className="animate-fade-up grid gap-8">
          <div>
            <span className="inline-flex rounded-full bg-biru/10 px-3 py-1 text-[13px] font-semibold text-biru">{dokter.spesialisasi}</span>
            <h1 className="mt-3 text-[34px] leading-tight font-extrabold tracking-[-0.04em] md:text-[52px]">{dokter.nama}</h1>
            <p className="mt-2 max-w-[560px] text-teks-sedang">{dokter.bidang}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Angka ikon={<FiBriefcase size={20} />} nilai={teksPengalaman} label="Pengalaman praktik" />
            <Angka ikon={<FiAward size={20} />} nilai={dokter.spesialisasi} label="Spesialisasi" />
            <Angka ikon={<FiList size={20} />} nilai={`${jumlahLayanan} layanan`} label="Bisa ditangani" />
          </div>

          {dokter.tentang && (
            <Bagian judul="Tentang">
              <p className="leading-relaxed text-teks-sedang">{dokter.tentang}</p>
            </Bagian>
          )}

          {dokter.keahlian.length > 0 && (
            <Bagian judul="Keahlian">
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {dokter.keahlian.map((k) => (
                  <li key={k} className="glass flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm">
                    <FiCheckCircle className="mt-0.5 shrink-0 text-biru" />
                    {k}
                  </li>
                ))}
              </ul>
            </Bagian>
          )}

          <Bagian judul="Layanan yang ditangani">
            <div className="grid gap-3 sm:grid-cols-2">
              <DaftarLayanan judul="Layanan gigi umum" layanan={dokter.layananUmum} />
              <DaftarLayanan judul={`Layanan spesialis ${dokter.spesialisasi}`} layanan={dokter.layananKhusus} />
            </div>
          </Bagian>

          {dokter.prestasi.length > 0 && (
            <Bagian judul="Prestasi & sertifikasi">
              <ul className="grid gap-2.5">
                {dokter.prestasi.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-sm text-teks-sedang">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-kuning/15 text-[#a86b00]">
                      <FiAward size={14} />
                    </span>
                    <span className="pt-1">{p}</span>
                  </li>
                ))}
              </ul>
            </Bagian>
          )}

          <div className="glass-pekat flex flex-col items-start justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
            <div>
              <b className="block text-navy">Ingin berkonsultasi dengan {namaPendek}?</b>
              <span className="text-[13px] text-teks-pudar">Pilih tanggal dan sesi yang masih tersedia di halaman booking.</span>
            </div>
            <Button href={bookingHref} className="w-full sm:w-auto">
              <FiCalendar /> Booking sekarang
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}