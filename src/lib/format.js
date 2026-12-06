// format tampilan: rupiah, tanggal, jam, inisial (aman dipakai server & browser)

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function keIso(nilai) {
  if (typeof nilai === 'string') return nilai.slice(0, 10);
  const d = new Date(nilai);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function rupiah(n) {
  return 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');
}

/** contoh: 2026-12-04 -> 4 des 2026 */
export function tanggal(nilai, panjang = false) {
  if (!nilai) return '-';
  const [y, m, d] = keIso(nilai).split('-').map(Number);
  let namaBulan = BULAN[m - 1];
  if (panjang) namaBulan = BULAN_PANJANG[m - 1];
  return `${d} ${namaBulan} ${y}`;
}

/** contoh: 2026-12-04 -> jumat */
export function hariDari(nilai) {
  const [y, m, d] = keIso(nilai).split('-').map(Number);
  return NAMA_HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function tanggalHari(nilai) {
  if (!nilai) return '-';
  return `${hariDari(nilai)}, ${tanggal(nilai, true)}`;
}

/** contoh: 2026-12-07 -> senin, 7 des 2026 (bulan disingkat) */
export function tanggalHariSingkat(nilai) {
  if (!nilai) return '-';
  return `${hariDari(nilai)}, ${tanggal(nilai)}`;
}

const ANGKA_KATA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];

/** angka kecil ditulis dengan kata (6 -> enam), di atas dua belas tetap angka */
export function angkaKata(n) {
  if (Number.isInteger(n) && n >= 0 && n < ANGKA_KATA.length) return ANGKA_KATA[n];
  return String(n);
}

/** '08:00:00' -> '08.00' */
export function jam(nilai) {
  if (!nilai) return '-';
  return String(nilai).slice(0, 5).replace(':', '.');
}

export function waktu(nilai) {
  if (!nilai) return '-';
  return new Date(nilai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

/** nilai kosong ditampilkan sebagai tanda strip */
export function strip(nilai) {
  if (nilai === null || nilai === undefined || nilai === '') return '–';
  return nilai;
}

/** contoh: drg. hanni pham -> hp */
export function inisial(nama = '') {
  return nama
    .replace(/^drg?\.\s*/i, '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0].toUpperCase())
    .join('');
}

export function umur(tglLahir) {
  if (!tglLahir) return '-';
  const [y, m, d] = keIso(tglLahir).split('-').map(Number);
  const sekarang = new Date();
  let tahun = sekarang.getFullYear() - y;
  const belumUlangTahun = sekarang.getMonth() + 1 < m || (sekarang.getMonth() + 1 === m && sekarang.getDate() < d);
  if (belumUlangTahun) tahun--;
  return `${tahun} th`;
}

/** '2026-12-04' + 60 hari */
export function tambahHari(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function adaAlergi(teks) {
  return Boolean(teks) && teks.trim().toLowerCase() !== 'tidak ada';
}

/** kata pertama nama obat (mis. amoxicillin) dicocokkan dengan teks riwayat alergi */
export function cocokAlergi(namaObat, alergi) {
  if (!adaAlergi(alergi) || !namaObat) return false;
  const kata = namaObat.split(/\s+/)[0].toLowerCase();
  return kata.length > 3 && alergi.toLowerCase().includes(kata);
}