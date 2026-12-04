'use client';

// menjalankan server action / api lalu menampilkan notifikasi & menyegarkan halaman
import { useCallback, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useNotifikasi } from './notifikasi';
import { periksaForm } from '../validasi';

/**
 * menghasilkan [jalankan, sedang_proses].
 * jalankan menerima fungsi yang mengembalikan { ok, message, redirect }
 */
export function useAksi({ setelahBerhasil } = {}) {
  const tampilkan = useNotifikasi();
  const router = useRouter();
  const [sedangProses, mulai] = useTransition();
  const callback = useRef(setelahBerhasil);
  callback.current = setelahBerhasil;

  const jalankan = useCallback(
    (fungsi) =>
      new Promise((selesai) => {
        mulai(async () => {
          let hasil;
          try {
            hasil = await fungsi();
          } catch (err) {
            hasil = { ok: false, message: err.message };
          }
          if (!hasil || hasil.ok === false) {
            let pesan = 'Terjadi kesalahan.';
            if (hasil && hasil.message) pesan = hasil.message;
            tampilkan(pesan, 'gagal');
            selesai(hasil);
            return;
          }
          if (hasil.message) tampilkan(hasil.message);
          if (callback.current) callback.current(hasil);
          if (hasil.redirect) router.push(hasil.redirect);
          router.refresh();
          selesai(hasil);
        });
      }),
    [router, tampilkan],
  );
  return [jalankan, sedangProses];
}

/**
 * form dengan pemeriksaan input di browser sebelum dikirim.
 * format aturan ada di lib/validasi.js, fungsi kirim mengembalikan { ok, message }
 */
export function useForm({ aturan = {}, kirim, setelahBerhasil, saatTidakValid }) {
  const [errors, setErrors] = useState({});
  const [jalankan, sedangProses] = useAksi({ setelahBerhasil });
  const tampilkan = useNotifikasi();

  const kirimForm = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    const hasilCek = periksaForm(data, aturan);
    setErrors(hasilCek);
    if (Object.keys(hasilCek).length > 0) {
      tampilkan('Periksa kembali isian yang ditandai merah.', 'gagal');
      // form bertahap memakai ini untuk kembali ke langkah yang masih salah
      if (saatTidakValid) saatTidakValid(hasilCek);
      return;
    }
    jalankan(() => kirim(data, formData));
  };

  /**
   * untuk form bertahap: periksa sebagian field saja (field pada satu langkah).
   * mengembalikan true bila semua field tersebut sudah benar.
   */
  const periksaLangkah = (form, daftarNama) => {
    const data = Object.fromEntries(new FormData(form).entries());
    const aturanLangkah = {};
    for (const nama of daftarNama) {
      if (aturan[nama]) aturanLangkah[nama] = aturan[nama];
    }
    const hasilCek = periksaForm(data, aturanLangkah);
    setErrors((lama) => {
      const baru = { ...lama };
      for (const nama of daftarNama) delete baru[nama];
      return { ...baru, ...hasilCek };
    });
    if (Object.keys(hasilCek).length > 0) {
      tampilkan('Lengkapi isian yang ditandai merah sebelum lanjut.', 'gagal');
      return false;
    }
    return true;
  };

  // error di satu field hilang begitu field tersebut diubah
  const saatDiubah = (e) => {
    const nama = e.target.name;
    if (nama && errors[nama]) {
      setErrors((lama) => {
        const baru = { ...lama };
        delete baru[nama];
        return baru;
      });
    }
  };

  return { errors, kirimForm, saatDiubah, periksaLangkah, sedangProses };
}