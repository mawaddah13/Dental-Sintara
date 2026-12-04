'use client';

// tampilan jadwal & antrean pasien
import { useState } from 'react';
import { FiCalendar, FiCheckCircle, FiInfo, FiLock } from 'react-icons/fi';
import { TombolBatal } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Badge, Button, Card, CardHead, Empty, Field, NomorAntrean, PageHeader, StatusKunjungan, cn } from '@/components/ui';
import { SPESIALISASI, STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { apiKunjungan, useSesiJadwal } from '@/lib/browser/api';
import { useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';
import { hariDari, jam, strip, tambahHari, tanggalHari } from '@/lib/format';

const ATURAN_BOOKING = {
  fk_dokter_id: { label: 'Dokter', wajib: true },
  tanggal_kunjungan: { label: 'Tanggal kunjungan', wajib: true },
  fk_jadwal_id: { label: 'Sesi jadwal', wajib: true },
  ...ATURAN.keluhan,
};

const OPSI_STATUS = Object.entries(STATUS_KUNJUNGAN).map(([value, s]) => ({ value, label: s.label }));

/** status sesi untuk pasien: waktu habis, kuota penuh, sisa 1 slot, atau tersedia 2 slot */
function statusSesi(s) {
  if (s.waktu_habis) return { bisa: false, warna: 'abu', label: 'Waktu Booking Habis' };
  if (s.sisa_kuota <= 0) return { bisa: false, warna: 'merah', label: 'Kuota Penuh' };
  if (s.sisa_kuota === 1) return { bisa: true, warna: 'kuning', label: 'Sisa 1 slot' };
  return { bisa: true, warna: 'hijau', label: `Tersedia ${s.sisa_kuota} slot` };
}

function PilihanSesi({ dokterId, tanggal, sesi, memuat, terpilih, onPilih, error }) {
  if (!dokterId || !tanggal) return <p className="text-[13px] text-teks-pudar">Pilih dokter dan tanggal untuk melihat sesi yang tersedia.</p>;
  if (memuat) return <p className="text-[13px] text-teks-pudar">Memeriksa kuota…</p>;
  if (hariDari(tanggal) === 'Minggu') {
    return (
      <div className="flex gap-2.5 rounded-2xl border border-kuning/30 bg-kuning/8 p-3.5 text-[13px] text-[#8a5800]">
        <FiInfo className="mt-0.5 shrink-0" />
        Klinik tutup pada hari Minggu. Pilih tanggal lain.
      </div>
    );
  }
  if (sesi.length === 0) {
    return (
      <div className="flex gap-2.5 rounded-2xl border border-kuning/30 bg-kuning/8 p-3.5 text-[13px] text-[#8a5800]">
        <FiInfo className="mt-0.5 shrink-0" />
        Dokter ini tidak praktik pada hari {hariDari(tanggal)}. Pilih tanggal yang jatuh pada hari praktiknya.
      </div>
    );
  }
  return (
    <>
      {sesi.map((s) => {
        const st = statusSesi(s);
        const dipilih = terpilih === String(s.id);
        return (
          <label
            key={s.id}
            className={cn(
              'animate-fade-in flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm',
              dipilih && 'border-biru bg-biru/6',
              !dipilih && 'border-navy/10 bg-white/70',
              error && !dipilih && 'border-merah/50',
              !st.bisa && 'cursor-not-allowed opacity-60',
              st.bisa && 'cursor-pointer',
            )}
          >
            <input type="radio" name="fk_jadwal_id" value={s.id} className="accent-biru" checked={dipilih} disabled={!st.bisa} onChange={() => onPilih(String(s.id))} />
            <span className="flex-1">
              <b>{s.hari_praktik}</b> {jam(s.jam_mulai)} - {jam(s.jam_selesai)}
            </span>
            <Badge warna={st.warna}>{st.label}</Badge>
          </label>
        );
      })}
    </>
  );
}

/** tiket / bukti booking yang tampil setelah booking berhasil */
function TiketBooking({ tiket, onTutup }) {
  let nomor = 'Terbit setelah diverifikasi resepsionis';
  if (tiket.nomor_antrean) nomor = String(tiket.nomor_antrean);
  const baris = [
    ['Kode kunjungan', tiket.kode_kunjungan],
    ['Dokter', `${tiket.nama_dokter} (${tiket.spesialisasi})`],
    ['Tanggal kunjungan', tanggalHari(tiket.tanggal_kunjungan)],
    ['Sesi', `${jam(tiket.jam_mulai)} - ${jam(tiket.jam_selesai)}`],
    ['Nomor antrean', nomor],
  ];
  return (
    <Card className="animate-pop-in">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-hijau/12 text-hijau">
          <FiCheckCircle size={22} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-navy">Booking terkirim</h2>
          <p className="text-[13px] text-teks-pudar">Simpan atau tangkap layar tiket ini.</p>
        </div>
      </div>
      <div className="rounded-2xl border border-dashed border-biru/40 bg-white/80 p-4">
        <div className="mb-3 text-center text-2xl font-extrabold tracking-wide text-navy">{tiket.kode_kunjungan}</div>
        <dl className="grid gap-2 text-sm">
          {baris.map(([label, isi]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-navy/5 pb-2 last:border-0">
              <dt className="text-teks-pudar">{label}</dt>
              <dd className="text-right font-semibold">{isi}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-teks-pudar">Status</dt>
            <dd>
              <StatusKunjungan status={tiket.status_kunjungan} />
            </dd>
          </div>
        </dl>
      </div>
      <div className="mt-4 flex gap-2.5 rounded-2xl border border-biru/25 bg-biru/6 p-3.5 text-[13px] text-navy">
        <FiInfo className="mt-0.5 shrink-0" />
        Harap hadir di klinik di dalam rentang jam sesi yang dipilih (paling lambat 30 menit sebelum sesi berakhir) dan tunjukkan Kode Kunjungan ini kepada
        resepsionis untuk registrasi ulang.
      </div>
      <Button variant="kaca" className="mt-5 w-full" onClick={onTutup}>
        Buat booking lain
      </Button>
    </Card>
  );
}

function FormBooking({ dokter, hariIni, dokterAwal }) {
  const awal = dokter.find((d) => d.id === dokterAwal);
  let spesialisasiAwal = '';
  let dokterIdAwal = '';
  if (awal) {
    spesialisasiAwal = awal.spesialisasi;
    dokterIdAwal = String(awal.id);
  }
  const [spesialisasi, setSpesialisasi] = useState(spesialisasiAwal);
  const [dokterId, setDokterId] = useState(dokterIdAwal);
  const [tanggal, setTanggal] = useState('');
  const [sesiDipilih, setSesiDipilih] = useState('');
  const [tiket, setTiket] = useState(null);
  const { sesi, memuat } = useSesiJadwal(dokterId, tanggal);
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN_BOOKING,
    kirim: (data) => apiKunjungan.booking({ fk_jadwal_id: Number(data.fk_jadwal_id), tanggal_kunjungan: data.tanggal_kunjungan, keluhan: data.keluhan }),
    setelahBerhasil: (hasil) => {
      setTanggal('');
      setSesiDipilih('');
      if (hasil.kunjungan) setTiket(hasil.kunjungan);
    },
  });
  if (tiket) return <TiketBooking tiket={tiket} onTutup={() => setTiket(null)} />;

  const pilihanDokter = dokter.filter((d) => !spesialisasi || d.spesialisasi === spesialisasi);
  const dipilih = dokter.find((d) => String(d.id) === dokterId);
  let petunjukTanggal;
  if (dipilih) {
    let hari = 'belum ada';
    if (dipilih.hari.length > 0) hari = dipilih.hari.join(', ');
    petunjukTanggal = `Hari praktik ${dipilih.nama_dokter}: ${hari}.`;
  }
  let teksTombol = 'Ajukan booking';
  if (sedangProses) teksTombol = 'Mengirim…';

  return (
    <Card as="form" onSubmit={kirimForm} onChange={saatDiubah} noValidate>
      <CardHead title="Booking jadwal baru" subtitle="Satu sesi maksimal 2 pasien. Booking hari ini ditutup 1 jam sebelum sesi berakhir." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Spesialisasi">
          <select
            className="input"
            value={spesialisasi}
            onChange={(e) => {
              setSpesialisasi(e.target.value);
              setDokterId('');
            }}
          >
            <option value="">Semua spesialisasi</option>
            {SPESIALISASI.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Dokter" error={errors.fk_dokter_id}>
          <select name="fk_dokter_id" className="input" value={dokterId} onChange={(e) => setDokterId(e.target.value)}>
            <option value="">Pilih dokter</option>
            {pilihanDokter.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama_dokter}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tanggal kunjungan" error={errors.tanggal_kunjungan} hint={petunjukTanggal} className="sm:col-span-2">
          <input
            name="tanggal_kunjungan"
            type="date"
            className="input"
            value={tanggal}
            min={hariIni}
            max={tambahHari(hariIni, 60)}
            onChange={(e) => {
              setTanggal(e.target.value);
              setSesiDipilih('');
            }}
          />
        </Field>
        <div className="grid gap-2 sm:col-span-2">
          <span className="text-[13px] font-semibold text-teks-sedang">Sesi jadwal</span>
          <PilihanSesi dokterId={dokterId} tanggal={tanggal} sesi={sesi} memuat={memuat} terpilih={sesiDipilih} onPilih={setSesiDipilih} error={errors.fk_jadwal_id} />
          {errors.fk_jadwal_id && <small className="text-xs font-medium text-merah">Pilih salah satu sesi yang masih tersedia.</small>}
        </div>
        <Field label="Keluhan" error={errors.keluhan} className="sm:col-span-2">
          <textarea name="keluhan" className="input" maxLength={1000} placeholder="Contoh: gigi geraham kiri bawah ngilu saat minum dingin" />
        </Field>
      </div>
      <Button type="submit" className="mt-6 w-full" disabled={sedangProses}>
        {teksTombol}
      </Button>
    </Card>
  );
}

function KunjunganAktif({ k, index }) {
  let keterangan = `Nomor antrean Anda ${k.nomor_antrean}. Hadir dalam rentang sesi, paling lambat 30 menit sebelum sesi berakhir.`;
  if (k.status_kunjungan === 'pending') keterangan = 'Menunggu verifikasi resepsionis. Nomor antrean terbit setelah disetujui.';
  const terkunci = !k.bisa_batal_mandiri && ['terjadwal', 'menunggu'].includes(k.status_kunjungan);
  return (
    <div className="animate-stagger grid gap-2.5 rounded-2xl bg-white/85 p-4 shadow-[0_10px_24px_-18px_rgba(20,72,184,0.6)]" style={{ '--i': index }}>
      <div className="flex items-center gap-3">
        <NomorAntrean nomor={k.nomor_antrean} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{k.nama_dokter}</div>
          <div className="text-xs text-teks-pudar">
            {tanggalHari(k.tanggal_kunjungan)}, {jam(k.jam_mulai)} - {jam(k.jam_selesai)}
          </div>
        </div>
        <StatusKunjungan status={k.status_kunjungan} />
      </div>
      <p className="text-[13px] text-teks-pudar">{keterangan}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-teks-pudar">{k.kode_kunjungan}</span>
        {k.bisa_batal_mandiri && <TombolBatal onBatal={(alasan) => apiKunjungan.batal(k.id, alasan)} keterangan={`${k.kode_kunjungan} dengan ${k.nama_dokter}`} />}
        {terkunci && (
          <span className="flex items-center gap-1.5 text-xs text-teks-pudar">
            <FiLock /> Batal terkunci (kurang dari 24 jam), hubungi resepsionis
          </span>
        )}
      </div>
    </div>
  );
}

export default function JadwalSayaView({ filter, hariIni, dokterAwal, dokter, aktif, riwayat }) {
  return (
    <>
      <PageHeader title="Jadwal & antrean saya" subtitle="Ajukan booking, pantau nomor antrean, dan batalkan paling lambat 24 jam sebelum jadwal." />

      <div className="grid items-start gap-5 xl:grid-cols-[1.25fr_1fr]">
        <FormBooking dokter={dokter} hariIni={hariIni} dokterAwal={dokterAwal} />
        <Card>
          <CardHead title="Kunjungan aktif" subtitle={`${aktif.length} kunjungan berjalan`} />
          {aktif.length === 0 && <Empty icon={<FiCalendar size={34} />}>Belum ada kunjungan aktif. Ajukan booking lewat formulir.</Empty>}
          <div className="grid gap-3">
            {aktif.map((k, i) => (
              <KunjunganAktif key={k.id} k={k} index={i} />
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHead title="Riwayat kunjungan" subtitle="Saring berdasarkan rentang tanggal dan status, lalu urutkan sesuai kebutuhan." />
        <FilterBar
          action="/akun/jadwal"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'dari', label: 'Dari tanggal', type: 'date' },
            { name: 'sampai', label: 'Sampai tanggal', type: 'date' },
            { name: 'status', label: 'Status', type: 'select', all: 'Semua status', options: OPSI_STATUS },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.kunjungan.filter((o) => o.value !== 'pasien') },
          ]}
        />
        <DataTable
          empty="Tidak ada kunjungan pada filter ini."
          columns={[
            { key: 'dokter', label: 'Dokter', role: 'title' },
            { key: 'kode', label: 'Kode', role: 'subtitle' },
            { key: 'tanggal', label: 'Tanggal & sesi' },
            { key: 'antrean', label: 'Antrean' },
            { key: 'keluhan', label: 'Keluhan' },
            { key: 'status', label: 'Status', role: 'badge' },
          ]}
          rows={riwayat.map((k) => ({
            id: k.id,
            avatar: k.nama_dokter,
            cells: {
              dokter: k.nama_dokter,
              kode: `${k.kode_kunjungan}, ${k.spesialisasi}`,
              tanggal: (
                <>
                  {tanggalHari(k.tanggal_kunjungan)}
                  <div className="text-xs text-teks-pudar">
                    {jam(k.jam_mulai)}–{jam(k.jam_selesai)}
                  </div>
                </>
              ),
              antrean: strip(k.nomor_antrean),
              keluhan: (
                <>
                  {k.keluhan}
                  {k.alasan_batal && <div className="text-xs text-merah">Alasan batal: {k.alasan_batal}</div>}
                </>
              ),
              status: <StatusKunjungan status={k.status_kunjungan} />,
            },
          }))}
        />
      </Card>
    </>
  );
}
