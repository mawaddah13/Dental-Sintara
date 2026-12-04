'use client';

// tampilan login + registrasi pasien. pemeriksaan input dilakukan sebelum dikirim ke server action
import { useState } from 'react';
import { FiArrowLeft, FiLock } from 'react-icons/fi';
import { loginAction, registerAction } from '@/app/action/auth';
import { ToothArt } from '@/components/Art';
import Logo from '@/components/Logo';
import PasswordInput from '@/components/PasswordInput';
import { Button, Field, cn } from '@/components/ui';
import { useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';

const AKUN_DEMO = ['admin@dentalsintara.id', 'resepsionis@dentalsintara.id', 'dr.hanni@dentalsintara.id', 'salwalahamuddin@gmail.com'];
const ATURAN_DAFTAR = { ...ATURAN.daftar, ...ATURAN.pasien };

function FormMasuk({ next }) {
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN.login,
    kirim: (data) => loginAction({ ...data, next }),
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
      <p className="text-xs leading-relaxed text-teks-pudar">
        Akun demo (password <b className="text-teks-sedang">sintara123</b>): {AKUN_DEMO.join(', ')}
      </p>
    </form>
  );
}

function FormDaftar() {
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN_DAFTAR,
    kirim: (data) => registerAction(data),
  });
  let teks = 'Daftar & masuk';
  if (sedangProses) teks = 'Memproses…';
  return (
    <form onSubmit={kirimForm} onChange={saatDiubah} noValidate className="animate-fade-in grid gap-4 sm:grid-cols-2">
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
      <Field label="NIK" error={errors.nik} hint="16 digit sesuai KTP.">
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
        <input name="no_telepon" type="tel" className="input" placeholder="08xxxxxxxxxx" />
      </Field>
      <Field label="Alamat" error={errors.alamat} className="sm:col-span-2">
        <input name="alamat" className="input" />
      </Field>
      <Field label="Riwayat alergi obat" error={errors.riwayat_alergi} className="sm:col-span-2" hint="Kosongkan bila tidak ada.">
        <input name="riwayat_alergi" className="input" placeholder="Contoh: Amoxicillin (ruam kulit)" />
      </Field>
      <Button type="submit" className="mt-2 w-full sm:col-span-2" disabled={sedangProses}>
        {teks}
      </Button>
    </form>
  );
}

const TAB = [
  { kunci: 'masuk', label: 'Masuk', judul: 'Masuk ke Dental Sintara', sub: 'Satu halaman login untuk pasien, admin, resepsionis, dan dokter.' },
  { kunci: 'daftar', label: 'Daftar pasien', judul: 'Daftar akun pasien', sub: 'Lengkapi data diri sesuai KTP. Nomor rekam medis dibuat otomatis.' },
];

export default function LoginView({ tabAwal, next }) {
  const [tab, setTab] = useState(tabAwal);
  let info = TAB[0];
  if (tab === 'daftar') info = TAB[1];

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[radial-gradient(70%_60%_at_80%_10%,rgba(124,196,255,0.55),transparent_60%),radial-gradient(60%_50%_at_10%_100%,rgba(34,184,207,0.45),transparent_60%),linear-gradient(160deg,var(--biru-tua),var(--biru-hover)_70%,var(--biru-utama))] p-8 text-white md:p-10">
        <Logo light />
        <div className="animate-fade-up relative z-10">
          <h2 className="max-w-[440px] text-[32px] font-extrabold tracking-[-0.04em] md:text-[46px]">Satu akun untuk booking, antrean, dan resep Anda.</h2>
          <p className="mt-3.5 max-w-[420px] text-white/80">
            Pasien mendaftar dengan email pribadi. Admin, resepsionis, dan dokter masuk memakai email resmi @dentalsintara.id.
          </p>
        </div>
        <ToothArt id="auth" className="animate-melayang absolute -right-12 bottom-16 w-48 opacity-90 md:w-72" />
        <p className="relative flex items-center gap-2 text-[13px] text-white/65">
          <FiLock /> Password disimpan dalam bentuk hash bcrypt.
        </p>
      </aside>

      <main className="grid place-items-center px-5 py-10">
        <div className="glass-pekat animate-pop-in w-full max-w-[520px] rounded-[32px] p-6 md:p-8">
          <Button href="/" variant="hantu" size="sm" className="-ml-2.5">
            <FiArrowLeft /> Beranda
          </Button>
          <h1 className="mt-4 text-[28px] font-extrabold tracking-tight">{info.judul}</h1>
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
                className={cn('relative z-10 h-10 rounded-full text-sm font-semibold', tab === t.kunci && 'text-white', tab !== t.kunci && 'text-teks-sedang')}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'masuk' && <FormMasuk next={next} />}
          {tab === 'daftar' && <FormDaftar />}
        </div>
      </main>
    </div>
  );
}
