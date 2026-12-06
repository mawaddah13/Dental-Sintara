// manajemen jadwal praktik dokter (jadwal rutin mingguan senin - sabtu)
import JadwalAdminView from './JadwalAdminView';
import { HARI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl } from '@/lib/filter';
import { ambilPekanAktif, ambilTanggalTerdekatHari, daftarDokterRingkas, daftarJadwalAdmin } from '@/lib/query';

export const metadata = { title: 'Jadwal Layanan' };

export default async function AdminJadwalPage({ searchParams }) {
  const sp = await searchParams;
  const dokter = await daftarDokterRingkas();
  const filter = {
    dokter: pilihanUrl(sp.dokter, dokter.map((d) => String(d.id))),
    hari: pilihanUrl(sp.hari, HARI),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.jadwal), 'dokter'),
  };
  let dokterId = null;
  if (filter.dokter) dokterId = Number(filter.dokter);
  // daftar jadwal dimuat lebih dulu: jadwal yang tanggal liburnya sudah lewat otomatis aktif kembali di sini
  const [jadwal, semuaJadwal] = await Promise.all([daftarJadwalAdmin({ dokterId, hari: filter.hari, urut: filter.urut }), daftarJadwalAdmin()]);
  const [pekanAktif, tanggalTerdekat] = await Promise.all([ambilPekanAktif(), ambilTanggalTerdekatHari()]);
  // jadwal aktif & jadwal yang hanya libur sepekan (tanpa filter) dipakai modal untuk menandai sesi yang sudah terisi
  const jadwalAktif = semuaJadwal
    .filter((j) => j.status_jadwal === 'aktif' || j.nonaktif_tanggal)
    .map((j) => ({ id: j.id, fk_dokter_id: j.fk_dokter_id, hari_praktik: j.hari_praktik, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai }));
  return (
    <JadwalAdminView
      filter={filter}
      jadwal={jadwal}
      jadwalAktif={jadwalAktif}
      dokter={dokter}
      pekanAktif={pekanAktif}
      tanggalTerdekat={tanggalTerdekat}
    />
  );
}