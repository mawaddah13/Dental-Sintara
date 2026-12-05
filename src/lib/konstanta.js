// daftar nilai tetap yang dipakai server & browser

export const DOMAIN_RESMI = '@dentalsintara.id';

export const SPESIALISASI = ['Gigi Umum', 'Konservasi Gigi', 'Ortodonti', 'Estetika Gigi', 'Bedah Mulut', 'Kedokteran Gigi Anak'];

export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// sesi praktik tetap. senin-jumat buka 08.00-19.00, sabtu 09.00-17.00, minggu tutup
export const SESI_HARI_KERJA = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00', '18:00-19:00'];
export const SESI_SABTU = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00'];

// kuota tetap per sesi (estimasi 60 menit per pasien)
export const KUOTA_SESI = 2;

/** daftar sesi yang boleh dipilih untuk hari tertentu */
export function sesiUntukHari(hari) {
  if (hari === 'Sabtu') return SESI_SABTU;
  if (HARI.includes(hari)) return SESI_HARI_KERJA;
  return [];
}

/** label sesi untuk tampilan, contoh '08:00-10:00' menjadi '08:00 - 10:00' */
export function labelSesi(sesi) {
  return sesi.replace('-', ' - ');
}

// catatan di bawah kolom nik pada form yang diisi pasien
export const CATATAN_NIK = 'Pastikan 16 digit NIK sesuai KTP/KK. Untuk pasien baru, harap membawa KTP/KK saat kunjungan pertama untuk verifikasi.';

// status verifikasi identitas pasien
export const STATUS_VERIFIKASI = {
  BELUM_VERIFIKASI: { label: 'Belum Verifikasi', warna: 'kuning' },
  TERVERIFIKASI: { label: 'Terverifikasi', warna: 'hijau' },
};

// catatan kedatangan pada tiket booking & detail janji temu
export const CATATAN_KEDATANGAN = [
  'Harap hadir di klinik di dalam rentang jam sesi yang dipilih (maksimal 1 jam sebelum sesi berakhir).',
  'Tunjukkan Kode Kunjungan ini di meja resepsionis untuk registrasi ulang.',
  'Pasien wajib membawa identitas diri untuk verifikasi data: KTP asli (untuk pasien usia 17 tahun ke atas) atau fotokopi Kartu Keluarga (KK) / KIA (untuk pasien anak di bawah 17 tahun).',
];

/**
 * kewenangan layanan dokter (kebijakan klinik):
 * semua dokter boleh mengerjakan layanan gigi umum, ditambah layanan sesuai spesialisasinya.
 * contoh: ortodonti = layanan umum + pasang/kontrol behel.
 */
export function layananDiizinkan(spesialisasiDokter, kategoriLayanan) {
  return kategoriLayanan === 'Gigi Umum' || kategoriLayanan === spesialisasiDokter;
}

export const KATEGORI_OBAT = ['Analgesik', 'Antibiotik', 'Antiseptik Mulut', 'Perawatan Gigi'];

export const STOK_MENIPIS = 10;

export const STATUS_KUNJUNGAN = {
  pending: { label: 'Pending', warna: 'kuning' },
  terjadwal: { label: 'Terjadwal', warna: 'biru' },
  menunggu: { label: 'Menunggu', warna: 'ungu' },
  diperiksa: { label: 'Diperiksa', warna: 'toska' },
  selesai: { label: 'Selesai', warna: 'hijau' },
  batal: { label: 'Batal', warna: 'merah' },
};

export const STATUS_TRANSAKSI = {
  menunggu_konfirmasi: { label: 'Menunggu Konfirmasi', warna: 'kuning' },
  siap_diambil: { label: 'Siap Diambil', warna: 'biru' },
  selesai: { label: 'Selesai', warna: 'hijau' },
  batal: { label: 'Batal', warna: 'merah' },
};

// status kunjungan yang dianggap masih berjalan (belum selesai / batal)
export const KUNJUNGAN_AKTIF = ['pending', 'terjadwal', 'menunggu', 'diperiksa'];
export const TRANSAKSI_AKTIF = ['menunggu_konfirmasi', 'siap_diambil'];