// pemeriksaan input. bagian atas dipakai server, bagian bawah dipakai form di browser.
import { DOMAIN_RESMI } from './konstanta';

/** error dengan pesan yang aman ditampilkan ke pengguna */
export class ErrorAplikasi extends Error {
  constructor(pesan, status = 400) {
    super(pesan);
    this.status = status;
  }
}

function teksDari(nilai) {
  if (typeof nilai === 'string') return nilai.trim();
  if (typeof nilai === 'number') return String(nilai);
  return '';
}

export function wajibTeks(nilai, label, { min = 1, maks = 500 } = {}) {
  const v = teksDari(nilai);
  if (v.length === 0) throw new ErrorAplikasi(`${label} wajib diisi.`);
  if (v.length < min) throw new ErrorAplikasi(`${label} minimal ${min} karakter.`);
  if (v.length > maks) throw new ErrorAplikasi(`${label} maksimal ${maks} karakter.`);
  return v;
}

export function opsiTeks(nilai, maks = 2000) {
  const v = teksDari(nilai);
  if (v.length > maks) throw new ErrorAplikasi(`Teks maksimal ${maks} karakter.`);
  if (v.length === 0) return null;
  return v;
}

export function wajibBulat(nilai, label, { min = -Infinity, maks = Infinity } = {}) {
  const n = Number(nilai);
  if (nilai === '' || nilai === null || nilai === undefined || !Number.isInteger(n)) {
    throw new ErrorAplikasi(`${label} harus berupa bilangan bulat.`);
  }
  if (n < min) throw new ErrorAplikasi(`${label} minimal ${min}.`);
  if (n > maks) throw new ErrorAplikasi(`${label} maksimal ${maks}.`);
  return n;
}

export function wajibAngka(nilai, label, { min = 0 } = {}) {
  const n = Number(nilai);
  if (nilai === '' || nilai === null || nilai === undefined || !Number.isFinite(n)) {
    throw new ErrorAplikasi(`${label} harus berupa angka.`);
  }
  if (n < min) throw new ErrorAplikasi(`${label} minimal ${min}.`);
  return n;
}

export function wajibPilihan(nilai, label, pilihan) {
  if (!pilihan.includes(nilai)) throw new ErrorAplikasi(`${label} tidak valid.`);
  return nilai;
}

export function wajibTanggal(nilai, label) {
  if (typeof nilai !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(nilai) || Number.isNaN(Date.parse(nilai))) {
    throw new ErrorAplikasi(`${label} tidak valid (format yyyy-mm-dd).`);
  }
  return nilai;
}

export function wajibJam(nilai, label) {
  if (typeof nilai !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(nilai)) {
    throw new ErrorAplikasi(`${label} tidak valid (format jj:mm).`);
  }
  return nilai.slice(0, 5);
}

export function wajibEmail(nilai) {
  const v = teksDari(nilai).toLowerCase();
  if (!POLA_EMAIL.test(v) || v.length > 150) throw new ErrorAplikasi('Format email tidak valid.');
  return v;
}

export function wajibPassword(nilai) {
  if (typeof nilai !== 'string' || nilai.length < 8) throw new ErrorAplikasi('Password minimal 8 karakter.');
  if (nilai.length > 72) throw new ErrorAplikasi('Password maksimal 72 karakter.');
  return nilai;
}

export function wajibNik(nilai) {
  const v = teksDari(nilai);
  if (!/^\d{16}$/.test(v)) throw new ErrorAplikasi('NIK harus 16 digit angka.');
  return v;
}

export function wajibTelepon(nilai, label = 'Nomor telepon') {
  const v = teksDari(nilai);
  const digit = v.replace(/\D/g, '');
  if (!/^[0-9+\-\s()]+$/.test(v) || digit.length < 9 || digit.length > 15) {
    throw new ErrorAplikasi(`${label} harus 9 sampai 15 digit angka.`);
  }
  return v;
}

/** checkbox dari form ('on') atau boolean dari json */
export function nilaiBoolean(nilai) {
  return nilai === true || nilai === 'on' || nilai === 'true';
}

/** boolean dengan nilai bawaan bila field tidak dikirim sama sekali */
export function booleanBawaan(nilai, bawaan = true) {
  if (nilai === undefined || nilai === null) return bawaan;
  return nilaiBoolean(nilai);
}

/* pemeriksaan form di browser */

export const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cekSatuField(nilai, aturan, semuaData) {
  const v = teksDari(nilai);
  const label = aturan.label;
  if (v.length === 0) {
    if (aturan.wajib) return `${label} wajib diisi.`;
    return null;
  }
  if (aturan.min && v.length < aturan.min) return `${label} minimal ${aturan.min} karakter.`;
  if (aturan.maks && v.length > aturan.maks) return `${label} maksimal ${aturan.maks} karakter.`;

  if (aturan.jenis === 'email' && !POLA_EMAIL.test(v)) return 'Format email belum benar, contoh: nama@gmail.com';
  if (aturan.jenis === 'nik' && !/^\d{16}$/.test(v)) return 'NIK harus 16 digit angka sesuai KTP.';
  if (aturan.jenis === 'telepon') {
    const digit = v.replace(/\D/g, '');
    if (!/^[0-9+\-\s()]+$/.test(v) || digit.length < 9 || digit.length > 15) return 'Nomor telepon harus 9 sampai 15 digit angka.';
  }
  if (aturan.jenis === 'tanggal-lahir') {
    const hariIni = new Date().toISOString().slice(0, 10);
    if (v > hariIni) return 'Tanggal lahir tidak boleh melebihi hari ini.';
    if (v < '1900-01-01') return 'Tanggal lahir tidak masuk akal.';
    const batasMin = new Date();
    batasMin.setMonth(batasMin.getMonth() - 6);
    if (v > batasMin.toISOString().slice(0, 10)) return 'Pasien minimal berusia 6 bulan.';
  }
  if (aturan.jenis === 'angka') {
    const n = Number(v);
    if (!Number.isFinite(n)) return `${label} harus berupa angka.`;
    if (aturan.bulat && !Number.isInteger(n)) return `${label} harus bilangan bulat.`;
    if (aturan.nilaiMin !== undefined && n < aturan.nilaiMin) return `${label} minimal ${aturan.nilaiMin}.`;
    if (aturan.nilaiMaks !== undefined && n > aturan.nilaiMaks) return `${label} maksimal ${aturan.nilaiMaks}.`;
  }
  if (aturan.domain === 'resmi' && !v.toLowerCase().endsWith(DOMAIN_RESMI)) return `Email wajib berakhiran ${DOMAIN_RESMI}.`;
  if (aturan.domain === 'umum' && v.toLowerCase().endsWith(DOMAIN_RESMI)) {
    return `Email ${DOMAIN_RESMI} khusus akun internal. Gunakan email pribadi.`;
  }
  if (aturan.samaDengan && v !== teksDari(semuaData[aturan.samaDengan])) return 'Konfirmasi password belum sama.';
  if (aturan.setelah && v <= teksDari(semuaData[aturan.setelah])) return `${label} harus lebih besar dari ${aturan.labelSetelah}.`;
  return null;
}

/**
 * memeriksa data form berdasarkan aturan, mengembalikan { nama_field: pesan }.
 * contoh aturan: { email: { label: 'email', wajib: true, jenis: 'email' } }
 */
export function periksaForm(data, aturan) {
  const errors = {};
  for (const [nama, a] of Object.entries(aturan)) {
    const pesan = cekSatuField(data[nama], a, data);
    if (pesan) errors[nama] = pesan;
  }
  return errors;
}

// aturan form yang dipakai lebih dari satu halaman
export const ATURAN = {
  login: {
    email: { label: 'Email', wajib: true, jenis: 'email' },
    password: { label: 'Password', wajib: true },
  },
  pasien: {
    nik: { label: 'NIK', wajib: true, jenis: 'nik' },
    tgl_lahir: { label: 'Tanggal lahir', wajib: true, jenis: 'tanggal-lahir' },
    jenis_kelamin: { label: 'Jenis kelamin', wajib: true },
    no_telepon: { label: 'Nomor telepon', wajib: true, jenis: 'telepon' },
    alamat: { label: 'Alamat', wajib: true, min: 5, maks: 500 },
    riwayat_alergi: { label: 'Riwayat alergi', maks: 500 },
  },
  daftar: {
    nama_lengkap: { label: 'Nama lengkap', wajib: true, min: 3, maks: 120 },
    email: { label: 'Email', wajib: true, jenis: 'email', domain: 'umum', maks: 150 },
    password: { label: 'Password', wajib: true, min: 8, maks: 72 },
    password2: { label: 'Ulangi password', wajib: true, samaDengan: 'password' },
  },
  keluhan: {
    keluhan: { label: 'Keluhan', wajib: true, min: 5, maks: 1000 },
  },
  alasanBatal: {
    alasan: { label: 'Alasan pembatalan', wajib: true, min: 5, maks: 500 },
  },
  pemeriksaan: {
    fk_layanan_id: { label: 'Layanan', wajib: true },
    diagnosa: { label: 'Diagnosa', wajib: true, min: 3, maks: 2000 },
    tindakan_detail: { label: 'Rincian tindakan', wajib: true, min: 3, maks: 2000 },
    catatan_dokter: { label: 'Catatan dokter', maks: 2000 },
  },
};
