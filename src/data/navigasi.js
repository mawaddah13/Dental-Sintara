// menu navigasi publik, menu sidebar per role, dan pilihan urutan daftar
import {
  FiActivity,
  FiBarChart2,
  FiCalendar,
  FiClipboard,
  FiFileText,
  FiGrid,
  FiHome,
  FiLayers,
  FiList,
  FiPackage,
  FiShoppingBag,
  FiUser,
  FiUserCheck,
  FiUserPlus,
  FiUsers,
} from 'react-icons/fi';

export const PUBLIC_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/#layanan', label: 'Layanan' },
  { href: '/#dokter', label: 'Dokter' },
  { href: '/obat', label: 'Apotek' },
  { href: '/#kontak', label: 'Kontak' },
];

export const ROLE_LABEL = {
  pasien: 'Pasien',
  resepsionis: 'Resepsionis',
  dokter: 'Dokter Gigi',
  admin: 'Admin Klinik',
};

export const SIDEBAR_MENU = {
  pasien: [
    { href: '/akun', label: 'Data Pribadi', icon: FiUser },
    { href: '/akun/jadwal', label: 'Janji Temu Saya', icon: FiCalendar },
    { href: '/akun/riwayat', label: 'Riwayat Konsul', icon: FiFileText },
    { href: '/akun/pembelian', label: 'Pembelian Obat', icon: FiShoppingBag },
  ],
  resepsionis: [
    { href: '/dashboard/resepsionis', label: 'Antrean Hari Ini', icon: FiGrid },
    { href: '/dashboard/resepsionis/walk-in', label: 'Daftar Walk-In', icon: FiUserPlus },
    { href: '/dashboard/resepsionis/jadwal', label: 'Jadwal Dokter', icon: FiCalendar },
    { href: '/dashboard/resepsionis/pasien', label: 'Data Pasien', icon: FiUserCheck },
    { href: '/dashboard/resepsionis/pesanan-obat', label: 'Pesanan Obat', icon: FiPackage },
    { href: '/dashboard/resepsionis/kunjungan', label: 'Semua Kunjungan', icon: FiList },
    { href: '/dashboard/resepsionis/laporan', label: 'Laporan', icon: FiBarChart2 },
  ],
  dokter: [
    { href: '/dashboard/dokter', label: 'Antrean Pasien', icon: FiActivity },
    { href: '/dashboard/dokter/jadwal', label: 'Jadwal Praktik', icon: FiCalendar },
    { href: '/dashboard/dokter/riwayat', label: 'Riwayat Periksa', icon: FiClipboard },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Laporan Ringkasan', icon: FiBarChart2 },
    { href: '/dashboard/admin/pengguna', label: 'Pengguna & Dokter', icon: FiUsers },
    { href: '/dashboard/admin/poli', label: 'Master Poli', icon: FiGrid },
    { href: '/dashboard/admin/layanan', label: 'Layanan Gigi', icon: FiLayers },
    { href: '/dashboard/admin/jadwal', label: 'Jadwal Layanan', icon: FiCalendar },
    { href: '/dashboard/admin/obat', label: 'Master Obat', icon: FiPackage },
  ],
};

// tautan tambahan di bagian bawah sidebar (khusus pasien)
export const SIDEBAR_EXTRA = {
  pasien: [
    { href: '/', label: 'Beranda', icon: FiHome },
    { href: '/obat', label: 'Apotek', icon: FiPackage },
  ],
};

/** menu paling spesifik yang cocok dengan url saat ini */
export function menuAktif(menu, pathname) {
  const cocok = menu
    .filter((m) => pathname === m.href || pathname.startsWith(m.href + '/'))
    .sort((a, b) => b.href.length - a.href.length);
  if (cocok.length === 0) return null;
  return cocok[0].href;
}

// pilihan urutan (dropdown urutkan) per daftar
export const URUTAN = {
  pasien: [
    { value: 'terbaru', label: 'Terdaftar terbaru' },
    { value: 'nama', label: 'Nama pasien A–Z' },
    { value: 'rm', label: 'No. rekam medis' },
  ],
  kunjungan: [
    { value: 'terbaru', label: 'Tanggal terbaru' },
    { value: 'terlama', label: 'Tanggal terlama' },
    { value: 'antrean', label: 'Nomor antrean' },
    { value: 'pasien', label: 'Nama pasien A–Z' },
  ],
  transaksi: [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'terlama', label: 'Terlama' },
    { value: 'total_tinggi', label: 'Total tertinggi' },
    { value: 'total_rendah', label: 'Total terendah' },
  ],
  pengguna: [
    { value: 'role', label: 'Role' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'terbaru', label: 'Terbaru dibuat' },
  ],
  jadwal: [
    { value: 'dokter', label: 'Nama dokter' },
    { value: 'hari', label: 'Hari praktik' },
    { value: 'kuota', label: 'Kuota terbanyak' },
  ],
  layanan: [
    { value: 'kode', label: 'Kode' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'biaya_rendah', label: 'Biaya terendah' },
    { value: 'biaya_tinggi', label: 'Biaya tertinggi' },
  ],
  obat: [
    { value: 'kode', label: 'Kode' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'stok_sedikit', label: 'Stok paling sedikit' },
    { value: 'harga_rendah', label: 'Harga terendah' },
    { value: 'harga_tinggi', label: 'Harga tertinggi' },
  ],
  dokter: [
    { value: 'kode', label: 'Kode dokter' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'spesialisasi', label: 'Spesialisasi' },
  ],
  riwayat: [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'terlama', label: 'Terlama' },
  ],
};

/** tautan booking: pasien langsung ke akun saya, tamu diarahkan login dulu */
export function tautanBooking(isPasien, dokterId) {
  let tujuan = '/akun/jadwal';
  if (dokterId) tujuan = `/akun/jadwal?dokter=${dokterId}`;
  if (isPasien) return tujuan;
  return `/login?next=${encodeURIComponent(tujuan)}`;
}