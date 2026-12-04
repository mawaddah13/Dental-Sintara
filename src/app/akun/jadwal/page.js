// jadwal & antrean pasien: form booking, kunjungan aktif, riwayat kunjungan
import JadwalSayaView from './JadwalSayaView';
import { ambilSesi, idPasien } from '@/lib/sesi';
import { KUNJUNGAN_AKTIF, STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, tanggalUrl } from '@/lib/filter';
import { ambilDokterDenganJadwal, ambilHariIni, daftarKunjungan } from '@/lib/query';

export const metadata = { title: 'Jadwal & Antrean Saya' };

export default async function JadwalSayaPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    dari: tanggalUrl(sp.dari),
    sampai: tanggalUrl(sp.sampai),
    status: pilihanUrl(sp.status, Object.keys(STATUS_KUNJUNGAN), null),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.kunjungan), 'terbaru'),
  };
  const sesi = await ambilSesi();
  const pasienId = await idPasien(sesi.uid);
  const [dokter, hariIni, riwayat, semua] = await Promise.all([
    ambilDokterDenganJadwal(),
    ambilHariIni(),
    daftarKunjungan({ pasienId, ...filter }),
    daftarKunjungan({ pasienId, urut: 'terlama' }),
  ]);
  let dokterAwal = null;
  if (Number(sp.dokter) > 0) dokterAwal = Number(sp.dokter);

  return (
    <JadwalSayaView
      filter={filter}
      hariIni={hariIni}
      dokterAwal={dokterAwal}
      dokter={dokter.map((d) => ({
        id: d.id,
        nama_dokter: d.nama_dokter,
        spesialisasi: d.spesialisasi,
        hari: [...new Set(d.jadwal.map((j) => j.hari_praktik))],
      }))}
      aktif={semua.filter((k) => KUNJUNGAN_AKTIF.includes(k.status_kunjungan))}
      riwayat={riwayat}
    />
  );
}
