'use client';

// tampilan antrean hari ini untuk resepsionis
import { useState } from 'react';
import { FiCheckSquare, FiClock, FiEdit2, FiInbox, FiPackage, FiUserPlus, FiUsers } from 'react-icons/fi';
import { ModalAlasan, TombolAksi, dataBatalKunjungan } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import ModalBiodataPasien from '@/components/ModalBiodataPasien';
import Pilihan from '@/components/Pilihan';
import { Badge, Button, Card, CardHead, Kpi, KpiRow, PageHeader, cn } from '@/components/ui';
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

/** biodata pasien dari baris kunjungan, untuk form edit data pasien */
function biodataDariKunjungan(k) {
  return {
    id: k.fk_pasien_id,
    no_rekam_medis: k.no_rekam_medis,
    nama_pasien: k.nama_pasien,
    nik: k.nik,
    tgl_lahir: k.tgl_lahir,
    jenis_kelamin: k.jenis_kelamin,
    no_telepon: k.no_telepon,
    alamat: k.alamat,
    riwayat_alergi: k.riwayat_alergi,
    punya_akun: k.pasien_punya_akun,
  };
}

function TombolEditPasien({ onClick }) {
  return (
    <Button size="xs" variant="kaca" onClick={onClick}>
      <FiEdit2 /> Edit data pasien
    </Button>
  );
}

/** tombol batal hanya membuka modal; modalnya sendiri dirender di luar kartu, di akhir halaman */
function TombolBukaBatal({ label, onClick }) {
  return (
    <Button size="xs" variant="bahaya" onClick={onClick}>
      {label}
    </Button>
  );
}

function TiketAntrean({ k, kolom, index, onBatal }) {
  const bisaBatal = ['terjadwal', 'menunggu'].includes(k.status_kunjungan);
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
        {k.jenis_kunjungan === 'walk-in' && (
          <div className="flex flex-wrap gap-1.5">
            <Badge warna="abu" titik={false}>
              Walk-in
            </Badge>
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
          {bisaBatal && <TombolBukaBatal label="Batal" onClick={() => onBatal(k)} />}
        </div>
      )}
    </div>
  );
}

/** filter papan memakai dropdown aplikasi (sama dengan dropdown lain), bukan select bawaan browser */
function FilterPapan({ pilihan, onPilih }) {
  const opsi = [{ value: 'semua', label: 'Semua status' }];
  for (const k of KOLOM_PAPAN) opsi.push({ value: k.status, label: k.judul });
  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <span className="shrink-0 text-[13px] font-semibold text-teks-sedang">Tampilkan</span>
      <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
        <Pilihan value={pilihan} onChange={onPilih} options={opsi} aria-label="Filter status antrean" className="font-semibold text-navy" />
      </div>
    </div>
  );
}

export default function AntreanView({ hariIni, pending, antrean, stat }) {
  const [pilihan, setPilihan] = useState('semua');
  const [diedit, setDiedit] = useState(null);
  const [dibatalkan, setDibatalkan] = useState(null);
  const bukaBatal = (k) => setDibatalkan(dataBatalKunjungan(`${k.kode_kunjungan}, ${k.nama_pasien}`, (alasan) => apiKunjungan.batal(k.id, alasan)));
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
                  <TombolBukaBatal label="Tolak" onClick={() => bukaBatal(k)} />
                  <TombolEditPasien onClick={() => setDiedit(biodataDariKunjungan(k))} />
                </>
              ),
            },
          }))}
        />
      </Card>

      <Card id="papan" className="mt-5 scroll-mt-6">
        <CardHead title="Papan antrean" subtitle="Perbarui status pasien sampai dipanggil ke ruang periksa. Perbaikan biodata dilakukan di halaman Data Pasien.">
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
                    <TiketAntrean key={k.id} k={k} kolom={kolom} index={i} onBatal={bukaBatal} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* modal di lapisan paling luar halaman, bukan di dalam kartu, supaya latarnya menutupi seluruh layar termasuk sidebar */}
      <ModalAlasan data={dibatalkan} onClose={() => setDibatalkan(null)} />
      <ModalBiodataPasien pasien={diedit} onClose={() => setDiedit(null)} />
    </>
  );
}