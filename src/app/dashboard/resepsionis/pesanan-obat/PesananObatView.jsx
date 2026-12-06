'use client';

// tampilan verifikasi pesanan obat. tombol di tabel hanya membuka modal; modalnya dirender di luar kartu
import { useState } from 'react';
import { ModalAlasan, ModalKonfirmasi, TombolAksi } from '@/components/Actions';
import FilterBar from '@/components/FilterBar';
import TransaksiTable from '@/components/TransaksiTable';
import { Button, Card, PageHeader, Tooltip } from '@/components/ui';
import { STATUS_TRANSAKSI, TRANSAKSI_AKTIF } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { ATURAN } from '@/lib/validasi';
import { apiTransaksi } from '@/lib/browser/api';

// tombol di kolom aksi desktop dibuat selebar wadahnya dengan teks di tengah
const TOMBOL_SAMA = 'justify-center text-center xl:w-full';

function AksiPesanan({ t, onKonfirmasi, onAlasan }) {
  if (!TRANSAKSI_AKTIF.includes(t.status_transaksi)) return <span className="hidden lg:inline text-teks-pudar">-</span>;
  const kurang = t.items.find((i) => i.status_persetujuan !== 'ditolak' && i.jumlah > i.stok);
  const menunggu = t.items.filter((i) => i.status_persetujuan === 'menunggu').length;
  let alasanKonfirmasi = null;
  if (kurang) alasanKonfirmasi = `Stok ${kurang.nama_obat} tersisa ${kurang.stok}, pesanan belum bisa dikonfirmasi.`;
  if (menunggu > 0) alasanKonfirmasi = `${menunggu} obat keras belum diputuskan. Pilih Setujui atau Tolak dulu.`;
  // desktop: tombol disusun atas-bawah dalam wadah selebar tetap, semua tombol sama lebar & teks di tengah
  return (
    <div className="flex flex-wrap gap-2 xl:ml-auto xl:w-full xl:max-w-40 xl:flex-col xl:gap-1.5">
      {t.status_transaksi === 'menunggu_konfirmasi' && (
        <Tooltip teks={alasanKonfirmasi} className="xl:w-full">
          <TombolAksi size="xs" className={TOMBOL_SAMA} disabled={Boolean(alasanKonfirmasi)} onRun={() => apiTransaksi.ubahStatus(t.id, 'siap_diambil')}>
            Konfirmasi
          </TombolAksi>
        </Tooltip>
      )}
      {t.status_transaksi === 'siap_diambil' && (
        <Button
          size="xs"
          variant="sukses"
          className={TOMBOL_SAMA}
          onClick={() =>
            onKonfirmasi({
              pesan: 'Pembayaran sudah diterima di kasir? Stok obat akan dikurangi.',
              label: 'Lunas & diserahkan',
              variant: 'sukses',
              onRun: () => apiTransaksi.ubahStatus(t.id, 'selesai'),
            })
          }
        >
          Lunas & diserahkan
        </Button>
      )}
      <Button
        size="xs"
        variant="bahaya"
        className={TOMBOL_SAMA}
        onClick={() =>
          onAlasan({
            judul: 'Batalkan pesanan',
            keterangan: `${t.kode_transaksi}, ${t.nama_pasien}. Alasan ini akan terlihat oleh pasien.`,
            labelKirim: 'Batalkan pesanan',
            placeholder: 'Contoh: pasien tidak datang mengambil obat',
            onKirim: (alasan) => apiTransaksi.ubahStatus(t.id, 'batal', alasan),
          })
        }
      >
        Batalkan
      </Button>
    </div>
  );
}

/** keputusan resepsionis untuk obat keras pilihan pasien (obat resep & obat bebas tidak perlu diputuskan) */
function AksiItem({ t, i, onAlasan }) {
  if (t.status_transaksi !== 'menunggu_konfirmasi' || i.sumber !== 'mandiri' || !i.butuh_resep) return null;
  return (
    <>
      {i.status_persetujuan !== 'disetujui' && (
        <TombolAksi size="xs" variant="sukses" onRun={() => apiTransaksi.putuskanItem(t.id, i.detail_id, 'disetujui')}>
          Setujui
        </TombolAksi>
      )}
      {i.status_persetujuan !== 'ditolak' && (
        <Button
          size="xs"
          variant="bahaya"
          onClick={() =>
            onAlasan({
              judul: `Tolak ${i.nama_obat}`,
              keterangan: 'Obat ini tidak akan dihitung di total pesanan. Alasan ini akan terlihat oleh pasien.',
              labelKirim: 'Tolak obat',
              placeholder: 'Contoh: obat keras ini perlu pemeriksaan dokter terlebih dahulu',
              aturan: ATURAN.alasanTolak,
              onKirim: (alasan) => apiTransaksi.putuskanItem(t.id, i.detail_id, 'ditolak', alasan),
            })
          }
        >
          Tolak
        </Button>
      )}
    </>
  );
}

export default function PesananObatView({ filter, transaksi = [] }) {
  const [konfirmasi, setKonfirmasi] = useState(null);
  const [alasan, setAlasan] = useState(null);
  return (
    <>
      <PageHeader title="Verifikasi pesanan obat" subtitle="Setujui atau tolak obat keras pilihan pasien, konfirmasi pesanan, siapkan obat, lalu selesaikan setelah pembayaran diterima. Stok berkurang saat pesanan selesai." />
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
        <TransaksiTable
          transaksi={transaksi}
          tampilPasien
          tampilStok
          empty="Tidak ada pesanan obat pada filter ini."
          aksi={(t) => <AksiPesanan t={t} onKonfirmasi={setKonfirmasi} onAlasan={setAlasan} />}
          aksiItem={(t, i) => <AksiItem t={t} i={i} onAlasan={setAlasan} />}
        />
      </Card>

      {/* modal di lapisan paling luar halaman supaya latarnya menutupi seluruh layar termasuk sidebar */}
      <ModalKonfirmasi data={konfirmasi} onClose={() => setKonfirmasi(null)} />
      <ModalAlasan data={alasan} onClose={() => setAlasan(null)} />
    </>
  );
}