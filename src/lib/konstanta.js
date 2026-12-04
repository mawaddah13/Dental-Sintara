// daftar nilai tetap yang dipakai server & browser

export const DOMAIN_RESMI = '@dentalsintara.id';

export const SPESIALISASI = ['Gigi Umum', 'Konservasi Gigi', 'Ortodonti', 'Estetika Gigi', 'Bedah Mulut'];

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
