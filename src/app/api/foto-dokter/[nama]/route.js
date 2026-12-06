// get /api/foto-dokter/:nama -> isi file public/uploads/dokter/:nama
// next start hanya melayani file public yang sudah ada saat build, jadi foto yang diunggah sesudahnya
// dilayani lewat route ini (alamat /uploads/dokter/... diarahkan ke sini oleh next.config.mjs)
import { NextResponse } from 'next/server';
import { bacaFotoDokter } from '@/lib/proses/foto';

export async function GET(req, { params }) {
  const { nama } = await params;
  const foto = await bacaFotoDokter(nama);
  if (!foto) return new NextResponse('Foto tidak ditemukan.', { status: 404 });
  return new NextResponse(foto.isi, {
    headers: { 'Content-Type': foto.tipe, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}