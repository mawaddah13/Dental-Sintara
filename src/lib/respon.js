// pembungkus api route & server action supaya error selalu jadi pesan yang rapi
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { ErrorAplikasi } from './validasi';

// pesan ramah untuk constraint postgresql (nama constraint ada di database/schema.sql)
const PESAN_CONSTRAINT = {
  uq_users_email: 'Email sudah terdaftar.',
  ck_users_email_lower: 'Email harus ditulis dengan huruf kecil.',
  ck_users_domain: 'Domain email tidak sesuai: akun internal wajib @dentalsintara.id, pasien wajib email umum.',
  uq_pasien_nik: 'NIK sudah terdaftar pada pasien lain.',
  ck_pasien_usia_min: 'Usia pasien minimal 1 tahun untuk pemeriksaan gigi.',
  ck_pasien_usia_akun: 'Pemilik akun minimal berusia 17 tahun.',
  uq_pasien_user: 'Akun ini sudah memiliki data pasien.',
  uq_pasien_rm: 'Nomor rekam medis sudah dipakai.',
  ck_pasien_tgl: 'Tanggal lahir tidak boleh melebihi hari ini.',
  uq_dokter_kode: 'Kode dokter sudah dipakai.',
  ck_dokter_foto: 'Path foto dokter tidak valid.',
  uq_poli_nama: 'Nama poli sudah ada.',
  ck_poli_nama: 'Nama poli wajib diisi.',
  ck_poli_ikon: 'Ikon poli tidak valid.',
  ck_jadwal_libur: 'Tanggal libur hanya untuk jadwal yang nonaktif.',
  uq_layanan_kode: 'Kode layanan sudah dipakai.',
  uq_layanan_nama: 'Nama layanan sudah ada.',
  ck_jadwal_sesi: 'Jam praktik harus salah satu sesi tetap sesuai harinya.',
  ck_jadwal_kuota: 'Kuota per sesi tetap 2 pasien.',
  uq_jadwal_bentrok: 'Jadwal bentrok dengan jadwal aktif lain milik dokter yang sama.',
  uq_kunjungan_pasien_dokter_tanggal: 'Pasien sudah memiliki jadwal pada dokter dan tanggal yang sama.',
  uq_kunjungan_antrean: 'Nomor antrean bentrok, silakan coba lagi.',
  ck_kunjungan_keluhan: 'Keluhan wajib diisi.',
  ck_kunjungan_alasan_batal: 'Alasan pembatalan wajib diisi.',
  ck_kunjungan_jadwal_aktif: 'Jadwal tidak dapat dihapus karena masih ada kunjungan yang belum selesai atau dibatalkan.',
  uq_pemeriksaan_kunjungan: 'Kunjungan ini sudah memiliki hasil pemeriksaan.',
  uq_resep_obat: 'Obat yang sama tidak boleh ditulis dua kali pada satu resep.',
  ck_resep_jumlah: 'Jumlah obat pada resep minimal 1.',
  ck_resep_dosis: 'Aturan pakai obat wajib diisi.',
  uq_keranjang_pasien: 'Keranjang pasien ini sudah ada.',
  uq_detail_keranjang: 'Obat tersebut sudah ada di keranjang.',
  ck_keranjang_jumlah: 'Jumlah obat di keranjang minimal 1.',
  ck_keranjang_batas_resep: 'Jumlah obat resep tidak boleh melebihi resep dokter.',
  ck_keranjang_sumber: 'Batas jumlah hanya berlaku untuk obat dari resep dokter.',
  ck_detail_sumber: 'Sumber obat tidak valid.',
  ck_detail_setuju: 'Status persetujuan obat tidak valid.',
  ck_detail_resep_setuju: 'Obat dari resep dokter tidak dapat ditolak.',
  ck_detail_alasan_tolak: 'Alasan penolakan obat wajib diisi.',
  ck_transaksi_alasan_batal: 'Alasan pembatalan pesanan wajib diisi.',
  uq_obat_kode: 'Kode obat sudah dipakai.',
  ck_obat_stok: 'Stok obat tidak mencukupi / tidak boleh negatif.',
  ck_obat_harga: 'Harga tidak boleh negatif.',
};

const PESAN_KODE = {
  23503: 'Data masih dipakai oleh data lain sehingga tidak dapat dihapus. Nonaktifkan saja.',
  23505: 'Data duplikat: nilai tersebut sudah terdaftar.',
  23502: 'Ada kolom wajib yang belum diisi.',
  23514: 'Data tidak memenuhi aturan validasi.',
  '22P02': 'Format data tidak valid.',
  22007: 'Format tanggal tidak valid.',
  22008: 'Tanggal di luar jangkauan.',
};

/** mengubah error apa pun menjadi { status, pesan } */
export function terjemahkanError(err) {
  if (err instanceof ErrorAplikasi) return { status: err.status, pesan: err.message };
  if (err && err.constraint && PESAN_CONSTRAINT[err.constraint]) return { status: 400, pesan: PESAN_CONSTRAINT[err.constraint] };
  if (err && err.code && PESAN_KODE[err.code]) return { status: 400, pesan: PESAN_KODE[err.code] };
  console.error('[error server]', err);
  return { status: 500, pesan: 'Terjadi kesalahan pada server.' };
}

export function jsonOk(data = {}, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status });
}

/** pembungkus route handler: error otomatis dikirim sebagai json { ok: false, message } */
export function apiRoute(fungsi) {
  return async (req, ctx) => {
    try {
      return await fungsi(req, ctx);
    } catch (err) {
      const { status, pesan } = terjemahkanError(err);
      return NextResponse.json({ ok: false, message: pesan }, { status });
    }
  };
}

/** pembungkus server action: selalu mengembalikan { ok, message } lalu menyegarkan halaman */
export async function jalankanAksi(fungsi) {
  try {
    const hasil = await fungsi();
    revalidatePath('/', 'layout');
    return { ok: true, ...hasil };
  } catch (err) {
    return { ok: false, message: terjemahkanError(err).pesan };
  }
}

/**
 * isi request api: json biasa, atau multipart/form-data bila mengirim file (mis. foto dokter).
 * field checkbox pada form-data diubah menjadi boolean */
export async function bacaIsian(req, fieldCheckbox = []) {
  const jenis = req.headers.get('content-type') || '';
  if (jenis.includes('multipart/form-data')) return formKeObjek(await req.formData(), fieldCheckbox);
  return bacaBody(req);
}

export async function bacaBody(req) {
  try {
    return await req.json();
  } catch {
    throw new ErrorAplikasi('Body request harus berupa json yang valid.');
  }
}

export async function idDariUrl(params) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) throw new ErrorAplikasi('ID tidak valid.', 404);
  return n;
}

/** formdata -> objek biasa, field checkbox diubah menjadi boolean */
export function formKeObjek(formData, fieldCheckbox = []) {
  const data = Object.fromEntries(formData.entries());
  for (const f of fieldCheckbox) data[f] = formData.get(f) === 'on';
  return data;
}