'use client';

// tampilan jadwal praktik dokter
import DataTable from '@/components/DataTable';
import { Card, KuotaText, PageHeader, StatusAktif } from '@/components/ui';
import { jam, tanggal } from '@/lib/format';

/** jadwal yang diliburkan admin hanya tutup pada satu tanggal, lalu aktif kembali pekan berikutnya */
function StatusJadwalDokter({ j }) {
  if (j.status_jadwal === 'aktif') return <StatusAktif aktif />;
  return (
    <span className="grid justify-items-start gap-1">
      <StatusAktif aktif={false} labelNonaktif="Libur" />
      {j.nonaktif_tanggal && <small className="text-[11px] text-teks-pudar">Libur {tanggal(j.nonaktif_tanggal)}, aktif kembali minggu depan</small>}
    </span>
  );
}

export default function JadwalPraktikView({ jadwal }) {
  return (
    <>
      <PageHeader title="Jadwal praktik saya" subtitle="Jadwal hanya dapat dilihat. Perubahan sesi diatur oleh admin klinik." />
      <Card>
        <DataTable
          empty="Belum ada jadwal praktik. Minta admin menambahkan jadwal Anda."
          columns={[
            { key: 'hari', label: 'Hari', role: 'title' },
            { key: 'jam', label: 'Sesi', role: 'subtitle' },
            { key: 'kuota', label: 'Kuota per sesi' },
            { key: 'tgl', label: 'Tanggal terdekat' },
            { key: 'sisa', label: 'Sisa kuota', role: 'value' },
            { key: 'status', label: 'Status', role: 'badge' },
          ]}
          rows={jadwal.map((j) => ({
            id: j.id,
            cells: {
              hari: j.hari_praktik,
              jam: `${jam(j.jam_mulai)} - ${jam(j.jam_selesai)}`,
              kuota: `${j.kuota_harian} pasien`,
              tgl: tanggal(j.tanggal_terdekat),
              sisa: <KuotaText sisa={j.sisa_kuota} kuota={j.kuota_harian} />,
              status: <StatusJadwalDokter j={j} />,
            },
          }))}
        />
      </Card>
    </>
  );
}