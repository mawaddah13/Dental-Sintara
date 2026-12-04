// halaman 404
import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="glass animate-pop-in max-w-md rounded-[28px] p-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-teks-pudar">Alamat yang Anda buka tidak tersedia atau data sudah dihapus.</p>
        <Button href="/" className="mt-6">Kembali ke beranda</Button>
      </div>
    </main>
  );
}
