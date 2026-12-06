// simpan & hapus file foto dokter di public/uploads/dokter. hanya berjalan di server.
// database cukup menyimpan path-nya (contoh /uploads/dokter/dokter-xxxx.webp), bukan isi gambarnya
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FOTO_FORMAT, FOTO_MAKS_MB } from '../konstanta';
import { ErrorAplikasi } from '../validasi';

export const FOLDER_FOTO = path.join(process.cwd(), 'public', 'uploads', 'dokter');
export const URL_FOTO = '/uploads/dokter/';

// nama file buatan server sendiri: awalan tetap + uuid acak + ekstensi hasil deteksi isi file
export const POLA_NAMA_FOTO = /^dokter-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/;

const TIPE_KONTEN = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/**
 * jenis gambar dibaca dari beberapa byte awal file (magic number), bukan dari nama atau tipe kiriman browser,
 * sehingga file berbahaya yang namanya diganti menjadi .jpg tetap ditolak
 */
function jenisGambar(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => buf[i] === b)) return 'png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** true bila field form berisi file yang benar-benar dipilih (input file kosong tetap terkirim dengan ukuran 0) */
export function adaFile(nilai) {
  return Boolean(nilai) && typeof nilai === 'object' && typeof nilai.arrayBuffer === 'function' && nilai.size > 0;
}

/** memeriksa lalu menyimpan foto, mengembalikan path untuk disimpan di kolom dokter.foto */
export async function simpanFotoDokter(file) {
  const ekstensi = String(file.name || '').split('.').pop().toUpperCase();
  if (!FOTO_FORMAT.includes(ekstensi)) throw new ErrorAplikasi(`Format foto harus ${FOTO_FORMAT.join(', ')}.`);
  if (file.size > FOTO_MAKS_MB * 1024 * 1024) throw new ErrorAplikasi(`Ukuran foto maksimal ${FOTO_MAKS_MB} MB.`);
  const isi = Buffer.from(await file.arrayBuffer());
  const jenis = jenisGambar(isi);
  if (!jenis) throw new ErrorAplikasi('File yang dipilih bukan gambar JPG, PNG, atau WEBP yang valid.');
  const nama = `dokter-${randomUUID()}.${jenis}`;
  await mkdir(FOLDER_FOTO, { recursive: true });
  // flag wx: gagal bila nama sudah ada, jadi tidak pernah menimpa file lain
  await writeFile(path.join(FOLDER_FOTO, nama), isi, { flag: 'wx' });
  return URL_FOTO + nama;
}

/**
 * menghapus file foto lama. hanya file hasil unggahan (folder uploads/dokter dengan pola nama buatan server)
 * yang boleh dihapus, foto bawaan di public/images tidak pernah disentuh. kegagalan hapus tidak menggagalkan proses
 */
export async function hapusFotoDokter(url) {
  if (typeof url !== 'string' || !url.startsWith(URL_FOTO)) return;
  const nama = url.slice(URL_FOTO.length);
  if (!POLA_NAMA_FOTO.test(nama)) return;
  try {
    await unlink(path.join(FOLDER_FOTO, nama));
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('[hapus foto dokter]', err.message);
  }
}

/** isi file foto untuk dikirim route /api/foto-dokter (foto yang diunggah setelah aplikasi di-build) */
export async function bacaFotoDokter(nama) {
  if (!POLA_NAMA_FOTO.test(nama)) return null;
  try {
    const isi = await readFile(path.join(FOLDER_FOTO, nama));
    return { isi, tipe: TIPE_KONTEN[nama.split('.').pop()] };
  } catch {
    return null;
  }
}