// daftar nilai tetap yang dipakai server & browser

export const DOMAIN_RESMI = '@dentalsintara.id';

export const SPESIALISASI = ['Gigi Umum', 'Konservasi Gigi', 'Ortodonti', 'Estetika Gigi', 'Bedah Mulut'];

export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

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
