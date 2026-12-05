// informasi klinik yang tampil di halaman publik, silakan sesuaikan
import { DOMAIN_RESMI } from '@/lib/konstanta';

export const KLINIK = {
  nama: 'Dental Sintara',
  tagline: 'Klinik Gigi Terintegrasi',
  alamat: 'Jl. A. P. Pettarani No. 88, Makassar, Sulawesi Selatan',
  telepon: '(0411) 880 1234',
  whatsapp: '0812 3456 7890',
  email: `info${DOMAIN_RESMI}`,
  berdiri: '2026',
  jamOperasional: [
    { hari: 'Senin – Jumat', jam: '08.00 – 19.00' },
    { hari: 'Sabtu', jam: '09.00 – 17.00' },
    { hari: 'Minggu & Libur Nasional', jam: 'Tutup' },
  ],
};

// kartu poli di landing page, tampil 3 kartu per baris di layar lebar
export const POLI = [
  { nama: 'Estetika Gigi', ikon: 'sun', desc: 'Veneer dan in-office bleaching untuk memperbaiki warna serta bentuk gigi depan.' },
  { nama: 'Bedah Mulut', ikon: 'scissors', desc: 'Odontektomi gigi bungsu impaksi dan bedah minor, cukup rawat jalan.' },
  { nama: 'Gigi Umum', ikon: 'tooth', desc: 'Pemeriksaan rutin, scaling, dan pencabutan.' },
  { nama: 'Konservasi Gigi', ikon: 'teeth', desc: 'Tambalan dan perawatan saluran akar untuk menyelamatkan gigi.' },
  { nama: 'Ortodonti', ikon: 'teethOpen', desc: 'Pemasangan behel dan kontrol berkala.' },
  { nama: 'Kedokteran Gigi Anak', ikon: 'child', desc: 'Perawatan gigi susu, fluor, dan sealant dengan pendekatan ramah anak.' },
];