'use client';

// tampilan antrean pasien dokter
import { useState } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiClock, FiEdit3, FiRotateCcw, FiUsers } from 'react-icons/fi';
import DataTable from '@/components/DataTable';
import { Badge, Button, Card, CardHead, Kpi, KpiRow, NomorAntrean, PageHeader, StatusKunjungan } from '@/components/ui';
import { STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { adaAlergi, jam, tanggalHari } from '@/lib/format';

function KolomAlergi({ alergi }) {
  if (adaAlergi(alergi)) {
    return (
      <Badge warna="merah" titik={false}>
        <FiAlertTriangle /> {alergi}
      </Badge>
    );
  }
  return <span className="text-[13px] text-teks-pudar">Tidak ada</span>;
}

function AksiAntrean({ k }) {
  if (k.status_kunjungan === 'diperiksa') {
    return (
      <Button size="xs" href={`/dashboard/dokter/periksa/${k.id}`}>
        Isi pemeriksaan
      </Button>
    );
  }
  if (k.status_kunjungan === 'selesai') {
    return (
      <Button size="xs" variant="kaca" href={`/dashboard/dokter/periksa/${k.id}`}>
        Lihat hasil
      </Button>
    );
  }
  return <span className="text-xs text-teks-pudar">Menunggu dipanggil</span>;
}

export default function AntreanDokterView({ hariIni, jadwal, antrean, jumlah, statusAwal }) {
  const [statusDipilih, setStatusDipilih] = useState(statusAwal || null);

  const pilihStatus = (status) => {
    if (statusDipilih === status) {
      setStatusDipilih(null);
    } else {
      setStatusDipilih(status);
    }
  };

  let daftarTampil = antrean;
  if (statusDipilih) daftarTampil = antrean.filter((k) => k.status_kunjungan === statusDipilih);

  let infoSesi = 'Anda tidak memiliki sesi praktik hari ini.';
  if (jadwal.length > 0) infoSesi = `Sesi hari ini: ${jadwal.map((s) => `${jam(s.jam_mulai)}–${jam(s.jam_selesai)}`).join(', ')}`;
  let judulDaftar = 'Daftar antrean';
  if (statusDipilih) judulDaftar = `Daftar antrean: ${STATUS_KUNJUNGAN[statusDipilih].label}`;

  return (
    <>
      <PageHeader title="Antrean pasien hari ini" subtitle={tanggalHari(hariIni)} />
      <KpiRow>
        <Kpi gelap={statusDipilih === 'diperiksa'} aktif={statusDipilih === 'diperiksa'} onClick={() => pilihStatus('diperiksa')} icon={<FiEdit3 size={20} />} value={jumlah.diperiksa} label="Siap diperiksa" />
        <Kpi gelap={statusDipilih === 'menunggu'} aktif={statusDipilih === 'menunggu'} onClick={() => pilihStatus('menunggu')} icon={<FiClock size={20} />} value={jumlah.menunggu} label="Di ruang tunggu" />
        <Kpi gelap={statusDipilih === 'terjadwal'} aktif={statusDipilih === 'terjadwal'} onClick={() => pilihStatus('terjadwal')} icon={<FiUsers size={20} />} value={jumlah.terjadwal} label="Belum datang" />
        <Kpi gelap={statusDipilih === 'selesai'} aktif={statusDipilih === 'selesai'} onClick={() => pilihStatus('selesai')} icon={<FiCheckCircle size={20} />} value={jumlah.selesai} label="Selesai" />
      </KpiRow>
      <Card id="daftar" className="scroll-mt-6">
        <CardHead title={judulDaftar} subtitle={infoSesi}>
          {statusDipilih && (
            <Button onClick={() => setStatusDipilih(null)} size="xs" variant="kaca">
              <FiRotateCcw /> Tampilkan semua
            </Button>
          )}
        </CardHead>
        <DataTable
          empty="Belum ada pasien pada daftar ini. Pasien muncul setelah booking diverifikasi resepsionis."
          columns={[
            { key: 'no', label: 'No.' },
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'keluhan', label: 'Keluhan' },
            { key: 'alergi', label: 'Alergi obat' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={daftarTampil.map((k) => ({
            id: k.id,
            avatar: k.nama_pasien,
            cells: {
              no: <NomorAntrean nomor={k.nomor_antrean} />,
              pasien: k.nama_pasien,
              rm: k.no_rekam_medis,
              keluhan: k.keluhan,
              alergi: <KolomAlergi alergi={k.riwayat_alergi} />,
              status: <StatusKunjungan status={k.status_kunjungan} />,
              aksi: <AksiAntrean k={k} />,
            },
          }))}
        />
      </Card>
    </>
  );
}