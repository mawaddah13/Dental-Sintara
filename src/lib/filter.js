// membaca filter & urutan dari url (searchparams) dengan aman

export function tanggalUrl(nilai) {
  if (typeof nilai === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(nilai)) return nilai;
  return null;
}

export function teksUrl(nilai, maks = 60) {
  if (typeof nilai !== 'string') return '';
  return nilai.trim().slice(0, maks);
}

/** nilai hanya diterima bila ada di daftar pilihan */
export function pilihanUrl(nilai, pilihan, bawaan = '') {
  if (pilihan.includes(nilai)) return nilai;
  return bawaan;
}

export function nilaiOpsi(daftar) {
  return daftar.map((o) => o.value);
}

/** order by hanya dari daftar yang diizinkan (mencegah sql injection) */
export function urutanSql(urut, peta, bawaan) {
  if (Object.prototype.hasOwnProperty.call(peta, urut)) return peta[urut];
  return peta[bawaan];
}
