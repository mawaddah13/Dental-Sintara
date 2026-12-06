// jadwal & kuota dokter untuk resepsionis (baca saja): cek sesi dan sisa kuota saat pasien bertanya atau datang walk-in
import JadwalKuotaView from './JadwalKuotaView';
import { pilihanUrl, tanggalUrl } from '@/lib/filter';
import { ambilHariIni, ambilJadwalPadaTanggal, daftarDokterAktif, daftarPoli } from '@/lib/query';

export const metadata = { title: 'Jadwal & Kuota Dokter' };

export default async function JadwalKuotaPage({ searchParams }) {
  const sp = await searchParams;
  const [hariIni, poli, dokter] = await Promise.all([ambilHariIni(), daftarPoli({ hanyaAktif: true }), daftarDokterAktif()]);
  const filter = {
    tanggal: tanggalUrl(sp.tanggal) || hariIni,
    poli: pilihanUrl(sp.poli, poli.map((p) => String(p.id))),
    dokter: pilihanUrl(sp.dokter, dokter.map((d) => String(d.id))),
  };
  let poliId = null;
  if (filter.poli) poliId = Number(filter.poli);
  let dokterId = null;
  if (filter.dokter) dokterId = Number(filter.dokter);
  const jadwal = await ambilJadwalPadaTanggal({ tanggal: filter.tanggal, poliId, dokterId });
  return (
    <JadwalKuotaView
      filter={filter}
      hariIni={hariIni}
      jadwal={jadwal}
      opsiPoli={poli.map((p) => ({ value: String(p.id), label: p.nama_poli }))}
      opsiDokter={dokter.map((d) => ({ value: String(d.id), label: `${d.nama_dokter} (${d.spesialisasi})` }))}
    />
  );
}