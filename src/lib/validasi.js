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

/** merapikan nomor HP: buang spasi, tanda hubung & kurung, lalu +62 / 62 di depan diubah menjadi 0. null bila bukan nomor HP Indonesia */
export function rapikanTelepon(nilai) {
  const bersih = teksDari(nilai).replace(/[\s\-()]/g, '');
  if (!/^(\+62|62|0)8[1-9]\d{7,10}$/.test(bersih)) return null;
  return bersih.replace(/^(\+62|62)/, '0');
}

export function wajibTelepon(nilai, label = 'Nomor telepon') {
  const hp = rapikanTelepon(nilai);
  if (!hp) throw new ErrorAplikasi(`${label} harus nomor HP Indonesia, contoh 0812 3456 7890.`);
  return hp;
}

function duaDigit(n) {
  return String(n).padStart(2, '0');
}

// isian alergi yang artinya "tidak ada alergi", dibakukan menjadi 'Tidak ada'
const ALERGI_TIDAK_ADA = ['-', 'tidak', 'tidak ada', 'tidak ada alergi', 'tidak ada alergi obat', 'tidak punya', 'tidak punya alergi', 'tdk ada', 'gak ada', 'ga ada', 'nihil', 'nda ada', 'none', 'n/a'];

/** merapikan isian alergi obat: spasi berlebih dibuang, kosong atau "tidak ada" dibakukan menjadi 'Tidak ada' */
export function rapikanAlergi(nilai) {
  const teks = teksDari(nilai).replace(/\s+/g, ' ');
  if (teks === '' || ALERGI_TIDAK_ADA.includes(teks.toLowerCase().replace(/\.+$/, ''))) return 'Tidak ada';
  return teks;
}

/** pesan kesalahan isian alergi obat, null bila valid */
export function cekAlergi(nilai) {
  const a = rapikanAlergi(nilai);
  if (a === 'Tidak ada') return null;
  if (a.length < 3 || !/\p{L}/u.test(a)) return 'Riwayat alergi harus berisi nama obat atau penjelasan, contoh: Amoxicillin (ruam kulit). Tulis Tidak ada bila tidak punya alergi.';
  if (a.length > 500) return 'Riwayat alergi maksimal 500 karakter.';
  return null;
}

/** tanggal hari ini dikurangi sejumlah tahun, format yyyy-mm-dd (waktu lokal) */
export function batasUsia(tahun) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - tahun);
  return `${d.getFullYear()}-${duaDigit(d.getMonth() + 1)}-${duaDigit(d.getDate())}`;
}

// batas usia pasien
export const USIA_MIN_AKUN = 17;
export const USIA_MIN_PASIEN = 1;
export const PESAN_USIA_AKUN =
  'Pendaftaran akun mandiri minimal berusia 17 tahun. Untuk pasien anak, silakan didaftarkan melalui akun orang tua/wali.';
export const PESAN_USIA_PASIEN = 'Usia pasien minimal 1 tahun untuk pemeriksaan gigi.';

/**
 * biodata pasien dari form. usia_min 17 untuk pemilik akun, 1 untuk pasien lain (anak/keluarga/walk-in).
 * field nama bisa 'nama_lengkap' (registrasi) atau 'nama_pasien'.
 */
export function wajibDataPasien(b, { fieldNama = 'nama_pasien', usiaMin = USIA_MIN_PASIEN, pesanUsia = PESAN_USIA_PASIEN } = {}) {
  const tglLahir = wajibTanggal(b.tgl_lahir, 'Tanggal lahir');
  if (tglLahir > batasUsia(0)) throw new ErrorAplikasi('Tanggal lahir tidak boleh melebihi hari ini.');
  if (tglLahir > batasUsia(usiaMin)) throw new ErrorAplikasi(pesanUsia);
  const pesanAlergi = cekAlergi(b.riwayat_alergi);
  if (pesanAlergi) throw new ErrorAplikasi(pesanAlergi);
  const alergi = rapikanAlergi(b.riwayat_alergi);
  return {
    nama: wajibTeks(b[fieldNama], 'Nama lengkap', { min: 3, maks: 120 }),
    nik: wajibNik(b.nik),
    tglLahir,
    jk: wajibPilihan(b.jenis_kelamin, 'Jenis kelamin', ['L', 'P']),
    telp: wajibTelepon(b.no_telepon),
    alamat: wajibTeks(b.alamat, 'Alamat', { min: 5, maks: 500 }),
    alergi,
  };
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
  if (aturan.jenis === 'telepon' && !rapikanTelepon(v)) return 'Nomor telepon harus nomor HP Indonesia, contoh 0812 3456 7890.';
  if (aturan.jenis === 'alergi') {
    const pesan = cekAlergi(v);
    if (pesan) return pesan;
  }
  if (aturan.jenis === 'tanggal-lahir') {
    if (v > batasUsia(0)) return 'Tanggal lahir tidak boleh melebihi hari ini.';
    if (v < '1900-01-01') return 'Tanggal lahir tidak masuk akal.';
    if (aturan.usiaMin && v > batasUsia(aturan.usiaMin)) return aturan.pesanUsia;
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
    tgl_lahir: { label: 'Tanggal lahir', wajib: true, jenis: 'tanggal-lahir', usiaMin: USIA_MIN_PASIEN, pesanUsia: PESAN_USIA_PASIEN },
    jenis_kelamin: { label: 'Jenis kelamin', wajib: true },
    no_telepon: { label: 'Nomor telepon', wajib: true, jenis: 'telepon' },
    alamat: { label: 'Alamat', wajib: true, min: 5, maks: 500 },
    riwayat_alergi: { label: 'Riwayat alergi', maks: 500, jenis: 'alergi' },
  },
  daftar: {
    nama_lengkap: { label: 'Nama lengkap', wajib: true, min: 3, maks: 120 },
    email: { label: 'Email', wajib: true, jenis: 'email', domain: 'umum', maks: 150 },
    password: { label: 'Password', wajib: true, min: 8, maks: 72 },
    password2: { label: 'Ulangi password', wajib: true, samaDengan: 'password' },
  },
  // pemilik akun (registrasi & data pribadi) minimal 17 tahun
  pemilikAkun: {
    tgl_lahir: { label: 'Tanggal lahir', wajib: true, jenis: 'tanggal-lahir', usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_AKUN },
  },
  // pasien lain yang didaftarkan saat booking (anak / keluarga)
  pasienLain: {
    nama_pasien: { label: 'Nama pasien', wajib: true, min: 3, maks: 120 },
  },
  keluhan: {
    keluhan: { label: 'Keluhan', wajib: true, min: 5, maks: 1000 },
  },
  alasanBatal: {
    alasan: { label: 'Alasan pembatalan', wajib: true, min: 5, maks: 500 },
  },
  alasanTolak: {
    alasan: { label: 'Alasan penolakan', wajib: true, min: 5, maks: 500 },
  },
  pemeriksaan: {
    fk_layanan_id: { label: 'Layanan', wajib: true },
    diagnosa: { label: 'Diagnosa', wajib: true, min: 3, maks: 2000 },
    tindakan_detail: { label: 'Rincian tindakan', wajib: true, min: 3, maks: 2000 },
    catatan_dokter: { label: 'Catatan dokter', maks: 2000 },
  },
};