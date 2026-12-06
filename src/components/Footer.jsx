// footer halaman publik. daftar poli diambil dari master poli (hanya poli aktif)
import Link from 'next/link';
import { FiClock, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import Logo from './Logo';
import { KLINIK } from '@/data/klinik';
import { daftarPoli } from '@/lib/query';

const MENU_FOOTER = [
  { href: '/', label: 'Beranda' },
  { href: '/#layanan', label: 'Layanan Perawatan' },
  { href: '/#dokter', label: 'Dokter & Jadwal' },
  { href: '/jadwal-dokter', label: 'Dokter' },
  { href: '/obat', label: 'Apotek Klinik' },
];

export default async function Footer() {
  const poliAktif = await daftarPoli({ hanyaAktif: true });
  return (
    <footer className="mt-24 border-t border-navy/10 bg-white/60 text-sm text-teks-sedang backdrop-blur-md">
      <div className="mx-auto max-w-[1200px] px-5 pt-14 pb-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1fr_1.3fr]">
          {/* identitas klinik */}
          <div>
            <Logo />
            <p className="mt-4 max-w-[320px] text-[13px] leading-relaxed text-teks-pudar">
              Dental Sintara menyediakan layanan perawatan gigi dan mulut, reservasi jadwal secara online, pemantauan antrean, serta layanan apotek klinik.
            </p>
            <div className="mt-4 flex items-start gap-2.5 text-[13px] text-teks-sedang">
              <FiMapPin className="mt-0.5 size-4 shrink-0 text-biru" />
              <span>{KLINIK.alamat}</span>
            </div>
          </div>

          {/* navigasi */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-navy uppercase">Navigasi</h3>
            <ul className="mt-4 grid gap-2.5 text-[13px] text-teks-pudar">
              {MENU_FOOTER.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-biru">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* layanan poli */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-navy uppercase">Layanan Poli</h3>
            <ul className="mt-4 grid gap-2.5 text-[13px] text-teks-pudar">
              {poliAktif.map((poli) => (
                <li key={poli.id}>
                  <Link
                    href={`/jadwal-dokter?spesialisasi=${encodeURIComponent(poli.nama_poli)}`}
                    className="transition-colors hover:text-biru"
                  >
                    {poli.nama_poli}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* kontak & jam operasional */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-navy uppercase">Kontak & Jam Praktik</h3>
            <ul className="mt-4 grid gap-2.5 text-[13px] text-teks-pudar">
              <li className="flex items-center gap-2.5">
                <FiPhone className="size-4 shrink-0 text-biru" />
                <span>{KLINIK.telepon} / WA {KLINIK.whatsapp}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiMail className="size-4 shrink-0 text-biru" />
                <span>{KLINIK.email}</span>
              </li>
            </ul>

            <div className="mt-4 rounded-2xl border border-navy/8 bg-white/70 p-3.5 text-xs">
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-navy">
                <FiClock className="size-3.5 text-biru" />
                <span>Jam Operasional</span>
              </div>
              <div className="grid gap-1.5 text-teks-pudar">
                {KLINIK.jamOperasional.map((h) => (
                  <div key={h.hari} className="flex justify-between gap-2">
                    <span>{h.hari}</span>
                    <b className="font-semibold text-teks-sedang">{h.jam}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* baris hak cipta */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-navy/8 pt-6 text-xs text-teks-pudar sm:flex-row">
          <p>© {new Date().getFullYear()} Dental Sintara. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-biru">
              Masuk / Daftar Pasien
            </Link>
            <span aria-hidden="true">•</span>
            <Link href="/#kontak" className="hover:text-biru">
              Hubungi Klinik
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}