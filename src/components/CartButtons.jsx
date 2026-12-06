'use client';

// tombol yang berinteraksi dengan keranjang obat (tersimpan di basis data)
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus, FiShoppingCart } from 'react-icons/fi';
import { Button } from './ui';
import { tambahKeKeranjang, tebusResep } from '@/lib/browser/keranjang';
import { useNotifikasi } from '@/lib/browser/notifikasi';

export function TombolTambahKeranjang({ obat, isPasien }) {
  const router = useRouter();
  const tampilkan = useNotifikasi();
  const [sedangProses, setSedangProses] = useState(false);

  if (obat.stok <= 0) {
    return (
      <Button size="sm" disabled>
        Habis
      </Button>
    );
  }
  const klik = async () => {
    if (!isPasien) {
      router.push('/login?next=/obat');
      return;
    }
    setSedangProses(true);
    const hasil = await tambahKeKeranjang(obat);
    setSedangProses(false);
    if (hasil.ok === false) {
      tampilkan(hasil.message, 'gagal');
      return;
    }
    tampilkan(hasil.message);
  };

  let teks = 'Tambah';
  if (sedangProses) teks = 'Menambah…';
  return (
    <Button size="sm" onClick={klik} disabled={sedangProses}>
      <FiPlus /> {teks}
    </Button>
  );
}

/** tebus resep otomatis: seluruh obat resep yang stoknya ada dimasukkan ke keranjang oleh server */
export function TombolTebusResep({ kunjungan }) {
  const router = useRouter();
  const tampilkan = useNotifikasi();
  const [sedangProses, setSedangProses] = useState(false);

  const klik = async () => {
    setSedangProses(true);
    const hasil = await tebusResep(kunjungan);
    setSedangProses(false);
    if (hasil.ok === false) {
      tampilkan(hasil.message, 'gagal');
      return;
    }
    tampilkan(hasil.message);
    router.push('/keranjang');
  };

  let teks = 'Tebus Resep Otomatis';
  if (sedangProses) teks = 'Memproses…';
  return (
    <Button size="sm" variant="biru" onClick={klik} disabled={sedangProses}>
      <FiShoppingCart /> {teks}
    </Button>
  );
}