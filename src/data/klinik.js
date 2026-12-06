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
