'use client';

// pilih foto dokter dari perangkat + pratinjau sebelum disimpan.
// pemeriksaan di sini hanya untuk kenyamanan; server tetap memeriksa ulang format & ukuran (lib/proses/foto.js)
import { useEffect, useRef, useState } from 'react';
import { FiAlertCircle, FiImage, FiUpload } from 'react-icons/fi';
import FotoDokter from './FotoDokter';
import { Button, cn } from './ui';
import { FOTO_FORMAT, FOTO_MAKS_MB } from '@/lib/konstanta';

const TIPE_DITERIMA = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

/** pesan kesalahan file pilihan, null bila boleh dipakai */
function cekFile(file) {
  const ekstensi = String(file.name).split('.').pop().toUpperCase();
  if (!FOTO_FORMAT.includes(ekstensi)) return `Format foto harus ${FOTO_FORMAT.join(', ')}.`;
  if (file.size > FOTO_MAKS_MB * 1024 * 1024) return `Ukuran foto maksimal ${FOTO_MAKS_MB} MB.`;
  return null;
}

function ukuranFile(byte) {
  if (byte >= 1024 * 1024) return `${(byte / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(byte / 1024))} KB`;
}

export default function InputFoto({ name = 'foto', label = 'Foto dokter', fotoAwal = null, nama = '', className }) {
  const input = useRef(null);
  const [pratinjau, setPratinjau] = useState(null);
  const [infoFile, setInfoFile] = useState('');
  const [error, setError] = useState('');
  const [hapus, setHapus] = useState(false);

  // alamat pratinjau sementara dibuang lagi agar tidak memenuhi memori browser
  useEffect(() => {
    if (!pratinjau) return;
    return () => URL.revokeObjectURL(pratinjau);
  }, [pratinjau]);

  const pilihFile = (e) => {
    const file = e.target.files[0];
    setError('');
    if (!file) {
      setPratinjau(null);
      setInfoFile('');
      return;
    }
    const pesan = cekFile(file);
    if (pesan) {
      // file yang tidak valid langsung dikosongkan supaya tidak ikut terkirim
      e.target.value = '';
      setPratinjau(null);
      setInfoFile('');
      setError(pesan);
      return;
    }
    setPratinjau(URL.createObjectURL(file));
    setInfoFile(`${file.name} (${ukuranFile(file.size)})`);
    setHapus(false);
  };

  const batalPilih = () => {
    if (input.current) input.current.value = '';
    setPratinjau(null);
    setInfoFile('');
    setError('');
  };

  let sumber = fotoAwal;
  if (hapus) sumber = null;
  if (pratinjau) sumber = pratinjau;

  let teksTombol = 'Pilih foto';
  if (fotoAwal || pratinjau) teksTombol = 'Ganti foto';

  let keterangan = 'Belum ada foto, kartu dokter menampilkan inisial nama.';
  if (fotoAwal) keterangan = 'Foto saat ini. Pilih file baru untuk menggantinya.';
  if (hapus) keterangan = 'Foto akan dihapus setelah disimpan.';
  if (infoFile) keterangan = infoFile;

  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <span className="text-[13px] font-semibold text-teks-sedang">{label}</span>
      <div
        className={cn(
          'flex items-center gap-4 rounded-2xl border bg-white/70 p-3',
          error && 'border-merah bg-merah/4',
          !error && 'border-navy/12',
        )}
      >
        {/* key berubah supaya komponen foto memuat ulang saat sumbernya berganti */}
        <FotoDokter key={sumber || 'kosong'} src={sumber} nama={nama || 'Dokter'} className="aspect-[3/4] w-20 shrink-0 rounded-xl" />
        <div className="grid min-w-0 flex-1 gap-2">
          <p className="line-clamp-2 text-[13px] leading-snug break-words text-teks-sedang">{keterangan}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="lembut" onClick={() => input.current.click()}>
              <FiUpload /> {teksTombol}
            </Button>
            {pratinjau && (
              <Button size="sm" variant="hantu" onClick={batalPilih}>
                Batal
              </Button>
            )}
          </div>
          {fotoAwal && !pratinjau && (
            <label className="flex items-center gap-2 text-[13px] text-teks-sedang">
              <input type="checkbox" name="hapus_foto" checked={hapus} onChange={(e) => setHapus(e.target.checked)} className="size-4 accent-merah" />
              Hapus foto, tampilkan inisial nama
            </label>
          )}
        </div>
        <input ref={input} type="file" name={name} accept={TIPE_DITERIMA} onChange={pilihFile} className="sr-only" tabIndex={-1} aria-label={label} />
      </div>
      {error && (
        <small className="animate-goyang flex items-start gap-1.5 text-xs font-medium text-merah">
          <FiAlertCircle className="mt-px shrink-0" />
          {error}
        </small>
      )}
      {!error && (
        <small className="flex items-center gap-1.5 text-xs text-teks-pudar">
          <FiImage className="shrink-0" />
          {FOTO_FORMAT.join(', ')}, maksimal {FOTO_MAKS_MB} MB. Disarankan potret 3:4.
        </small>
      )}
    </div>
  );
}