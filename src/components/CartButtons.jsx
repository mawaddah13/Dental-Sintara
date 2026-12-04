'use client';

// tombol yang berinteraksi dengan keranjang obat (disimpan di browser)
import { useRouter } from 'next/navigation';
import { FiPlus, FiShoppingCart } from 'react-icons/fi';
import { Button } from './ui';
import { tambahKeKeranjang, tebusResep } from '@/lib/browser/keranjang';
import { useNotifikasi } from '@/lib/browser/notifikasi';

export function TombolTambahKeranjang({ obat, isPasien }) {
  const router = useRouter();
  const tampilkan = useNotifikasi();

  if (obat.butuh_resep) {
    let tujuan = '/login?next=/portal/riwayat';
    if (isPasien) tujuan = '/portal/riwayat';
    return (
      <Button size="sm" variant="lembut" href={tujuan}>
        Tebus resep
      </Button>
    );
  }
  if (obat.stok <= 0) {
    return (
      <Button size="sm" disabled>
        Habis
      </Button>
    );
  }
  const klik = () => {
    if (!isPasien) {
      router.push('/login?next=/obat');
      return;
    }
    tambahKeKeranjang(obat);
    tampilkan(`${obat.nama_obat} masuk ke keranjang.`);
  };
  return (
    <Button size="sm" onClick={klik}>
      <FiPlus /> Tambah
    </Button>
  );
}

/** tebus resep otomatis: masukkan seluruh obat resep ke keranjang lalu buka keranjang */
export function TombolTebusResep({ kunjungan, items }) {
  const router = useRouter();
  const tampilkan = useNotifikasi();
  const klik = () => {
    const { masuk, habis } = tebusResep(kunjungan, items);
    if (masuk.length === 0) {
      tampilkan('Seluruh obat pada resep ini sedang kosong. Hubungi apotek klinik.', 'gagal');
      return;
    }
    if (habis.length > 0) tampilkan(`Stok habis, tidak dimasukkan: ${habis.join(', ')}.`, 'gagal');
    else tampilkan('Seluruh obat resep masuk ke keranjang.');
    router.push('/keranjang');
  };
  return (
    <Button size="sm" variant="biru" onClick={klik}>
      <FiShoppingCart /> Tebus Resep Otomatis
    </Button>
  );
}
