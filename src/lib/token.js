// token sesi bertanda tangan hmac-sha256 (web crypto)
// file ini juga dipakai middleware, jadi tidak boleh memakai database

export const NAMA_COOKIE = 'ds_session';
export const UMUR_SESI = 60 * 60 * 8; // 8 jam

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function kunciRahasia() {
  const rahasia = process.env.SESSION_SECRET;
  if (!rahasia || rahasia.length < 16) {
    throw new Error('SESSION_SECRET belum diatur (minimal 16 karakter) pada .env.local');
  }
  return rahasia;
}

function keBase64Url(bytes) {
  let teks = '';
  for (let i = 0; i < bytes.length; i++) teks += String.fromCharCode(bytes[i]);
  return btoa(teks).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function dariBase64Url(teks) {
  const base64 = teks.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((teks.length + 3) % 4);
  const biner = atob(base64);
  const bytes = new Uint8Array(biner.length);
  for (let i = 0; i < biner.length; i++) bytes[i] = biner.charCodeAt(i);
  return bytes;
}

async function tandaTangan(data) {
  const kunci = await crypto.subtle.importKey('raw', encoder.encode(kunciRahasia()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const tanda = await crypto.subtle.sign('HMAC', kunci, encoder.encode(data));
  return keBase64Url(new Uint8Array(tanda));
}

function samaPersis(a, b) {
  if (a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

/** isi: { uid, role, nama, email } */
export async function buatToken(isi) {
  const kedaluwarsa = Math.floor(Date.now() / 1000) + UMUR_SESI;
  const badan = keBase64Url(encoder.encode(JSON.stringify({ ...isi, exp: kedaluwarsa })));
  return `${badan}.${await tandaTangan(badan)}`;
}

/** mengembalikan isi token bila valid & belum kedaluwarsa, selain itu null */
export async function cekToken(token) {
  try {
    if (!token || !token.includes('.')) return null;
    const [badan, tanda] = token.split('.');
    if (!samaPersis(tanda, await tandaTangan(badan))) return null;
    const isi = JSON.parse(decoder.decode(dariBase64Url(badan)));
    if (!isi.exp || isi.exp < Math.floor(Date.now() / 1000)) return null;
    return isi;
  } catch {
    return null;
  }
}

/** halaman awal setiap role setelah login */
export function halamanAwal(role) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'resepsionis') return '/dashboard/resepsionis';
  if (role === 'dokter') return '/dashboard/dokter';
  return '/';
}
