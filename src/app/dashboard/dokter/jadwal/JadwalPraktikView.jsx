'use client';

// tampilan jadwal praktik dokter
import DataTable from '@/components/DataTable';
import { Card, KuotaText, PageHeader, StatusAktif } from '@/components/ui';
import { jam, tanggal } from '@/lib/format';

export default function JadwalPraktikView({ jadwal }) {
  return (
    <>
      <PageHeader title="Jadwal praktik saya" subtitle="Jadwal diatur oleh admin klinik. Hubungi admin untuk perubahan." />
      <Card>
        <DataTable
          empty="Belum ada jadwal praktik. Minta admin menambahkan jadwal Anda."
          columns={[
            { key: 'hari', label: 'Hari', role: 'title' },
            { key: 'jam', label: 'Jam praktik', role: 'subtitle' },
            { key: 'kuota', label: 'Kuota harian' },
            { key: 'tgl', label: 'Tanggal terdekat' },
            { key: 'sisa', label: 'Sisa kuota', role: 'value' },
            { key: 'status', label: 'Status', role: 'badge' },
          ]}
          rows={jadwal.map((j) => ({
            id: j.id,
            cells: {
              hari: j.hari_praktik,
              jam: `${jam(j.jam_mulai)}–${jam(j.jam_selesai)}`,
              kuota: `${j.kuota_harian} pasien`,
              tgl: tanggal(j.tanggal_terdekat),
              sisa: <KuotaText sisa={j.sisa_kuota} kuota={j.kuota_harian} />,
              status: <StatusAktif aktif={j.status_jadwal === 'aktif'} />,
            },
          }))}
        />
      </Card>
    </>
  );
}
