'use client';

// tampilan keranjang obat + ringkasan pesanan
import { useState } from 'react';
import { FiFileText, FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { Badge, Button, Card, Empty } from '@/components/ui';
import { hapusItem, segarkanKeranjang, ubahJumlah, useKeranjang } from '@/lib/browser/keranjang';
import { apiTransaksi } from '@/lib/browser/api';
import { useAksi } from '@/lib/browser/aksi';
import { useNotifikasi } from '@/lib/browser/notifikasi';
import { rupiah } from '@/lib/format';

function KeranjangMemuat() {
  return (
    <Card>
      <Empty icon={<FiShoppingBag size={36} />}>Memuat keranjang Anda…</Empty>
    </Card>
  );
}

function KeranjangKosong() {
  return (
    <Card>
      <Empty icon={<FiShoppingBag size={36} />}>
        Keranjang masih kosong. Tambahkan produk dari apotek, atau tekan <b>Tebus Resep Otomatis</b> di riwayat konsul.
        <div className="mt-4 flex justify-center gap-2">
          <Button href="/obat" size="sm">
            Buka apotek
          </Button>
          <Button href="/akun/riwayat" size="sm" variant="kaca">
            Riwayat konsul
          </Button>
        </div>
      </Empty>
    </Card>
  );
}

/** obat keras yang dibeli tanpa resep harus disetujui resepsionis. obat bebas & obat resep langsung disetujui */
function perluSetuju(item) {
  return item.butuh_resep && !item.dari_resep;
}

function BarisItem({ item, onUbah, onHapus, sedangProses }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-navy/8 py-4 last:border-0 sm:grid-cols-[1fr_auto_auto_auto]">
      <div>
        <div className="font-semibold">
          {item.nama_obat}{' '}
          {item.dari_resep && (
            <Badge warna="ungu" titik={false}>
              Resep dokter
            </Badge>
          )}
          {!item.dari_resep && (
            <Badge warna="abu" titik={false}>
              Pilihan sendiri
            </Badge>
          )}
        </div>
        <div className="text-xs text-teks-pudar">
          {item.satuan}, {rupiah(item.harga)} per item
        </div>
        {perluSetuju(item) && <div className="mt-0.5 text-xs text-kuning">Obat keras, perlu persetujuan resepsionis</div>}
      </div>
      <div className="inline-flex items-center rounded-full border border-navy/10 bg-white/85">
        <button
          onClick={() => onUbah(item.fk_obat_id, -1)}
          disabled={sedangProses}
          aria-label="Kurangi"
          className="grid size-8 place-items-center text-teks-sedang disabled:opacity-40"
        >
          <FiMinus />
        </button>
        <span className="min-w-7 text-center text-sm font-bold">{item.jumlah}</span>
        <button
          onClick={() => onUbah(item.fk_obat_id, 1)}
          disabled={sedangProses}
          aria-label="Tambah"
          className="grid size-8 place-items-center text-teks-sedang disabled:opacity-40"
        >
          <FiPlus />
        </button>
      </div>
      <b className="text-right whitespace-nowrap">{rupiah(item.harga * item.jumlah)}</b>
      <Button
        variant="bahaya"
        size="ikonKecil"
        onClick={() => onHapus(item.fk_obat_id, item.nama_obat)}
        disabled={sedangProses}
        aria-label={`Hapus ${item.nama_obat}`}
      >
        <FiTrash2 />
      </Button>
    </div>
  );
}

export default function KeranjangView() {
  const keranjang = useKeranjang();
  const tampilkan = useNotifikasi();
  const [sedangUbah, setSedangUbah] = useState(false);
  // keranjang sudah dikosongkan server setelah pesanan dibuat, jadi salinan di browser cukup disegarkan
  const [jalankan, sedangProses] = useAksi({ setelahBerhasil: segarkanKeranjang });

  const buatPesanan = () =>
    jalankan(async () => {
      const hasil = await apiTransaksi.checkout();
      return { ...hasil, redirect: '/akun/pembelian' };
    });

  /** perubahan jumlah & penghapusan item memakai notifikasi, bukan menyegarkan seluruh halaman */
  const kerjakan = async (fungsi, pesanBerhasil) => {
    setSedangUbah(true);
    const hasil = await fungsi();
    setSedangUbah(false);
    if (hasil.ok === false) {
      tampilkan(hasil.message, 'gagal');
      return;
    }
    if (pesanBerhasil) tampilkan(pesanBerhasil);
  };

  const onUbah = (obatId, delta) => kerjakan(() => ubahJumlah(obatId, delta), '');
  const onHapus = (obatId, nama) => kerjakan(() => hapusItem(obatId), `${nama} dikeluarkan dari keranjang.`);

  let teksTombol = 'Buat pesanan';
  if (sedangProses) teksTombol = 'Memproses…';

  return (
    <div className="mx-auto max-w-[1200px] px-5">
      <header className="pt-12 pb-7">
        <h1 className="text-[34px] font-extrabold tracking-[-0.04em] md:text-[56px]">Keranjang obat</h1>
        <p className="mt-2.5 text-teks-sedang">Periksa pesanan Anda. Pembayaran dilakukan di kasir klinik saat mengambil obat.</p>
      </header>

      {keranjang.memuat && <KeranjangMemuat />}
      {!keranjang.memuat && keranjang.items.length === 0 && <KeranjangKosong />}
      {!keranjang.memuat && keranjang.items.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card>
            {keranjang.dariResep && keranjang.kode_kunjungan && (
              <div className="mb-2 flex gap-3 rounded-2xl border border-biru/20 bg-biru/7 p-3.5 text-sm text-biru-hover">
                <FiFileText className="mt-0.5 shrink-0" />
                <span>
                  Berisi obat dari resep kunjungan <b>{keranjang.kode_kunjungan}</b>. Jumlah obat resep tidak dapat melebihi resep dokter.
                </span>
              </div>
            )}
            {keranjang.items.map((item) => (
              <BarisItem key={item.fk_obat_id} item={item} onUbah={onUbah} onHapus={onHapus} sedangProses={sedangUbah} />
            ))}
          </Card>

          <Card as="aside" className="lg:sticky lg:top-28">
            <h2 className="text-lg font-bold">Ringkasan pesanan</h2>
            <div className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-teks-pudar">Jumlah item</span>
                <span>{keranjang.jumlah}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-teks-pudar">Pembayaran</span>
                <span>Di kasir klinik</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-navy/10 pt-3.5 text-xl font-extrabold">
                <span>Total</span>
                <span>{rupiah(keranjang.total)}</span>
              </div>
            </div>
            <Button className="mt-4 w-full" onClick={buatPesanan} disabled={sedangProses || sedangUbah}>
              {teksTombol}
            </Button>
            {keranjang.items.some(perluSetuju) && (
              <p className="mt-3 text-[13px] text-teks-pudar">
                <b>Obat keras</b> tanpa resep perlu disetujui resepsionis sebelum bisa diambil. Obat yang ditolak tidak dihitung di total.
              </p>
            )}
            <p className="mt-3 text-[13px] text-teks-pudar">Stok obat berkurang setelah resepsionis menyelesaikan pesanan Anda di kasir.</p>
          </Card>
        </div>
      )}
    </div>
  );
}