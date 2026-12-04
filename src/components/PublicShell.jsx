// kerangka halaman publik: navbar + konten + footer
// dipakai langsung oleh page.jsx halaman publik (pengganti layout folder (public))
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ambilSesi } from '@/lib/sesi';

export default async function PublicShell({ children }) {
  const sesi = await ambilSesi();
  return (
    <>
      <Navbar isPasien={Boolean(sesi) && sesi.role === 'pasien'} />
      <main className="animate-page-in">{children}</main>
      <Footer />
    </>
  );
}
