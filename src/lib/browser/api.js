'use client';

// pemanggil api route dari browser. selalu mengembalikan { ok, message, ... } dan tidak melempar error.
import { useEffect, useState } from 'react';

async function panggil(url, method = 'GET', body = null) {
  const opsi = { method };
  if (body) {
    opsi.headers = { 'Content-Type': 'application/json' };
    opsi.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, opsi);
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok || data.ok === false) {
      let pesan = `Permintaan gagal (${res.status}).`;
      if (data.message) pesan = data.message;
      return { ok: false, message: pesan };
    }
    return data;
  } catch {
    return { ok: false, message: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.' };
  }
}

export const apiKunjungan = {
  booking: (body) => panggil('/api/kunjungan', 'POST', body),
  batal: (id, alasan) => panggil(`/api/kunjungan/${id}/batal`, 'PATCH', { alasan_batal: alasan }),
  ubahStatus: (id, status) => panggil(`/api/kunjungan/${id}/status`, 'PATCH', { status }),
};

export const apiTransaksi = {
  checkout: (keranjang) => {
    let kunjunganId = null;
    if (keranjang.items.some((i) => i.dari_resep)) kunjunganId = keranjang.fk_kunjungan_id;
    return panggil('/api/transaksi-obat', 'POST', {
      fk_kunjungan_id: kunjunganId,
      items: keranjang.items.map((i) => ({ fk_obat_id: i.fk_obat_id, jumlah: i.jumlah })),
    });
  },
  ubahStatus: (id, status, alasan = '') => panggil(`/api/transaksi-obat/${id}`, 'PATCH', { status, alasan }),
  putuskanItem: (id, detailId, keputusan, alasan = '') => panggil(`/api/transaksi-obat/${id}/item/${detailId}`, 'PATCH', { keputusan, alasan }),
};

/** sesi jadwal + sisa kuota untuk dokter & tanggal yang dipilih (form booking) */
export function useSesiJadwal(dokterId, tanggal) {
  const [sesi, setSesi] = useState([]);
  const [memuat, setMemuat] = useState(false);
  useEffect(() => {
    setSesi([]);
    if (!dokterId || !tanggal) return;
    let dibatalkan = false;
    setMemuat(true);
    panggil(`/api/jadwal?fk_dokter_id=${dokterId}&tanggal=${tanggal}`).then((hasil) => {
      if (dibatalkan) return;
      if (hasil.jadwal) setSesi(hasil.jadwal);
      setMemuat(false);
    });
    return () => {
      dibatalkan = true;
    };
  }, [dokterId, tanggal]);
  return { sesi, memuat };
}

/** pencarian pasien dengan jeda 300 ms (form walk-in) */
export function useCariPasien() {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState([]);
  useEffect(() => {
    if (kata.trim().length < 2) {
      setHasil([]);
      return;
    }
    const timer = setTimeout(() => {
      panggil(`/api/pasien?q=${encodeURIComponent(kata.trim())}`).then((r) => {
        if (r.pasien) setHasil(r.pasien);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [kata]);
  return { kata, setKata, hasil };
}