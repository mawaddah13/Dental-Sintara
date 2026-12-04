'use client';

// tampilan semua kunjungan (resepsionis)
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Card, PageHeader, StatusKunjungan } from '@/components/ui';
import { STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { jam, strip, tanggalHari } from '@/lib/format';

function jenisKunjungan(jenis) {
  if (jenis === 'walk-in') return 'Walk-in';
  return 'Booking';
}

export default function SemuaKunjunganView({ filter, kunjungan }) {
  return (
    <>
      <PageHeader title="Semua kunjungan" subtitle={`${kunjungan.length} kunjungan ditampilkan. Saring berdasarkan tanggal, status, atau nama.`} />
      <Card>
        <FilterBar
          action="/dashboard/resepsionis/kunjungan"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Pasien, dokter, No. RM, kode' },
            { name: 'dari', label: 'Dari tanggal', type: 'date' },
            { name: 'sampai', label: 'Sampai tanggal', type: 'date' },
            { name: 'status', label: 'Status', type: 'select', all: 'Semua status', options: Object.entries(STATUS_KUNJUNGAN).map(([value, s]) => ({ value, label: s.label })) },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.kunjungan },
          ]}
        />
        <DataTable
          empty="Tidak ada kunjungan pada filter ini."
          columns={[
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'kode', label: 'Kode', role: 'subtitle' },
            { key: 'tanggal', label: 'Tanggal & sesi' },
            { key: 'dokter', label: 'Dokter' },
            { key: 'antrean', label: 'Antrean' },
            { key: 'jenis', label: 'Jenis' },
            { key: 'keluhan', label: 'Keluhan' },
            { key: 'status', label: 'Status', role: 'badge' },
          ]}
          rows={kunjungan.map((k) => ({
            id: k.id,
            avatar: k.nama_pasien,
            cells: {
              pasien: k.nama_pasien,
              kode: `${k.kode_kunjungan}, ${k.no_rekam_medis}`,
              tanggal: (
                <>
                  {tanggalHari(k.tanggal_kunjungan)}
                  <div className="text-xs text-teks-pudar">
                    {jam(k.jam_mulai)}–{jam(k.jam_selesai)}
                  </div>
                </>
              ),
              dokter: (
                <>
                  {k.nama_dokter}
                  <div className="text-xs text-teks-pudar">{k.spesialisasi}</div>
                </>
              ),
              antrean: strip(k.nomor_antrean),
              jenis: jenisKunjungan(k.jenis_kunjungan),
              keluhan: (
                <>
                  {k.keluhan}
                  {k.alasan_batal && <div className="text-xs text-merah">Batal: {k.alasan_batal}</div>}
                </>
              ),
              status: <StatusKunjungan status={k.status_kunjungan} />,
            },
          }))}
        />
      </Card>
    </>
  );
}
