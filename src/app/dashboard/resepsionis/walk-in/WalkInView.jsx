'use client';

// tampilan pendaftaran walk-in: pilih pasien lama atau isi pasien baru, lalu pilih sesi dokter hari ini
import { useState } from 'react';
import { FiAlertTriangle, FiSearch, FiUserCheck } from 'react-icons/fi';
import { daftarWalkInAction } from '@/app/action/resepsionis';
import { Button, Card, CardHead, Field, KuotaText, PageHeader, cn } from '@/components/ui';
import { useCariPasien } from '@/lib/browser/api';
import { useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';
import { jam, tanggal, tanggalHari } from '@/lib/format';

const ATURAN_SESI = { fk_jadwal_id: { label: 'Sesi dokter', wajib: true }, ...ATURAN.keluhan };
const ATURAN_LAMA = { fk_pasien_id: { label: 'Pasien', wajib: true }, ...ATURAN_SESI };
const ATURAN_BARU = { nama_pasien: { label: 'Nama pasien', wajib: true, min: 3, maks: 120 }, ...ATURAN.pasien, ...ATURAN_SESI };

const PILIHAN_MODE = [
  { kunci: 'lama', label: 'Pasien lama' },
  { kunci: 'baru', label: 'Pasien baru' },
];

function susunData(mode, data) {
  const payload = { fk_jadwal_id: Number(data.fk_jadwal_id), keluhan: data.keluhan };
  if (mode === 'lama') payload.fk_pasien_id = Number(data.fk_pasien_id);
  else payload.pasien_baru = data;
  return payload;
}

function CariPasienLama({ terpilih, onPilih, error }) {
  const { kata, setKata, hasil } = useCariPasien();
  let idTerpilih = '';
  if (terpilih) idTerpilih = terpilih.id;
  return (
    <div className="animate-fade-in grid gap-3">
      <input type="hidden" name="fk_pasien_id" value={idTerpilih} />
      <Field label="Cari nama, NIK, atau No. rekam medis">
        <div className="relative">
          <input className="input pr-10" value={kata} onChange={(e) => setKata(e.target.value)} placeholder="Contoh: DS-RM-1 atau nama pasien" aria-invalid={Boolean(error)} />
          <FiSearch className="absolute top-3.5 right-3.5 text-[#9aabc7]" />
        </div>
      </Field>
      {error && !terpilih && <small className="text-xs font-medium text-merah">Pilih pasien dari hasil pencarian terlebih dahulu.</small>}
      {terpilih && (
        <div className="animate-pop-in flex gap-3 rounded-2xl border border-biru/20 bg-biru/7 p-3.5 text-sm text-biru-hover">
          <FiUserCheck className="mt-0.5 shrink-0" />
          <span>
            <b>{terpilih.nama_pasien}</b> ({terpilih.no_rekam_medis}), lahir {tanggal(terpilih.tgl_lahir)}. Alergi: {terpilih.riwayat_alergi}
          </span>
        </div>
      )}
      {hasil.map((p) => {
        const dipilih = Boolean(terpilih) && terpilih.id === p.id;
        let label = 'Pilih';
        let varian = 'lembut';
        if (dipilih) {
          label = 'Dipilih';
          varian = 'sukses';
        }
        return (
          <div key={p.id} className="animate-dropdown flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-3">
            <div className="min-w-0">
              <div className="truncate font-semibold">{p.nama_pasien}</div>
              <div className="truncate text-xs text-teks-pudar">
                {p.no_rekam_medis}, NIK {p.nik}
              </div>
            </div>
            <Button size="xs" variant={varian} onClick={() => onPilih(p)}>
              {label}
            </Button>
          </div>
        );
      })}
      {kata.trim().length >= 2 && hasil.length === 0 && <p className="text-[13px] text-teks-pudar">Pasien tidak ditemukan. Gunakan tab Pasien baru.</p>}
    </div>
  );
}

function IsianPasienBaru({ errors }) {
  return (
    <div className="animate-fade-in grid gap-4 sm:grid-cols-2">
      <Field label="Nama pasien" error={errors.nama_pasien} className="sm:col-span-2">
        <input name="nama_pasien" className="input" />
      </Field>
      <Field label="NIK" error={errors.nik}>
        <input name="nik" className="input" inputMode="numeric" maxLength={16} />
      </Field>
      <Field label="Tanggal lahir" error={errors.tgl_lahir}>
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
        <input name="no_telepon" className="input" placeholder="08xxxxxxxxxx" />
      </Field>
      <Field label="Alamat" error={errors.alamat} className="sm:col-span-2">
        <input name="alamat" className="input" />
      </Field>
      <Field label="Riwayat alergi obat" error={errors.riwayat_alergi} className="sm:col-span-2" hint="Kosongkan bila tidak ada.">
        <input name="riwayat_alergi" className="input" />
      </Field>
    </div>
  );
}

export default function WalkInView({ hariIni, sesi }) {
  const [mode, setMode] = useState('lama');
  const [pasien, setPasien] = useState(null);
  let aturan = ATURAN_LAMA;
  if (mode === 'baru') aturan = ATURAN_BARU;
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan,
    kirim: (data) => daftarWalkInAction(susunData(mode, data)),
  });
  let teksTombol = 'Daftarkan & terbitkan antrean';
  if (sedangProses) teksTombol = 'Mendaftarkan…';

  if (sesi.length === 0) {
    return (
      <>
        <PageHeader title="Daftar pasien walk-in" subtitle={tanggalHari(hariIni)} />
        <Card>
          <div className="flex gap-3 rounded-2xl border border-kuning/30 bg-kuning/8 p-4 text-sm text-[#8a5800]">
            <FiAlertTriangle className="mt-0.5 shrink-0" />
            Tidak ada sesi praktik yang masih berjalan hari ini, sehingga pasien walk-in belum dapat didaftarkan.
          </div>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Daftar pasien walk-in" subtitle={`Pasien datang langsung, ${tanggalHari(hariIni)}. Nomor antrean terbit otomatis.`} />
      <form onSubmit={kirimForm} onChange={saatDiubah} noValidate className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <CardHead title="Data pasien">
            <div className="relative grid grid-cols-2 rounded-full bg-navy/6 p-1" role="tablist">
              <span className={cn('absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-navy transition-transform duration-500 ease-halus', mode === 'baru' && 'translate-x-full')} />
              {PILIHAN_MODE.map((m) => (
                <button
                  key={m.kunci}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.kunci}
                  onClick={() => setMode(m.kunci)}
                  className={cn('relative z-10 h-9 rounded-full px-4 text-[13px] font-semibold', mode === m.kunci && 'text-white', mode !== m.kunci && 'text-teks-sedang')}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </CardHead>
          {mode === 'lama' && <CariPasienLama terpilih={pasien} onPilih={setPasien} error={errors.fk_pasien_id} />}
          {mode === 'baru' && <IsianPasienBaru errors={errors} />}
        </Card>

        <Card>
          <CardHead title="Sesi & keluhan" />
          <div className="grid gap-2">
            <span className="text-[13px] font-semibold text-teks-sedang">Sesi dokter hari ini</span>
            {sesi.map((s) => {
              const penuh = s.sisa_kuota <= 0 || s.sudah_lewat;
              return (
                <label
                  key={s.id}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border border-navy/10 bg-white/70 px-4 py-3 text-sm has-[:checked]:border-biru has-[:checked]:bg-biru/6',
                    errors.fk_jadwal_id && 'border-merah/50',
                    penuh && 'cursor-not-allowed opacity-60',
                    !penuh && 'cursor-pointer',
                  )}
                >
                  <input type="radio" name="fk_jadwal_id" value={s.id} disabled={penuh} className="accent-biru" />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate">{s.nama_dokter}</b>
                    <span className="text-xs text-teks-pudar">
                      {s.spesialisasi}, {jam(s.jam_mulai)} - {jam(s.jam_selesai)}
                    </span>
                  </span>
                  {s.sudah_lewat && <span className="text-xs font-semibold whitespace-nowrap text-teks-pudar">Sesi berakhir</span>}
                  {!s.sudah_lewat && <KuotaText sisa={s.sisa_kuota} kuota={s.kuota_harian} />}
                </label>
              );
            })}
            {errors.fk_jadwal_id && <small className="text-xs font-medium text-merah">Pilih salah satu sesi dokter.</small>}
          </div>
          <Field label="Keluhan" error={errors.keluhan} className="mt-4">
            <textarea name="keluhan" className="input" />
          </Field>
          <Button type="submit" className="mt-5 w-full" disabled={sedangProses}>
            {teksTombol}
          </Button>
        </Card>
      </form>
    </>
  );
}