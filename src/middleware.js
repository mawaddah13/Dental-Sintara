// pembatas akses halaman per role (protected route)
import { NextResponse } from 'next/server';
import { NAMA_COOKIE, cekToken, halamanAwal } from './lib/token';

// landing page hanya untuk tamu & pasien
const HALAMAN_PUBLIK = ['/', '/jadwal-dokter', '/obat'];

const HALAMAN_TERLINDUNG = [
  { awalan: '/akun', role: 'pasien' },
  { awalan: '/keranjang', role: 'pasien' },
  { awalan: '/dashboard/admin', role: 'admin' },
  { awalan: '/dashboard/resepsionis', role: 'resepsionis' },
  { awalan: '/dashboard/dokter', role: 'dokter' },
];

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;
  const cookie = req.cookies.get(NAMA_COOKIE);
  let sesi = null;
  if (cookie) sesi = await cekToken(cookie.value);

  const aturan = HALAMAN_TERLINDUNG.find((a) => pathname === a.awalan || pathname.startsWith(a.awalan + '/'));
  if (aturan) {
    if (!sesi) {
      const url = new URL('/login', req.url);
      url.searchParams.set('next', pathname + search);
      return NextResponse.redirect(url);
    }
    if (sesi.role !== aturan.role) return NextResponse.redirect(new URL(halamanAwal(sesi.role), req.url));
    return NextResponse.next();
  }

  if (pathname === '/dashboard') {
    if (sesi) return NextResponse.redirect(new URL(halamanAwal(sesi.role), req.url));
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // admin, resepsionis & dokter tidak memakai landing page
  if (sesi && sesi.role !== 'pasien' && HALAMAN_PUBLIK.includes(pathname)) {
    return NextResponse.redirect(new URL(halamanAwal(sesi.role), req.url));
  }

  // sudah login tidak perlu membuka halaman login lagi
  if (sesi && pathname === '/login') return NextResponse.redirect(new URL(halamanAwal(sesi.role), req.url));

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|images|uploads|favicon.ico).*)'],
};