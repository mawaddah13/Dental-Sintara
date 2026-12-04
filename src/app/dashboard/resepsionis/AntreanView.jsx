'use client';

// tampilan antrean hari ini untuk resepsionis
import { FiCheckSquare, FiClock, FiInbox, FiPackage, FiUserPlus, FiUsers } from 'react-icons/fi';
import { TombolAksi, TombolBatal } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import { Badge, Button, Card, CardHead, Kpi, KpiRow, NomorAntrean, PageHeader, StatusVerifikasi } from '@/components/ui';
import { apiKunjungan } from '@/lib/browser/api';
import { jam, tanggalHari } from '@/lib/format';

const KOLOM_PAPAN = [
  { status: 'terjadwal', judul: 'Terjadwal', aksi: { status: 'menunggu', label: 'Tandai hadir' } },
  { status: 'menunggu', judul: 'Menunggu', aksi: { status: 'diperiksa', label: 'Panggil periksa' } },
  { status: 'diperiksa', judul: 'Diperiksa', aksi: null },
  { status: 'selesai', judul: 'Selesai', aksi: null },
];

function TiketAntrean({ k, kolom, index }) {
  const bisaBatal = ['terjadwal', 'menunggu'].includes(k.status_kunjungan);
  return (
    <div
      className="animate-stagger flex min-w-0 flex-col justify-between gap-3 rounded-2xl bg-white/90 p-3 text-[13px] shadow-[0_8px_18px_-14px_rgba(20,72,184,0.7)]"
      style={{ '--i': index }}
    >
      <div className="grid gap-2">
        <div className="flex items-center gap-2.5">
          <NomorAntrean nomor={k.nomor_antrean} className="size-9 text-sm" />
          <div className="min-w-0">
            <div className="truncate font-semibold">{k.nama_pasien}</div>
            <div className="truncate text-xs text-teks-pudar">
              {k.nama_dokter}, {jam(k.jam_mulai)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {k.jenis_kunjungan === 'walk-in' && (
            <Badge warna="toska" titik={false}>
              Walk-in
            </Badge>
          )}
          {k.status_verifikasi !== 'TERVERIFIKASI' && <StatusVerifikasi status={k.status_verifikasi} />}
        </div>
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

export default function AntreanView({ hariIni, pending, antrean, stat }) {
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
        <CardHead title="Papan antrean" subtitle="Perbarui status saat pasien tiba dan saat dipanggil ke ruang periksa." />
        <div className="grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-4">
          {KOLOM_PAPAN.map((kolom) => {
            const daftar = antrean.filter((k) => k.status_kunjungan === kolom.status);
            return (
              <div key={kolom.status} className="min-h-40 min-w-0 rounded-3xl border border-white/80 bg-white/40 p-3.5">
                <h3 className="mb-3 flex items-center justify-between text-sm font-bold">
                  {kolom.judul}{' '}
                  <Badge warna="abu" titik={false}>
                    {daftar.length}
                  </Badge>
                </h3>
                {daftar.length === 0 && <p className="text-[13px] text-teks-pudar">Kosong</p>}
                <div className="grid grid-cols-1 gap-2.5">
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