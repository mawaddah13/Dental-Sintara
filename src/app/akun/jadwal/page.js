// janji temu pasien: form booking (diri sendiri / orang lain), kunjungan aktif, riwayat kunjungan
import JadwalSayaView from './JadwalSayaView';
import { ambilSesi } from '@/lib/sesi';
import { KUNJUNGAN_AKTIF, STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, tanggalUrl } from '@/lib/filter';
import { ambilDokterDenganJadwal, ambilHariIni, ambilProfilPasien, daftarKunjungan, daftarPoli } from '@/lib/query';

export const metadata = { title: 'Janji Temu Saya' };

export default async function JadwalSayaPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    dari: tanggalUrl(sp.dari),
    sampai: tanggalUrl(sp.sampai),
    status: pilihanUrl(sp.status, Object.keys(STATUS_KUNJUNGAN), null),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.kunjungan), 'terbaru'),
  };
  const sesi = await ambilSesi();
  // janji temu milik akun: untuk diri sendiri atau yang didaftarkan akun ini untuk orang lain
  const [dokter, hariIni, profil, riwayat, semua, poli] = await Promise.all([
    ambilDokterDenganJadwal(),
    ambilHariIni(),
    ambilProfilPasien(sesi.uid),
    daftarKunjungan({ milikUserId: sesi.uid, ...filter }),
    daftarKunjungan({ milikUserId: sesi.uid, urut: 'terlama' }),
    daftarPoli({ hanyaAktif: true }),
  ]);
  // biodata pemilik akun untuk mengisi otomatis form "diri sendiri"
  let biodata = null;
  if (profil) {
    biodata = {
      nama_pasien: profil.nama_pasien,
      nik: profil.nik,
      tgl_lahir: profil.tgl_lahir,
      jenis_kelamin: profil.jenis_kelamin,
      no_telepon: profil.no_telepon,
      alamat: profil.alamat,
      riwayat_alergi: profil.riwayat_alergi,
    };
  }
  let dokterAwal = null;
  if (Number(sp.dokter) > 0) dokterAwal = Number(sp.dokter);

  return (
    <JadwalSayaView
      filter={filter}
      hariIni={hariIni}
      dokterAwal={dokterAwal}
      biodata={biodata}
      poli={poli.map((p) => p.nama_poli)}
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