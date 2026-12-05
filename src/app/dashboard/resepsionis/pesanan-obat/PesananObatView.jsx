'use client';

// tampilan verifikasi pesanan obat
import { TombolAksi } from '@/components/Actions';
import FilterBar from '@/components/FilterBar';
import TransaksiTable from '@/components/TransaksiTable';
import { Card, PageHeader, Tooltip } from '@/components/ui';
import { STATUS_TRANSAKSI, TRANSAKSI_AKTIF } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { apiTransaksi } from '@/lib/browser/api';

function AksiPesanan({ t }) {
  if (!TRANSAKSI_AKTIF.includes(t.status_transaksi)) return <span className="hidden lg:inline text-teks-pudar">-</span>;
  const kurang = t.items.find((i) => i.status_persetujuan !== 'ditolak' && i.jumlah > i.stok);
  const menunggu = t.items.filter((i) => i.status_persetujuan === 'menunggu').length;
  let alasanKonfirmasi = null;
  if (kurang) alasanKonfirmasi = `Stok ${kurang.nama_obat} tersisa ${kurang.stok}, pesanan belum bisa dikonfirmasi.`;
  if (menunggu > 0) alasanKonfirmasi = `${menunggu} obat pilihan pasien belum diputuskan. Pilih Boleh atau Tidak dulu.`;
  return (
    <>
      {t.status_transaksi === 'menunggu_konfirmasi' && (
        <Tooltip teks={alasanKonfirmasi}>
          <TombolAksi size="xs" disabled={Boolean(alasanKonfirmasi)} onRun={() => apiTransaksi.ubahStatus(t.id, 'siap_diambil')}>
            Konfirmasi
          </TombolAksi>
        </Tooltip>
      )}
      {t.status_transaksi === 'siap_diambil' && (
        <TombolAksi size="xs" variant="sukses" konfirmasi="Pembayaran sudah diterima di kasir? Stok obat akan dikurangi." onRun={() => apiTransaksi.ubahStatus(t.id, 'selesai')}>
          Lunas & diserahkan
        </TombolAksi>
      )}
      <TombolAksi size="xs" variant="bahaya" konfirmasi="Batalkan pesanan ini?" onRun={() => apiTransaksi.ubahStatus(t.id, 'batal')}>
        Batalkan
      </TombolAksi>
    </>
  );
}

/** keputusan resepsionis untuk obat pilihan pasien sendiri (obat dari resep dokter tidak perlu diputuskan) */
function AksiItem({ t, i }) {
  if (t.status_transaksi !== 'menunggu_konfirmasi' || i.sumber !== 'mandiri') return null;
  return (
    <span className="inline-flex gap-1">
      {i.status_persetujuan !== 'disetujui' && (
        <TombolAksi size="xs" variant="sukses" onRun={() => apiTransaksi.putuskanItem(t.id, i.detail_id, 'disetujui')}>
          Boleh
        </TombolAksi>
      )}
      {i.status_persetujuan !== 'ditolak' && (
        <TombolAksi
          size="xs"
          variant="bahaya"
          konfirmasi={`Tolak ${i.nama_obat}? Obat ini tidak akan dihitung di pesanan.`}
          onRun={() => apiTransaksi.putuskanItem(t.id, i.detail_id, 'ditolak')}
        >
          Tidak
        </TombolAksi>
      )}
    </span>
  );
}

export default function PesananObatView({ filter, transaksi }) {
  return (
    <>
      <PageHeader title="Verifikasi pesanan obat" subtitle="Putuskan obat pilihan pasien (Boleh / Tidak), konfirmasi pesanan, siapkan obat, lalu selesaikan setelah pembayaran diterima. Stok berkurang saat pesanan selesai." />
      <Card>
        <FilterBar
          action="/dashboard/resepsionis/pesanan-obat"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama pasien, No. RM, kode transaksi' },
            { name: 'status', label: 'Status', type: 'select', all: 'Semua status', options: Object.entries(STATUS_TRANSAKSI).map(([value, s]) => ({ value, label: s.label })) },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.transaksi },
          ]}
        />
        <TransaksiTable transaksi={transaksi} tampilPasien tampilStok empty="Tidak ada pesanan obat pada filter ini." aksi={(t) => <AksiPesanan t={t} />} aksiItem={(t, i) => <AksiItem t={t} i={i} />} />
      </Card>
    </>
  );
}
