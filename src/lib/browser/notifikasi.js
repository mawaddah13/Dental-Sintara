'use client';

// notifikasi kecil (toast) di pojok kanan bawah
import { createContext, useCallback, useContext, useState } from 'react';

export const NotifikasiContext = createContext(() => {});

/** dipakai komponen untuk memunculkan notifikasi: tampilkan('pesan', 'sukses' | 'gagal') */
export function useNotifikasi() {
  return useContext(NotifikasiContext);
}

/** state daftar notifikasi, dipakai oleh komponen toaster */
export function useDaftarNotifikasi() {
  const [daftar, setDaftar] = useState([]);
  const tutup = useCallback((id) => setDaftar((list) => list.filter((n) => n.id !== id)), []);
  const tampilkan = useCallback(
    (pesan, jenis = 'sukses') => {
      const id = Math.random().toString(36).slice(2);
      setDaftar((list) => [...list.slice(-3), { id, pesan, jenis }]);
      let durasi = 3800;
      if (jenis === 'gagal') durasi = 6000;
      setTimeout(() => tutup(id), durasi);
    },
    [tutup],
  );
  return { daftar, tampilkan, tutup };
}
