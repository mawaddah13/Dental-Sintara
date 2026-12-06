'use client';

// keranjang obat pasien. isinya tersimpan di basis data (tabel keranjang_obat & detail_keranjang_obat),
// jadi keranjang tidak hilang saat pasien keluar lalu masuk kembali
import { useEffect, useState } from 'react';
import { apiKeranjang } from './api';

const EVENT = 'ds-cart-change';
const KOSONG = { fk_kunjungan_id: null, kode_kunjungan: null, items: [] };

// satu salinan isi keranjang dipakai bersama oleh navbar & halaman keranjang
let isi = KOSONG;
// true setelah percobaan memuat pertama selesai, berhasil maupun gagal
let sudahMuat = false;
let sedangMuat = false;

function siarkan() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT));
}

/** hasil api yang memuat keranjang terbaru langsung dipakai, hasil yang gagal dibiarkan apa adanya */
function simpan(hasil) {
  if (hasil && hasil.ok !== false && hasil.keranjang) {
    isi = hasil.keranjang;
    sudahMuat = true;
    siarkan();
  }
  return hasil;
}

export async function muatKeranjang() {
  if (sedangMuat) return { ok: true };
  sedangMuat = true;
  const hasil = await apiKeranjang.isi();
  if (hasil && hasil.ok !== false && hasil.keranjang) isi = hasil.keranjang;
  sudahMuat = true;
  sedangMuat = false;
  siarkan();
  return hasil;
}

/**
 * dipakai setelah login, setelah keluar & setelah pesanan dibuat.
 * hanya salinan di memori yang dibuang, isi keranjang di basis data tidak disentuh
 */
export function segarkanKeranjang() {
  isi = KOSONG;
  sudahMuat = false;
  sedangMuat = false;
  siarkan();
  muatKeranjang();
}

export async function tambahKeKeranjang(obat) {
  return simpan(await apiKeranjang.tambah(obat.id));
}

export async function ubahJumlah(obatId, delta) {
  return simpan(await apiKeranjang.ubah(obatId, delta));
}

export async function hapusItem(obatId) {
  return simpan(await apiKeranjang.hapus(obatId));
}

export async function kosongkanKeranjang() {
  return simpan(await apiKeranjang.kosongkan());
}

/** tebus resep otomatis: server yang memilih obat resep mana yang stoknya masih ada */
export async function tebusResep(kunjungan) {
  return simpan(await apiKeranjang.tebus(kunjungan.id));
}

/**
 * isi keranjang beserta jumlah item & totalnya.
 * aktif = false dipakai pengunjung yang belum login, supaya api keranjang tidak dipanggil
 */
export function useKeranjang(aktif = true) {
  const [data, setData] = useState(isi);
  const [memuat, setMemuat] = useState(true);
  useEffect(() => {
    if (!aktif) {
      setMemuat(false);
      return;
    }
    const sync = () => {
      setData(isi);
      setMemuat(!sudahMuat);
    };
    window.addEventListener(EVENT, sync);
    if (sudahMuat) sync();
    else muatKeranjang();
    return () => window.removeEventListener(EVENT, sync);
  }, [aktif]);
  const jumlah = data.items.reduce((n, i) => n + i.jumlah, 0);
  const total = data.items.reduce((n, i) => n + i.harga * i.jumlah, 0);
  return { ...data, jumlah, total, memuat, dariResep: data.items.some((i) => i.dari_resep) };
}