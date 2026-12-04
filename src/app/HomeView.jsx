// tampilan landing page
import Form from 'next/form';
import Link from 'next/link';
import { FaTeeth, FaTeethOpen, FaTooth, FaUserMd } from 'react-icons/fa';
import { FiArrowUpRight, FiCheck, FiClock, FiLayers, FiMail, FiMapPin, FiPhone, FiScissors, FiSearch, FiSun } from 'react-icons/fi';
import { ClinicArt, ToothArt } from '@/components/Art';
import DoctorCard from '@/components/DoctorCard';
import { Badge, Button, cn } from '@/components/ui';
import { HARI, SPESIALISASI } from '@/lib/konstanta';
import { KLINIK, POLI } from '@/data/klinik';
import { rupiah } from '@/lib/format';

const IKON = { sun: FiSun, scissors: FiScissors, tooth: FaTooth, teeth: FaTeeth, teethOpen: FaTeethOpen };

function SectionHead({ title, sub, children }) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
      <div>
        <h2 className="text-[30px] font-extrabold tracking-[-0.035em] md:text-[44px]">{title}</h2>
        {sub && <p className="mt-2.5 max-w-[540px] text-teks-sedang">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function FloatChip({ icon, value, label, className }) {
  return (
    <div className={cn('glass-pekat absolute flex items-center gap-3 rounded-[18px] px-4 py-3 text-xs leading-tight text-teks-pudar', className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-biru to-toska text-white">{icon}</span>
      <span>
        <b className="block text-lg tracking-tight text-navy md:text-xl">{value}</b>
        {label}
      </span>
    </div>
  );
}

/** gaya kartu poli: unggulan (biru penuh), lebar, atau biasa */
function gayaPoli(gaya) {
  if (gaya === 'unggulan') {
    return {
      kartu: 'border border-white/40 bg-gradient-to-br from-biru via-biru-hover to-toska text-white shadow-[0_30px_60px_-30px_rgba(20,72,184,0.8)] md:col-span-2 lg:col-span-3',
      ikon: 'bg-white/20',
      tautan: 'bg-white text-biru',
      pudar: 'text-white/80',
      garis: 'border-white/25',
    };
  }
  let lebar = 'lg:col-span-2';
  if (gaya === 'lebar') lebar = 'lg:col-span-3';
  return {
    kartu: cn('glass', lebar),
    ikon: 'bg-gradient-to-br from-white to-biru-muda text-biru',
    tautan: 'bg-navy text-white',
    pudar: 'text-teks-pudar',
    garis: 'border-navy/8',
  };
}

function KartuPoli({ poli, index, layanan }) {
  const Ikon = IKON[poli.ikon];
  const g = gayaPoli(poli.gaya);
  return (
    <article style={{ '--i': index }} className={cn('animate-stagger hover-lift flex min-h-[250px] flex-col gap-3.5 rounded-3xl p-6', g.kartu)}>
      <div className="flex items-center justify-between">
        <span className={cn('grid size-13 place-items-center rounded-2xl', g.ikon)}>
          <Ikon size={24} />
        </span>
        <Link
          href={`/jadwal-dokter?spesialisasi=${encodeURIComponent(poli.nama)}`}
          aria-label={`Dokter ${poli.nama}`}
          className={cn('grid size-9 place-items-center rounded-full hover:rotate-45', g.tautan)}
        >
          <FiArrowUpRight />
        </Link>
      </div>
      <div>
        <h3 className="text-[21px] font-bold">{poli.nama}</h3>
        <p className={cn('mt-1 text-[13px]', g.pudar)}>{poli.desc}</p>
      </div>
      <ul className="mt-auto grid gap-2 text-sm">
        {layanan.map((l) => (
          <li key={l.id} className={cn('flex justify-between gap-3 border-t pt-2', g.garis)}>
            <span>{l.nama_layanan}</span>
            <span className={cn('whitespace-nowrap', g.pudar)}>{rupiah(l.estimasi_biaya)}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function HomeView({ isPasien, bookingHref, layanan, statistik, dokter }) {
  let tautanDaftar = '/login?tab=daftar';
  let labelDaftar = 'Daftar sebagai pasien';
  if (isPasien) {
    tautanDaftar = '/portal/jadwal';
    labelDaftar = 'Booking jadwal';
  }
  return (
    <>
      {/* hero */}
      <section className="mx-auto max-w-[1200px] px-5 pt-8 md:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_1fr]">
          <div className="animate-fade-up">
            <span className="glass inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold text-teks-sedang">
              <span className="grid size-6 place-items-center rounded-full bg-biru text-white">
                <FaTooth size={11} />
              </span>
              Booking online dengan kuota harian terpantau
            </span>
            <h1 className="mt-6 mb-5 bg-gradient-to-b from-navy via-biru to-es bg-clip-text text-[46px] leading-[0.95] font-extrabold tracking-[-0.045em] text-transparent uppercase sm:text-[64px] lg:text-[88px]">
              Senyum sehat, jadwal tepat
            </h1>
            <p className="max-w-[470px] text-[17px] text-teks-sedang">
              <strong className="text-navy">Dental Sintara</strong> menyatukan booking dokter gigi, nomor antrean, rekam medis, dan apotek
              klinik. Pilih dokter, ambil sesi, lalu datang sesuai nomor antrean Anda.
            </p>
            <div className="mt-8 flex items-center gap-2.5">
              <Button href={bookingHref}>Booking jadwal</Button>
              <Button href="/#dokter" variant="kaca" size="icon" aria-label="Lihat dokter dan jadwal">
                <FiArrowUpRight size={18} />
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-[13px] text-teks-pudar">
              {KLINIK.jamOperasional.slice(0, 2).map((h) => (
                <div key={h.hari}>
                  <b className="block text-[15px] text-navy">{h.jam}</b>
                  {h.hari}
                </div>
              ))}
              <div>
                <b className="block text-[15px] text-navy">{KLINIK.telepon}</b>
                Telepon klinik
              </div>
            </div>
          </div>

          {/* lengkung kaca berisi ilustrasi gigi */}
          <div className="relative mx-auto grid aspect-[0.86] w-[min(440px,86%)] place-items-center rounded-t-full rounded-b-[40px] border border-white/90 bg-[radial-gradient(70%_55%_at_50%_38%,rgba(255,255,255,0.95),transparent_70%),linear-gradient(165deg,rgba(124,196,255,0.55),rgba(30,99,233,0.28)_60%,rgba(34,184,207,0.35))] shadow-[inset_0_0_0_10px_rgba(255,255,255,0.28),0_40px_80px_-30px_rgba(20,72,184,0.45)]">
            <ToothArt id="hero" className="animate-melayang w-[64%] drop-shadow-[0_24px_30px_rgba(20,72,184,0.35)]" />
            <FloatChip className="animate-fade-up top-[14%] -left-[8%] [animation-delay:150ms]" icon={<FaUserMd />} value={statistik.total_dokter} label="Dokter gigi" />
            <FloatChip className="animate-fade-up top-[46%] -right-[8%] [animation-delay:250ms]" icon={<FiLayers />} value="5 poli" label="Umum hingga bedah" />
            <FloatChip className="animate-fade-up bottom-[7%] -left-[4%] hidden sm:flex [animation-delay:350ms]" icon={<FiClock />} value="Senin–Sabtu" label="Buka mulai 08.00" />
          </div>
        </div>

        {/* cari jadwal selebar penuh */}
        <Form
          action="/jadwal-dokter"
          className="glass-pekat relative z-10 mt-14 grid grid-cols-1 items-end gap-3.5 rounded-[32px] p-5 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]"
        >
          <label className="grid gap-1.5">
            <span className="text-[13px] font-semibold text-teks-sedang">Spesialisasi</span>
            <select name="spesialisasi" defaultValue="" className="input">
              <option value="">Semua spesialisasi</option>
              {SPESIALISASI.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-semibold text-teks-sedang">Hari praktik</span>
            <select name="hari" defaultValue="" className="input">
              <option value="">Semua hari</option>
              {HARI.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-semibold text-teks-sedang">Nama dokter</span>
            <input name="q" className="input" placeholder="Contoh: Anisa" />
          </label>
          <Button type="submit" variant="biru" className="w-full lg:w-auto">
            <FiSearch /> Cari jadwal
          </Button>
        </Form>
      </section>

      {/* layanan */}
      <section id="layanan" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 pt-24">
        <SectionHead
          title="Layanan perawatan gigi"
          sub="Lima poli rawat jalan dalam satu klinik. Harga adalah estimasi awal; biaya akhir mengikuti tindakan yang dilakukan dokter."
        >
          <Button href="/#dokter" variant="kaca">Lihat semua dokter</Button>
        </SectionHead>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {POLI.map((p, i) => (
            <KartuPoli key={p.nama} poli={p} index={i} layanan={layanan.filter((l) => l.kategori_poli === p.nama)} />
          ))}
        </div>
      </section>

      {/* tentang */}
      <section id="tentang" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="glass relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[32px] p-7">
            <div className="glass-pekat relative z-10 max-w-[240px] rounded-[18px] p-4">
              <Badge titik={false}>Sejak {KLINIK.berdiri}</Badge>
              <b className="mt-2 block text-[22px] leading-tight">Satu lokasi, lima poli</b>
              <p className="text-[13px] text-teks-pudar">Rawat jalan tanpa rujukan antarcabang.</p>
            </div>
            <ClinicArt className="absolute -right-8 -bottom-10 w-[78%]" />
          </div>
          <div>
            <h2 className="text-[30px] font-extrabold tracking-[-0.035em] md:text-[44px]">Satu klinik, satu alur data</h2>
            <p className="mt-2.5 max-w-[520px] text-teks-sedang">Dari booking sampai obat diambil, data Anda tercatat di satu sistem sehingga tidak ada yang terlewat.</p>
            <ul className="my-7 grid gap-3.5 text-teks-sedang">
              {[
                'Riwayat alergi obat tampil di layar dokter sebelum tindakan dan peresepan.',
                'Resep dari dokter bisa langsung ditebus ke keranjang apotek klinik.',
                'Booking dapat Anda batalkan sendiri hingga 24 jam sebelum jadwal.',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <FiCheck className="mt-1 shrink-0 text-biru" />
                  {t}
                </li>
              ))}
            </ul>
            <Button href={bookingHref}>Booking jadwal</Button>
          </div>
        </div>

        <div className="glass mt-14 grid grid-cols-2 gap-y-6 rounded-[32px] px-3 py-7 md:grid-cols-4">
          {[
            [statistik.total_dokter, 'Dokter gigi'],
            [statistik.total_layanan, 'Jenis layanan'],
            [statistik.total_pasien, 'Pasien terdaftar'],
            [statistik.total_selesai, 'Kunjungan selesai'],
          ].map(([v, l], i) => (
            <div key={l} className={cn('border-navy/8 px-3 text-center', i % 2 === 1 && 'border-l', i === 2 && 'md:border-l')}>
              <b className="block text-[30px] font-extrabold tracking-[-0.04em] md:text-[40px]">{v}</b>
              <span className="text-[13px] text-teks-pudar">{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* dokter */}
      <section id="dokter" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 pt-24">
        <SectionHead title="Dokter & jadwal praktik" sub="Sisa kuota dihitung untuk tanggal praktik terdekat setiap sesi.">
          <Button href="/jadwal-dokter" variant="kaca">Cari & filter jadwal</Button>
        </SectionHead>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dokter.map((d, i) => (
            <DoctorCard key={d.id} dokter={d} index={i} />
          ))}
        </div>
      </section>

      {/* kontak */}
      <section id="kontak" className="mx-auto grid max-w-[1200px] scroll-mt-28 gap-4 px-5 pt-24 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-between gap-7 rounded-[32px] bg-[radial-gradient(60%_80%_at_100%_0%,rgba(124,196,255,0.6),transparent_60%),linear-gradient(140deg,var(--biru-tua),var(--biru-hover)_70%,var(--biru-utama))] p-8 text-white md:p-10">
          <div>
            <h2 className="max-w-[460px] text-[28px] font-extrabold tracking-[-0.035em] md:text-[40px]">Sudah waktunya kontrol gigi?</h2>
            <p className="mt-3 max-w-[440px] text-white/80">
              Buat akun pasien dengan email pribadi Anda, lengkapi riwayat alergi, lalu pilih sesi dokter yang masih memiliki kuota.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href={tautanDaftar} variant="kaca">
              {labelDaftar}
            </Button>
            <Button href="/obat" variant="hantu" className="text-white hover:bg-white/15 hover:text-white">
              Lihat apotek klinik
            </Button>
          </div>
        </div>
        <div className="glass rounded-[32px] p-7">
          <h3 className="mb-3 text-lg font-bold">Jam operasional</h3>
          {KLINIK.jamOperasional.map((h) => (
            <div key={h.hari} className="flex justify-between gap-3 border-b border-dashed border-navy/12 py-3 text-sm last-of-type:border-0">
              <span>{h.hari}</span>
              <b>{h.jam}</b>
            </div>
          ))}
          <div className="mt-4 grid gap-2.5 text-sm text-teks-sedang">
            <span className="flex items-center gap-2.5"><FiMapPin className="shrink-0" /> {KLINIK.alamat}</span>
            <span className="flex items-center gap-2.5"><FiPhone className="shrink-0" /> {KLINIK.telepon} / WA {KLINIK.whatsapp}</span>
            <span className="flex items-center gap-2.5"><FiMail className="shrink-0" /> {KLINIK.email}</span>
          </div>
        </div>
      </section>
    </>
  );
}