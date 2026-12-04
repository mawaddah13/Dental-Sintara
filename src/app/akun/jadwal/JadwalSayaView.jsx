'use client';

// tampilan jadwal & antrean pasien
import { useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiFileText, FiHash, FiInfo, FiLock } from 'react-icons/fi';
import { TombolBatal } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import Modal from '@/components/Modal';
import Stepper from '@/components/Stepper';
import FilterBar from '@/components/FilterBar';
import { Badge, Button, Card, CardHead, Empty, Field, NomorAntrean, PageHeader, StatusKunjungan, StatusVerifikasi, cn } from '@/components/ui';
import { CATATAN_KEDATANGAN, CATATAN_NIK, SPESIALISASI, STATUS_KUNJUNGAN } from '@/lib/konstanta';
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

// biodata pasien lain (anak / keluarga), minimal 1 tahun
const ATURAN_ORANG_LAIN = { ...ATURAN.pasienLain, ...ATURAN.pasien };
// akun yang belum punya data pasien mengisi biodatanya sendiri (minimal 17 tahun)
const ATURAN_DIRI_BARU = { ...ATURAN.pasienLain, ...ATURAN.pasien, ...ATURAN.pemilikAkun };

const FIELD_BIODATA = ['nama_pasien', 'nik', 'tgl_lahir', 'jenis_kelamin', 'no_telepon', 'alamat', 'riwayat_alergi'];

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
const STATUS_BELUM_DATANG = ['pending', 'terjadwal', 'menunggu'];
const IKON_CATATAN = [FiClock, FiHash, FiCreditCard];

/**
 * catatan kedatangan & registrasi ulang (sama persis di tiket setelah booking dan di detail janji temu).
 * pengingat membawa ktp/kk disembunyikan bila identitas pasien sudah diverifikasi.
 */
function CatatanKedatangan({ terverifikasi }) {
  let daftar = CATATAN_KEDATANGAN;
  if (terverifikasi) daftar = CATATAN_KEDATANGAN.slice(0, 2);
  return (
    <div className="rounded-2xl border border-biru/25 bg-biru/6 p-4 text-navy">
      <div className="mb-2.5 flex items-center gap-2 text-sm font-bold">
        <FiInfo /> Catatan kedatangan & registrasi ulang
      </div>
      <ul className="grid gap-2.5 text-[13px] leading-relaxed">
        {daftar.map((teks, i) => {
          const Ikon = IKON_CATATAN[i];
          return (
            <li key={teks} className="flex gap-2.5">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white text-biru">
                <Ikon size={11} />
              </span>
              <span>{teks}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** isi tiket: kode, pasien, dokter, tanggal, sesi, nomor antrean, status + catatan kedatangan */
function IsiTiket({ tiket }) {
  let nomor = 'Terbit setelah diverifikasi resepsionis';
  if (tiket.nomor_antrean) nomor = String(tiket.nomor_antrean);
  const baris = [
    ['Pasien', tiket.nama_pasien],
    ['Dokter', `${tiket.nama_dokter} (${tiket.spesialisasi})`],
    ['Tanggal kunjungan', tanggalHari(tiket.tanggal_kunjungan)],
    ['Sesi', `${jam(tiket.jam_mulai)} - ${jam(tiket.jam_selesai)}`],
    ['Nomor antrean', nomor],
  ];
  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-dashed border-biru/40 bg-white/80 p-4">
        <div className="mb-1 text-center text-xs text-teks-pudar">Kode kunjungan</div>
        <div className="mb-3 text-center text-2xl font-extrabold tracking-wide text-navy">{tiket.kode_kunjungan}</div>
        <dl className="grid gap-2 text-sm">
          {baris.map(([label, isi]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-navy/5 pb-2">
              <dt className="text-teks-pudar">{label}</dt>
              <dd className="text-right font-semibold">{isi}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 border-b border-navy/5 pb-2">
            <dt className="text-teks-pudar">Untuk</dt>
            <dd>
              <BadgeUntuk k={tiket} />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-teks-pudar">Status</dt>
            <dd>
              <StatusKunjungan status={tiket.status_kunjungan} />
            </dd>
          </div>
        </dl>
      </div>
      {STATUS_BELUM_DATANG.includes(tiket.status_kunjungan) && <CatatanKedatangan terverifikasi={tiket.status_verifikasi === 'TERVERIFIKASI'} />}
    </div>
  );
}

/** tiket yang tampil setelah booking berhasil */
function TiketBooking({ tiket, onTutup }) {
  return (
    <Card className="animate-pop-in">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-hijau/12 text-hijau">
          <FiCheckCircle size={22} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-navy">Booking terkirim</h2>
          <p className="text-[13px] text-teks-pudar">Simpan atau tangkap layar tiket ini. Tiket juga bisa dibuka lagi di daftar janji temu.</p>
        </div>
      </div>
      <IsiTiket tiket={tiket} />
      <Button variant="kaca" className="mt-5 w-full" onClick={onTutup}>
        Buat booking lain
      </Button>
    </Card>
  );
}

/** detail tiket dari daftar janji temu & riwayat */
function ModalTiket({ tiket, onClose }) {
  if (!tiket) return null;
  return (
    <Modal open onClose={onClose} title="Detail tiket" subtitle="Tunjukkan kode kunjungan ini di meja resepsionis.">
      <IsiTiket tiket={tiket} />
    </Modal>
  );
}

/** badge pembeda: untuk diri sendiri atau untuk orang lain */
function BadgeUntuk({ k }) {
  if (k.untuk_diri_sendiri) return <Badge warna="biru">Untuk Diri Sendiri</Badge>;
  // nama pasien bisa panjang, jadi badge boleh turun baris di layar sempit
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ungu/12 px-2.5 py-0.5 text-xs font-semibold text-ungu">
      <span className="size-1.5 shrink-0 rounded-full bg-current" />
      Untuk Orang Lain: {k.nama_pasien}
    </span>
  );
}

/** biodata pemilik akun yang terkunci (hanya ditampilkan, diambil server dari profil) */
function BiodataTerkunci({ biodata }) {
  let jk = 'Laki-laki';
  if (biodata.jenis_kelamin === 'P') jk = 'Perempuan';
  const isi = [
    ['Nama lengkap', biodata.nama_pasien, 'sm:col-span-2'],
    ['NIK', biodata.nik, ''],
    ['Tanggal lahir', biodata.tgl_lahir, ''],
    ['Jenis kelamin', jk, ''],
    ['Nomor telepon', biodata.no_telepon, ''],
    ['Alamat', biodata.alamat, 'sm:col-span-2'],
    ['Riwayat alergi', biodata.riwayat_alergi, 'sm:col-span-2'],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex items-center gap-2 text-[13px] text-teks-pudar sm:col-span-2">
        Status identitas: <StatusVerifikasi status={biodata.status_verifikasi} />
      </div>
      {isi.map(([label, nilai, kelas]) => (
        <Field key={label} label={label} className={kelas}>
          <input className="input cursor-not-allowed bg-navy/5 text-teks-sedang" value={nilai} readOnly tabIndex={-1} />
        </Field>
      ))}
    </div>
  );
}

/** biodata yang diisi manual: untuk orang lain, atau akun yang belum punya data pasien */
function BiodataIsian({ errors, untukOrangLain }) {
  let labelNama = 'Nama lengkap';
  let petunjukLahir = 'Pemilik akun minimal 17 tahun.';
  if (untukOrangLain) {
    labelNama = 'Nama pasien';
    petunjukLahir = 'Usia pasien minimal 1 tahun.';
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={labelNama} error={errors.nama_pasien} className="sm:col-span-2">
        <input name="nama_pasien" className="input" maxLength={120} placeholder="Sesuai KTP/KK" />
      </Field>
      <Field label="NIK" error={errors.nik} hint={CATATAN_NIK} className="sm:col-span-2">
        <input name="nik" className="input" inputMode="numeric" maxLength={16} placeholder="16 digit dari KTP/KK" />
      </Field>
      <Field label="Tanggal lahir" error={errors.tgl_lahir} hint={petunjukLahir}>
        <input name="tgl_lahir" type="date" className="input" />
      </Field>
      <Field label="Jenis kelamin" error={errors.jenis_kelamin}>
        <select name="jenis_kelamin" className="input" defaultValue="">
          <option value="" disabled>
            Pilih
          </option>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
      </Field>
      <Field label="Nomor telepon" error={errors.no_telepon}>
        <input name="no_telepon" type="tel" className="input" placeholder="08xxxxxxxxxx" />
      </Field>
      <Field label="Alamat" error={errors.alamat} className="sm:col-span-2">
        <input name="alamat" className="input" />
      </Field>
      <Field label="Riwayat alergi obat" error={errors.riwayat_alergi} hint="Kosongkan bila tidak ada." className="sm:col-span-2">
        <input name="riwayat_alergi" className="input" placeholder="Contoh: Amoxicillin (ruam kulit)" />
      </Field>
    </div>
  );
}

// booking dibagi 3 langkah: pilih pasien, pilih jadwal, isi keluhan & cek ringkasan
const LANGKAH_BOOKING = [
  { label: 'Data pasien', field: ['nama_pasien', ...FIELD_BIODATA] },
  { label: 'Jadwal', field: ['fk_dokter_id', 'tanggal_kunjungan', 'fk_jadwal_id'] },
  { label: 'Keluhan', field: ['keluhan'] },
];

function FormBooking({ dokter, hariIni, dokterAwal, biodata }) {
  const awal = dokter.find((d) => d.id === dokterAwal);
  let spesialisasiAwal = '';
  let dokterIdAwal = '';
  if (awal) {
    spesialisasiAwal = awal.spesialisasi;
    dokterIdAwal = String(awal.id);
  }
  const [langkah, setLangkah] = useState(0);
  const [spesialisasi, setSpesialisasi] = useState(spesialisasiAwal);
  const [dokterId, setDokterId] = useState(dokterIdAwal);
  const [tanggal, setTanggal] = useState('');
  const [sesiDipilih, setSesiDipilih] = useState('');
  const [tiket, setTiket] = useState(null);
  const [diriSendiri, setDiriSendiri] = useState(true);
  const [namaLain, setNamaLain] = useState('');
  const { sesi, memuat } = useSesiJadwal(dokterId, tanggal);

  // aturan form mengikuti pilihan pasien
  let aturan = ATURAN_BOOKING;
  if (diriSendiri && !biodata) aturan = { ...ATURAN_BOOKING, ...ATURAN_DIRI_BARU };
  if (!diriSendiri) aturan = { ...ATURAN_BOOKING, ...ATURAN_ORANG_LAIN };

  const kirimBooking = (data) => {
    const isi = {
      fk_jadwal_id: Number(data.fk_jadwal_id),
      tanggal_kunjungan: data.tanggal_kunjungan,
      keluhan: data.keluhan,
      untuk_diri_sendiri: diriSendiri,
    };
    // biodata hanya dikirim bila diisi manual (orang lain / akun tanpa data pasien)
    for (const nama of FIELD_BIODATA) {
      if (data[nama] !== undefined) isi[nama] = data[nama];
    }
    return apiKunjungan.booking(isi);
  };

  const { errors, kirimForm, saatDiubah, periksaLangkah, sedangProses } = useForm({
    aturan,
    kirim: kirimBooking,
    setelahBerhasil: (hasil) => {
      setTanggal('');
      setSesiDipilih('');
      setLangkah(0);
      if (hasil.kunjungan) setTiket(hasil.kunjungan);
    },
    saatTidakValid: (salah) => {
      const indeks = LANGKAH_BOOKING.findIndex((l) => l.field.some((f) => salah[f]));
      if (indeks >= 0) setLangkah(indeks);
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
  const terakhir = langkah === LANGKAH_BOOKING.length - 1;

  const lanjut = (e) => {
    const form = e.currentTarget.form;
    if (!periksaLangkah(form, LANGKAH_BOOKING[langkah].field)) return;
    if (langkah === 0 && !diriSendiri) setNamaLain(form.elements.nama_pasien.value);
    setLangkah(langkah + 1);
  };

  // ringkasan sebelum dikirim
  let namaPasien = namaLain;
  if (diriSendiri && biodata) namaPasien = biodata.nama_pasien;
  let sesiTerpilih = null;
  if (sesiDipilih) sesiTerpilih = sesi.find((x) => String(x.id) === sesiDipilih);
  const ringkasan = [['Pasien', namaPasien]];
  if (dipilih) ringkasan.push(['Dokter', `${dipilih.nama_dokter} (${dipilih.spesialisasi})`]);
  if (tanggal) ringkasan.push(['Tanggal', tanggalHari(tanggal)]);
  if (sesiTerpilih) ringkasan.push(['Sesi', `${jam(sesiTerpilih.jam_mulai)} - ${jam(sesiTerpilih.jam_selesai)}`]);

  // semua langkah tetap ada di dalam form (hanya disembunyikan) supaya isiannya ikut terkirim
  const kelasLangkah = (i) => cn(langkah !== i && 'hidden', langkah === i && 'animate-fade-in');

  return (
    <Card as="form" onSubmit={kirimForm} onChange={saatDiubah} noValidate>
      <CardHead title="Booking jadwal baru" subtitle="Satu sesi maksimal 2 pasien. Booking hari ini ditutup 1 jam sebelum sesi berakhir." />
      <Stepper langkah={LANGKAH_BOOKING.map((l) => l.label)} aktif={langkah} className="mb-6" />

      <div className={cn('grid gap-4', kelasLangkah(0))}>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-navy/8 bg-white/60 p-3.5 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-biru" checked={diriSendiri} onChange={(e) => setDiriSendiri(e.target.checked)} />
          <span>Saya mendaftarkan diri sendiri (Gunakan data profil akun saya)</span>
        </label>
        {!diriSendiri && (
          <div className="flex gap-2.5 rounded-2xl border border-kuning/30 bg-kuning/8 p-3.5 text-[13px] text-[#8a5800]">
            <FiInfo className="mt-0.5 shrink-0" />
            Anda sedang mendaftarkan pasien lain. Pastikan NIK dan identitas sesuai dengan KTP/KK pasien yang akan hadir di klinik.
          </div>
        )}
        {diriSendiri && biodata && <BiodataTerkunci biodata={biodata} />}
        {diriSendiri && !biodata && <BiodataIsian key="diri" errors={errors} untukOrangLain={false} />}
        {!diriSendiri && <BiodataIsian key="lain" errors={errors} untukOrangLain />}
      </div>

      <div className={cn('grid gap-4 sm:grid-cols-2', kelasLangkah(1))}>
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
            {SPESIALISASI.map((sp) => (
              <option key={sp}>{sp}</option>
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
      </div>

      <div className={cn('grid gap-4', kelasLangkah(2))}>
        <Field label="Keluhan" error={errors.keluhan}>
          <textarea name="keluhan" className="input" maxLength={1000} placeholder="Contoh: gigi geraham kiri bawah ngilu saat minum dingin" />
        </Field>
        <div className="rounded-2xl border border-navy/8 bg-white/60 p-4">
          <div className="mb-2 text-sm font-bold text-navy">Ringkasan booking</div>
          <dl className="grid gap-1.5 text-sm">
            {ringkasan.map(([label, isi]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-teks-pudar">{label}</dt>
                <dd className="text-right font-semibold">{isi}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-6 flex gap-2.5">
        {langkah > 0 && (
          <Button variant="kaca" className="flex-1" onClick={() => setLangkah(langkah - 1)}>
            <FiArrowLeft /> Kembali
          </Button>
        )}
        {!terakhir && (
          <Button className="flex-1" onClick={lanjut}>
            Lanjut <FiArrowRight />
          </Button>
        )}
        {terakhir && (
          <Button type="submit" className="flex-1" disabled={sedangProses}>
            {teksTombol}
          </Button>
        )}
      </div>
    </Card>
  );
}

function KunjunganAktif({ k, index, onLihat }) {
  let keterangan = `Nomor antrean ${k.nomor_antrean}. Hadir dalam rentang sesi, maksimal 1 jam sebelum sesi berakhir.`;
  if (k.status_kunjungan === 'pending') keterangan = 'Menunggu verifikasi resepsionis. Nomor antrean terbit setelah disetujui.';
  const terkunci = !k.bisa_batal_mandiri && ['terjadwal', 'menunggu'].includes(k.status_kunjungan);
  return (
    <div className="animate-stagger grid min-w-0 grid-cols-1 gap-2.5 rounded-2xl bg-white/85 p-4 shadow-[0_10px_24px_-18px_rgba(20,72,184,0.6)]" style={{ '--i': index }}>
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
      <div>
        <BadgeUntuk k={k} />
      </div>
      <p className="text-[13px] text-teks-pudar">{keterangan}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span className="text-xs text-teks-pudar">{k.kode_kunjungan}</span>
          <Button variant="lembut" size="xs" onClick={onLihat}>
            <FiFileText /> Lihat tiket
          </Button>
        </span>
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

export default function JadwalSayaView({ filter, hariIni, dokterAwal, biodata, dokter, aktif, riwayat }) {
  const [tiketDilihat, setTiketDilihat] = useState(null);
  return (
    <>
      <PageHeader title="Janji temu saya" subtitle="Ajukan booking untuk diri sendiri atau keluarga, pantau nomor antrean, dan batalkan paling lambat 24 jam sebelum jadwal." />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <FormBooking dokter={dokter} hariIni={hariIni} dokterAwal={dokterAwal} biodata={biodata} />
        <Card>
          <CardHead title="Kunjungan aktif" subtitle={`${aktif.length} kunjungan berjalan`} />
          {aktif.length === 0 && <Empty icon={<FiCalendar size={34} />}>Belum ada kunjungan aktif. Ajukan booking lewat formulir.</Empty>}
          <div className="grid grid-cols-1 gap-3">
            {aktif.map((k, i) => (
              <KunjunganAktif key={k.id} k={k} index={i} onLihat={() => setTiketDilihat(k)} />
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
            { key: 'untuk', label: 'Pasien' },
            { key: 'antrean', label: 'Antrean' },
            { key: 'keluhan', label: 'Keluhan' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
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
                    {jam(k.jam_mulai)} - {jam(k.jam_selesai)}
                  </div>
                </>
              ),
              untuk: <BadgeUntuk k={k} />,
              antrean: strip(k.nomor_antrean),
              keluhan: (
                <>
                  {k.keluhan}
                  {k.alasan_batal && <div className="text-xs text-merah">Alasan batal: {k.alasan_batal}</div>}
                </>
              ),
              status: <StatusKunjungan status={k.status_kunjungan} />,
              aksi: (
                <Button variant="kaca" size="xs" onClick={() => setTiketDilihat(k)}>
                  <FiFileText /> Tiket
                </Button>
              ),
            },
          }))}
        />
      </Card>
      <ModalTiket tiket={tiketDilihat} onClose={() => setTiketDilihat(null)} />
    </>
  );
}