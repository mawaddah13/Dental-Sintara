'use client';

// tampilan antrean hari ini untuk resepsionis
import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiCheckSquare, FiChevronDown, FiClock, FiInbox, FiPackage, FiUserPlus, FiUsers } from 'react-icons/fi';
import { TombolAksi, TombolBatal } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import { Badge, Button, Card, CardHead, Kpi, KpiRow, PageHeader, StatusVerifikasi, cn } from '@/components/ui';
import { apiKunjungan } from '@/lib/browser/api';
import { jam, tanggalHari } from '@/lib/format';

// kolom papan antrean berurutan sesuai alur pasien. warna tetap satu tema biru-slate:
// makin jauh tahapnya makin biru, kolom selesai dibuat redup
const KOLOM_PAPAN = [
  {
    status: 'terjadwal',
    judul: 'Terjadwal',
    sub: 'Belum tiba',
    aksi: { status: 'menunggu', label: 'Tandai hadir' },
    nomor: 'bg-slate-200/70 text-slate-700',
    kartu: 'border-slate-200/80',
  },
  {
    status: 'menunggu',
    judul: 'Menunggu',
    sub: 'Di ruang tunggu',
    aksi: { status: 'diperiksa', label: 'Panggil periksa' },
    nomor: 'bg-blue-100 text-blue-700',
    kartu: 'border-slate-200/80',
  },
  {
    status: 'diperiksa',
    judul: 'Diperiksa',
    sub: 'Sedang diperiksa',
    aksi: null,
    nomor: 'bg-blue-600 text-white',
    kartu: 'border-blue-300',
  },
  {
    status: 'selesai',
    judul: 'Selesai',
    sub: 'Selesai periksa',
    aksi: null,
    nomor: 'bg-slate-100 text-slate-500',
    kartu: 'border-slate-200/80 opacity-75',
  },
];

function NomorTiket({ nomor, warna }) {
  let isi = '–';
  if (nomor) isi = nomor;
  return <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold', warna)}>{isi}</span>;
}

/** jam sesi lengkap, contoh 09:00 – 11:00 */
function rentangJam(k) {
  return `${String(k.jam_mulai).slice(0, 5)} – ${String(k.jam_selesai).slice(0, 5)}`;
}

function TiketAntrean({ k, kolom, index }) {
  const bisaBatal = ['terjadwal', 'menunggu'].includes(k.status_kunjungan);
  // status verifikasi identitas hanya perlu dicek saat pasien belum tiba (kolom terjadwal)
  const tampilVerifikasi = kolom.status === 'terjadwal' && k.status_verifikasi !== 'TERVERIFIKASI';
  return (
    <div
      className={cn(
        'animate-stagger flex min-w-0 flex-col justify-between gap-3 rounded-2xl border bg-white p-3 text-[13px] shadow-sm',
        kolom.kartu,
      )}
      style={{ '--i': index }}
    >
      <div className="grid gap-2">
        <div className="flex items-center gap-2.5">
          <NomorTiket nomor={k.nomor_antrean} warna={kolom.nomor} />
          <div className="min-w-0">
            <div className="truncate font-semibold">{k.nama_pasien}</div>
            <div className="text-xs text-teks-pudar">
              {k.nama_dokter} · {rentangJam(k)}
            </div>
          </div>
        </div>
        {(k.jenis_kunjungan === 'walk-in' || tampilVerifikasi) && (
          <div className="flex flex-wrap gap-1.5">
            {k.jenis_kunjungan === 'walk-in' && (
              <Badge warna="abu" titik={false}>
                Walk-in
              </Badge>
            )}
            {tampilVerifikasi && <StatusVerifikasi status={k.status_verifikasi} />}
          </div>
        )}
      </div>
      {(kolom.aksi || bisaBatal) && (
        <div className="flex flex-wrap gap-1.5">
          {kolom.aksi && (
            <TombolAksi size="xs" onRun={() => apiKunjungan.ubahStatus(k.id, kolom.aksi.status)}>
              {kolom.aksi.label}
            </TombolAksi>
          )}
          {bisaBatal && <TombolBatal size="xs" label="Batal" onBatal={(alasan) => apiKunjungan.batal(k.id, alasan)} keterangan={`${k.kode_kunjungan}, ${k.nama_pasien}`} />}
        </div>
      )}
    </div>
  );
}

/** dropdown filter papan (dibuat sendiri supaya daftar pilihannya ikut gaya aplikasi, bukan bawaan browser) */
function FilterPapan({ pilihan, onPilih }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef(null);

  // tutup saat klik di luar dropdown atau menekan esc
  useEffect(() => {
    if (!buka) return undefined;
    const klikLuar = (e) => {
      if (wadah.current && !wadah.current.contains(e.target)) setBuka(false);
    };
    const tombolEsc = (e) => {
      if (e.key === 'Escape') setBuka(false);
    };
    document.addEventListener('mousedown', klikLuar);
    document.addEventListener('keydown', tombolEsc);
    return () => {
      document.removeEventListener('mousedown', klikLuar);
      document.removeEventListener('keydown', tombolEsc);
    };
  }, [buka]);

  const opsi = [{ status: 'semua', label: 'Semua status' }];
  for (const k of KOLOM_PAPAN) opsi.push({ status: k.status, label: k.judul });
  let labelAktif = opsi[0].label;
  const terpilih = opsi.find((o) => o.status === pilihan);
  if (terpilih) labelAktif = terpilih.label;

  const pilih = (status) => {
    onPilih(status);
    setBuka(false);
  };

  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <span className="shrink-0 text-[13px] font-semibold text-teks-sedang">Tampilkan</span>
      <div ref={wadah} className="relative flex-1 sm:flex-none">
        <button
          type="button"
          onClick={() => setBuka(!buka)}
          aria-haspopup="listbox"
          aria-expanded={buka}
          className={cn(
            'flex h-11 w-full items-center justify-between gap-3 rounded-2xl border bg-white/90 px-3.5 text-sm font-semibold text-navy duration-300 sm:w-48',
            buka && 'border-biru/40 ring-4 ring-biru/10',
            !buka && 'border-navy/12 hover:border-biru/30',
          )}
        >
          {labelAktif}
          <FiChevronDown className={cn('size-4 shrink-0 text-biru transition-transform duration-300', buka && 'rotate-180')} />
        </button>
        {buka && (
          <ul
            role="listbox"
            aria-label="Filter status antrean"
            className="glass-pekat animate-dropdown absolute top-full right-0 z-30 mt-2 w-full overflow-hidden rounded-2xl p-1.5 shadow-[0_18px_40px_-18px_rgba(11,42,91,0.45)] sm:w-48"
          >
            {opsi.map((o) => {
              const aktif = o.status === pilihan;
              return (
                <li key={o.status} role="option" aria-selected={aktif}>
                  <button
                    type="button"
                    onClick={() => pilih(o.status)}
                    className={cn(
                      'flex h-10 w-full items-center justify-between rounded-xl px-3 text-left text-sm duration-200',
                      aktif && 'bg-navy font-semibold text-white',
                      !aktif && 'text-teks-sedang hover:bg-biru/8 hover:text-biru',
                    )}
                  >
                    {o.label}
                    {aktif && <FiCheck className="size-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AntreanView({ hariIni, pending, antrean, stat }) {
  const [pilihan, setPilihan] = useState('semua');
  // satu status dipilih = hanya kolom itu yang tampil, selebar papan
  let kolomTampil = KOLOM_PAPAN;
  let susunan = 'sm:grid-cols-2 2xl:grid-cols-4';
  let susunanKartu = 'grid-cols-1';
  if (pilihan !== 'semua') {
    kolomTampil = KOLOM_PAPAN.filter((k) => k.status === pilihan);
    susunan = 'grid-cols-1';
    susunanKartu = 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3';
  }
  return (
    <>
      <PageHeader title="Antrean hari ini" subtitle={tanggalHari(hariIni)}>
        <Button href="/dashboard/resepsionis/walk-in">
          <FiUserPlus /> Daftarkan walk-in
        </Button>
      </PageHeader>

      <KpiRow>
        <Kpi gelap href="#verifikasi" icon={<FiInbox size={20} />} value={stat.pending} label="Booking perlu verifikasi" />
        <Kpi href={`/dashboard/resepsionis/kunjungan?dari=${hariIni}&sampai=${hariIni}&urut=antrean`} icon={<FiUsers size={20} />} value={stat.hari_ini} label="Kunjungan hari ini" />
        <Kpi href="#papan" icon={<FiClock size={20} />} value={stat.menunggu} label="Pasien di ruang tunggu" />
        <Kpi href="/dashboard/resepsionis/pesanan-obat" icon={<FiPackage size={20} />} value={stat.pesanan} label="Pesanan obat aktif" />
      </KpiRow>

      <Card id="verifikasi" className="scroll-mt-6">
        <CardHead title="Verifikasi booking" subtitle="Setujui untuk menerbitkan nomor antrean urut per dokter per tanggal." />
        <DataTable
          empty="Tidak ada booking yang menunggu verifikasi."
          columns={[
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'dokter', label: 'Dokter' },
            { key: 'jadwal', label: 'Jadwal' },
            { key: 'keluhan', label: 'Keluhan' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={pending.map((k) => ({
            id: k.id,
            avatar: k.nama_pasien,
            cells: {
              pasien: k.nama_pasien,
              rm: `${k.no_rekam_medis}, ${k.kode_kunjungan}`,
              dokter: (
                <>
                  {k.nama_dokter}
                  <div className="text-xs text-teks-pudar">{k.spesialisasi}</div>
                </>
              ),
              jadwal: (
                <>
                  {tanggalHari(k.tanggal_kunjungan)}
                  <div className="text-xs text-teks-pudar">
                    {jam(k.jam_mulai)}–{jam(k.jam_selesai)}
                  </div>
                </>
              ),
              keluhan: k.keluhan,
              status: <Badge warna="kuning">Pending</Badge>,
              aksi: (
                <>
                  <TombolAksi size="xs" onRun={() => apiKunjungan.ubahStatus(k.id, 'terjadwal')}>
                    <FiCheckSquare /> Setujui
                  </TombolAksi>
                  <TombolBatal size="xs" label="Tolak" onBatal={(alasan) => apiKunjungan.batal(k.id, alasan)} keterangan={`${k.kode_kunjungan}, ${k.nama_pasien}`} />
                </>
              ),
            },
          }))}
        />
      </Card>

      <Card id="papan" className="mt-5 scroll-mt-6">
        <CardHead title="Papan antrean" subtitle="Perbarui status saat pasien tiba dan saat dipanggil ke ruang periksa.">
          <FilterPapan pilihan={pilihan} onPilih={setPilihan} />
        </CardHead>
        <div className={cn('grid gap-3.5', susunan)}>
          {kolomTampil.map((kolom) => {
            const daftar = antrean.filter((k) => k.status_kunjungan === kolom.status);
            return (
              <div key={kolom.status} className="min-h-40 min-w-0 rounded-3xl border border-slate-200/90 bg-slate-100/80 p-3.5 shadow-sm">
                <div className="mb-3 flex items-start justify-between gap-2 border-b border-slate-200/80 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-navy">{kolom.judul}</h3>
                    <p className="text-xs text-slate-500">{kolom.sub}</p>
                  </div>
                  <span className="grid min-w-7 place-items-center rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-bold text-slate-700">{daftar.length}</span>
                </div>
                {daftar.length === 0 && <p className="text-[13px] text-teks-pudar">Kosong</p>}
                <div className={cn('grid gap-2.5', susunanKartu)}>
                  {daftar.map((k, i) => (
                    <TiketAntrean key={k.id} k={k} kolom={kolom} index={i} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}