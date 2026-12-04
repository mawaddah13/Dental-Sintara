'use client';

// tampilan riwayat pemeriksaan dokter
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, PageHeader } from '@/components/ui';
import { URUTAN } from '@/data/navigasi';
import { tanggal } from '@/lib/format';

export default function RiwayatPeriksaView({ filter, rows }) {
  return (
    <>
      <PageHeader title="Riwayat pemeriksaan" subtitle="Seluruh pasien yang sudah Anda periksa." />
      <Card>
        <FilterBar
          action="/dashboard/dokter/riwayat"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari pasien / No. RM', type: 'search', placeholder: 'Nama atau DS-RM-…' },
            { name: 'dari', label: 'Dari tanggal', type: 'date' },
            { name: 'sampai', label: 'Sampai tanggal', type: 'date' },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.riwayat },
          ]}
        />
        <DataTable
          empty="Belum ada pemeriksaan pada filter ini."
          columns={[
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'tanggal', label: 'Tanggal' },
            { key: 'layanan', label: 'Layanan' },
            { key: 'diagnosa', label: 'Diagnosa' },
            { key: 'resep', label: 'Item resep' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={rows.map((r) => ({
            id: r.id,
            avatar: r.nama_pasien,
            cells: {
              pasien: r.nama_pasien,
              rm: r.no_rekam_medis,
              tanggal: tanggal(r.tanggal_kunjungan),
              layanan: r.nama_layanan,
              diagnosa: r.diagnosa,
              resep: `${r.jumlah_resep} obat`,
              aksi: (
                <Button size="xs" variant="kaca" href={`/dashboard/dokter/periksa/${r.id}`}>
                  Detail
                </Button>
              ),
            },
          }))}
        />
      </Card>
    </>
  );
}
