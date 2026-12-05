'use client';

// keranjang obat pasien (disimpan di localstorage browser)
import { useEffect, useState } from 'react';

// nama kunci diganti supaya isi keranjang versi lama (kolom obat_id) tidak terbaca
const KEY = 'ds_keranjang';
const EVENT = 'ds-cart-change';
const KOSONG = { fk_kunjungan_id: null, kode_kunjungan: null, items: [] };

export function bacaKeranjang() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && Array.isArray(raw.items)) return { ...KOSONG, ...raw };
  } catch {
    /* diabaikan */
  }
  return { ...KOSONG, items: [] };
}

function tulisKeranjang(keranjang) {
  try {
    localStorage.setItem(KEY, JSON.stringify(keranjang));
  } catch {
    /* penyimpanan browser tidak tersedia */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function kosongkanKeranjang() {
  tulisKeranjang({ ...KOSONG, items: [] });
}

export function tambahKeKeranjang(obat) {
  const keranjang = bacaKeranjang();
  const ada = keranjang.items.find((i) => i.fk_obat_id === obat.id);
  if (ada) {
    // obat dari resep tidak boleh melebihi jumlah resep dokter
    let maks = obat.stok;
    if (ada.maks_resep !== null && ada.maks_resep !== undefined) maks = Math.min(obat.stok, ada.maks_resep);
    ada.jumlah = Math.min(ada.jumlah + 1, maks);
  } else {
    keranjang.items.push({
      fk_obat_id: obat.id,
      nama_obat: obat.nama_obat,
      satuan: obat.satuan,
      harga: Number(obat.harga),
      stok: obat.stok,
      butuh_resep: obat.butuh_resep,
      jumlah: 1,
      maks_resep: null,
    });
  }
  tulisKeranjang(keranjang);
}

export function ubahJumlah(obatId, delta) {
  const keranjang = bacaKeranjang();
  const item = keranjang.items.find((i) => i.fk_obat_id === obatId);
  if (!item) return;
  let maks = item.stok;
  if (item.maks_resep !== null && item.maks_resep !== undefined) maks = Math.min(item.stok, item.maks_resep);
  item.jumlah = Math.max(1, Math.min(maks, item.jumlah + delta));
  tulisKeranjang(keranjang);
}

export function hapusItem(obatId) {
  const keranjang = bacaKeranjang();
  keranjang.items = keranjang.items.filter((i) => i.fk_obat_id !== obatId);
  if (!keranjang.items.some((i) => i.dari_resep)) {
    keranjang.fk_kunjungan_id = null;
    keranjang.kode_kunjungan = null;
  }
  tulisKeranjang(keranjang);
}

/**
 * tebus resep otomatis: isi keranjang dengan obat resep yang stoknya tersedia.
 * mengembalikan { masuk: [nama obat], habis: [nama obat] }
 */
export function tebusResep(kunjungan, items) {
  const masuk = [];
  const habis = [];
  const siap = [];
  for (const i of items) {
    if (!i.tersedia || i.stok <= 0) {
      habis.push(i.nama_obat);
      continue;
    }
    masuk.push(i.nama_obat);
    // semua obat dari resep dibatasi jumlah resep, supaya tetap tercatat sebagai obat resep
    siap.push({ ...i, jumlah: Math.min(i.jumlah, i.stok), dari_resep: true, maks_resep: i.jumlah });
  }
  if (siap.length) tulisKeranjang({ fk_kunjungan_id: kunjungan.id, kode_kunjungan: kunjungan.kode_kunjungan, items: siap });
  return { masuk, habis };
}

export function useKeranjang() {
  const [keranjang, setKeranjang] = useState(KOSONG);
  useEffect(() => {
    const sync = () => setKeranjang(bacaKeranjang());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const jumlah = keranjang.items.reduce((n, i) => n + i.jumlah, 0);
  const total = keranjang.items.reduce((n, i) => n + i.harga * i.jumlah, 0);
  return { ...keranjang, jumlah, total, dariResep: keranjang.items.some((i) => i.dari_resep) };
}