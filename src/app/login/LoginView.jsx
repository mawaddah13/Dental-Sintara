
'use client';

// tampilan login + registrasi pasien. pemeriksaan input dilakukan sebelum dikirim ke server action
import { useState } from 'react';
import Link from 'next/link';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { loginAction, registerAction, checkNikAction } from '@/app/action/auth';
import Logo from '@/components/Logo';
import PasswordInput from '@/components/PasswordInput';
import Pilihan from '@/components/Pilihan';
import Stepper from '@/components/Stepper';
import { Button, Field, cn } from '@/components/ui';
import { useForm } from '@/lib/browser/aksi';
import { kosongkanKeranjang } from '@/lib/browser/keranjang';
import { ATURAN } from '@/lib/validasi';
import { CATATAN_NIK, OPSI_JK } from '@/lib/konstanta';

// pemilik akun minimal 17 tahun, jadi aturan tanggal lahir pasien biasa ditimpa
const ATURAN_DAFTAR = { ...ATURAN.daftar, ...ATURAN.pasien, ...ATURAN.pemilikAkun };

function FormMasuk({ next }) {
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN.login,
    kirim: (data) => loginAction({ ...data, next }),
    setelahBerhasil: kosongkanKeranjang,
  });

  let teks = 'Masuk';
  if (sedangProses) teks = 'Memproses…';

  return (
    <form onSubmit={kirimForm} onChange={saatDiubah} noValidate className="animate-fade-in grid gap-4">
      <Field label="Email" error={errors.email}>
        <input name="email" type="email" className="input" autoComplete="email" placeholder="nama@gmail.com" />
      </Field>
      <Field label="Password" error={errors.password}>
        <PasswordInput name="password" />
      </Field>
      <Button type="submit" className="mt-2 w-full" disabled={sedangProses}>
        {teks}
      </Button>
    </form>
  );
}

// pendaftaran dibagi 3 langkah supaya form tidak terlalu panjang
const LANGKAH_DAFTAR = [
  { label: 'Akun', field: ['nama_lengkap', 'email', 'password', 'password2'] },
  { label: 'Data diri', field: ['nik', 'tgl_lahir', 'jenis_kelamin', 'no_telepon'] },
  { label: 'Alamat & alergi', field: ['alamat', 'riwayat_alergi'] },
];

function FormDaftar() {
  const [langkah, setLangkah] = useState(0);
  const [nikError, setNikError] = useState('');
  const [nikMemeriksa, setNikMemeriksa] = useState(false);

  const { errors, kirimForm, saatDiubah, periksaLangkah, sedangProses } = useForm({
    aturan: ATURAN_DAFTAR,
    kirim: (data) => registerAction(data),
    setelahBerhasil: kosongkanKeranjang,
    // bila masih ada yang salah, buka langkah pertama yang berisi kesalahan
    saatTidakValid: (salah) => {
      const indeks = LANGKAH_DAFTAR.findIndex((l) => l.field.some((f) => salah[f]));
      if (indeks >= 0) setLangkah(indeks);
    },
  });

  let teks = 'Daftar & masuk';
  if (sedangProses) teks = 'Memproses…';

  const terakhir = langkah === LANGKAH_DAFTAR.length - 1;

  const lanjut = (e) => {
    const form = e.currentTarget.form;
    if (periksaLangkah(form, LANGKAH_DAFTAR[langkah].field)) {
      setLangkah(langkah + 1);
    }
  };

  // periksa NIK ketika pengguna selesai mengisi kolom
  const periksaNIK = async (e) => {
    const nik = e.currentTarget.value.trim();

    setNikError('');

    if (!/^\d{16}$/.test(nik)) return;

    setNikMemeriksa(true);

    try {
      const hasil = await checkNikAction(nik);

      if (!hasil.ok) {
        setNikError(hasil.message || 'NIK tidak dapat diperiksa.');
      }
    } catch {
      setNikError('NIK gagal diperiksa. Silakan coba lagi.');
    } finally {
      setNikMemeriksa(false);
    }
  };

  // semua langkah tetap ada di dalam form (hanya disembunyikan) supaya isiannya ikut terkirim
  const kelasLangkah = (i) =>
    cn('grid gap-4 sm:grid-cols-2', langkah !== i && 'hidden', langkah === i && 'animate-fade-in');

  return (
    <form onSubmit={kirimForm} onChange={saatDiubah} noValidate>
      <Stepper langkah={LANGKAH_DAFTAR.map((l) => l.label)} aktif={langkah} className="mb-6" />

      <div className={kelasLangkah(0)}>
        <Field label="Nama lengkap" error={errors.nama_lengkap} className="sm:col-span-2">
          <input name="nama_lengkap" className="input" maxLength={120} placeholder="Sesuai KTP" />
        </Field>

        <Field label="Email pribadi" error={errors.email} className="sm:col-span-2">
          <input name="email" type="email" className="input" placeholder="nama@gmail.com" autoComplete="email" />
        </Field>

        <Field label="Password" error={errors.password} hint="Minimal 8 karakter.">
          <PasswordInput name="password" autoComplete="new-password" />
        </Field>

        <Field label="Ulangi password" error={errors.password2}>
          <PasswordInput name="password2" autoComplete="new-password" />
        </Field>
      </div>

      <div className={kelasLangkah(1)}>
        <Field
          label="NIK"
          error={nikError || errors.nik}
          hint={nikMemeriksa ? 'Memeriksa NIK...' : CATATAN_NIK}
          className="sm:col-span-2"
        >
          <input
            name="nik"
            className="input"
            inputMode="numeric"
            maxLength={16}
            placeholder="16 digit sesuai KTP"
            onBlur={periksaNIK}
            onChange={() => setNikError('')}
          />
        </Field>

        <Field label="Tanggal lahir" error={errors.tgl_lahir} hint="Pemilik akun minimal 17 tahun.">
          <input name="tgl_lahir" type="date" className="input" />
        </Field>

        <Field label="Jenis kelamin" error={errors.jenis_kelamin}>
          <Pilihan name="jenis_kelamin" options={OPSI_JK} aria-label="Jenis kelamin" />
        </Field>

        <Field label="Nomor telepon" error={errors.no_telepon} className="sm:col-span-2">
          <input name="no_telepon" type="tel" className="input" placeholder="08xxxxxxxxxx" />
        </Field>
      </div>

      <div className={kelasLangkah(2)}>
        <Field label="Alamat" error={errors.alamat} className="sm:col-span-2">
          <input name="alamat" className="input" placeholder="Nama jalan, nomor rumah, kota" />
        </Field>

        <Field label="Riwayat alergi obat" error={errors.riwayat_alergi} className="sm:col-span-2" hint="Kosongkan bila tidak ada.">
          <input name="riwayat_alergi" className="input" placeholder="Contoh: Amoxicillin (ruam kulit)" />
        </Field>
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
            {teks}
          </Button>
        )}
      </div>
    </form>
  );
}

const TAB = [
  {
    kunci: 'masuk',
    label: 'Masuk',
    judul: 'Masuk ke Dental Sintara',
    sub: 'Satu halaman login untuk pasien, admin, resepsionis, dan dokter.',
  },
  {
    kunci: 'daftar',
    label: 'Daftar pasien',
    judul: 'Daftar akun pasien',
    sub: 'Tiga langkah singkat. Nomor rekam medis dibuat otomatis.',
  },
];

export default function LoginView({ tabAwal, next }) {
  const [tab, setTab] = useState(tabAwal);

  let info = TAB[0];
  if (tab === 'daftar') info = TAB[1];

  const pindahKeMasuk = () => {
    setTab('masuk');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[radial-gradient(70%_60%_at_80%_10%,rgba(124,196,255,0.55),transparent_60%),radial-gradient(60%_50%_at_10%_100%,rgba(34,184,207,0.45),transparent_60%),linear-gradient(160deg,var(--biru-tua),var(--biru-hover)_70%,var(--biru-utama))] p-8 text-white md:p-10 lg:sticky lg:top-0 lg:h-screen">
        <Logo light />

        <div className="animate-fade-up relative z-10">
          <h2 className="max-w-[440px] text-[32px] font-extrabold tracking-[-0.04em] md:text-[46px]">
            Satu akun untuk booking, antrean, dan resep Anda.
          </h2>
          <p className="mt-3.5 max-w-[420px] text-white/80">
            Kelola jadwal konsultasi, pantau nomor antrean, dan akses riwayat perawatan gigi Anda dalam satu akun.
          </p>
        </div>

        <div aria-hidden="true" />
      </aside>

      <main className="grid place-items-center px-5 py-10">
        <div className="glass-pekat animate-pop-in w-full max-w-[520px] rounded-[32px] p-6 md:p-8">
          <h1 className="text-[28px] font-extrabold tracking-tight">{info.judul}</h1>
          <p className="mt-1 text-[13px] text-teks-pudar">{info.sub}</p>

          {/* pilihan tab dengan latar yang bergeser halus */}
          <div className="relative my-6 grid grid-cols-2 rounded-full bg-navy/6 p-1" role="tablist">
            <span
              className={cn(
                'absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-navy shadow-[0_8px_18px_-8px_rgba(11,42,91,0.8)] transition-transform duration-500 ease-halus',
                tab === 'daftar' && 'translate-x-full',
              )}
            />

            {TAB.map((t) => (
              <button
                key={t.kunci}
                type="button"
                role="tab"
                aria-selected={tab === t.kunci}
                onClick={() => setTab(t.kunci)}
                className={cn(
                  'relative z-10 h-10 rounded-full text-sm font-semibold',
                  tab === t.kunci && 'text-white',
                  tab !== t.kunci && 'text-teks-sedang',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'masuk' && <FormMasuk next={next} />}
          {tab === 'daftar' && <FormDaftar />}

          <div className="mt-6 border-t border-navy/8 pt-4 text-center">
            {tab === 'masuk' && (
              <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-teks-sedang transition-colors hover:text-biru">
                Jelajahi klinik sebagai tamu <FiArrowRight className="size-3.5" />
              </Link>
            )}

            {tab === 'daftar' && (
              <p className="text-[13px] text-teks-pudar">
                Sudah punya akun?{' '}
                <button type="button" onClick={pindahKeMasuk} className="font-semibold text-biru transition-colors hover:underline">
                  Masuk ke akun Anda
                </button>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
