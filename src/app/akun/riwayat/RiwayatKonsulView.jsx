// tampilan riwayat konsultasi: diagnosa, tindakan, resep & tombol tebus resep otomatis
import { FiFileText } from 'react-icons/fi';
import { TombolTebusResep } from '@/components/CartButtons';
import FilterBar from '@/components/FilterBar';
import { Badge, Card, CardHead, Empty, PageHeader, StatusTransaksi } from '@/components/ui';
import { URUTAN } from '@/data/navigasi';
import { rupiah, tanggalHari } from '@/lib/format';

function StatusTebus({ r }) {
  if (r.resep.length === 0) return null;
  if (r.tebus_kode) {
    return (
      <span className="flex items-center gap-2 text-[13px]">
        Sudah ditebus ({r.tebus_kode}) <StatusTransaksi status={r.tebus_status} />
      </span>
    );
  }
  return <TombolTebusResep kunjungan={{ id: r.id, kode_kunjungan: r.kode_kunjungan }} items={r.resep} />;
}

function KartuRiwayat({ r, index }) {
  return (
    <Card as="article" className="animate-stagger" style={{ '--i': index }}>
      <CardHead title={r.nama_layanan} subtitle={`${tanggalHari(r.tanggal_kunjungan)}, ${r.nama_dokter} (${r.spesialisasi}), ${r.kode_kunjungan}`}>
        <Badge warna="hijau">Selesai</Badge>
      </CardHead>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[150px_1fr]">
        <dt className="text-teks-pudar">Keluhan</dt>
        <dd className="mb-2 font-semibold sm:mb-0">{r.keluhan}</dd>
        <dt className="text-teks-pudar">Diagnosa</dt>
        <dd className="mb-2 font-semibold sm:mb-0">{r.diagnosa}</dd>
        <dt className="text-teks-pudar">Tindakan</dt>
        <dd className="mb-2 font-semibold sm:mb-0">{r.tindakan_detail}</dd>
        {r.catatan_dokter && <dt className="text-teks-pudar">Catatan dokter</dt>}
        {r.catatan_dokter && <dd className="font-semibold">{r.catatan_dokter}</dd>}
      </dl>
      <div className="mt-5 rounded-2xl bg-white/60 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <b>Resep obat</b>
          <StatusTebus r={r} />
        </div>
        {r.resep.length === 0 && <p className="text-[13px] text-teks-pudar">Tidak ada obat yang diresepkan pada kunjungan ini.</p>}
        <ul className="grid gap-2">
          {r.resep.map((o) => (
            <li key={o.fk_obat_id} className="flex flex-wrap items-center justify-between gap-2 border-b border-navy/6 pb-2 text-sm last:border-0 last:pb-0">
              <div>
                <div className="font-semibold">{o.nama_obat}</div>
                <div className="text-xs text-teks-pudar">{o.dosis}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-teks-pudar">
                  {o.jumlah} {o.satuan}
                </div>
                <b>{rupiah(o.harga * o.jumlah)}</b>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export default function RiwayatKonsulView({ filter, riwayat }) {
  return (
    <>
      <PageHeader title="Riwayat konsul" subtitle="Hasil pemeriksaan dan resep dari setiap kunjungan yang sudah selesai." />
      <Card className="mb-5 p-4 md:p-4">
        <FilterBar
          action="/akun/riwayat"
          values={filter}
          fields={[
            { name: 'dari', label: 'Dari tanggal', type: 'date' },
            { name: 'sampai', label: 'Sampai tanggal', type: 'date' },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.riwayat },
          ]}
        />
      </Card>
      {riwayat.length === 0 && (
        <Card>
          <Empty icon={<FiFileText size={34} />}>Belum ada riwayat konsultasi pada filter ini. Hasil pemeriksaan muncul setelah dokter menyelesaikan kunjungan Anda.</Empty>
        </Card>
      )}
      <div className="grid gap-5">
        {riwayat.map((r, i) => (
          <KartuRiwayat key={r.id} r={r} index={i} />
        ))}
      </div>
    </>
  );
}
