// tampilan katalog apotek
import { FaPills } from 'react-icons/fa';
import { FiDroplet, FiPackage, FiSearch, FiShield, FiSmile } from 'react-icons/fi';
import { TombolTambahKeranjang } from '@/components/CartButtons';
import FilterBar from '@/components/FilterBar';
import { Badge, Card, Empty, StokBadge } from '@/components/ui';
import { KATEGORI_OBAT } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { rupiah } from '@/lib/format';

const IKON = { Analgesik: FaPills, Antibiotik: FiShield, 'Antiseptik Mulut': FiDroplet, 'Perawatan Gigi': FiSmile };

export default function ObatView({ filter, obat, isPasien }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5">
      <header className="pt-12 pb-7">
        <h1 className="text-[34px] font-extrabold tracking-[-0.04em] md:text-[56px]">Apotek klinik</h1>
        <p className="mt-2.5 max-w-[620px] text-teks-sedang">
          Obat dan produk perawatan gigi di apotek internal Dental Sintara. Pesan di sini, lalu bayar dan ambil di kasir klinik. Obat berlabel
          resep hanya bisa ditebus dari riwayat konsultasi Anda.
        </p>
      </header>

      <Card className="mb-6 p-4 md:p-4">
        <FilterBar
          action="/obat"
          values={filter}
          fields={[
            { name: 'q', label: 'Cari obat', type: 'search', placeholder: 'Nama atau kode obat' },
            { name: 'kategori', label: 'Kategori', type: 'select', all: 'Semua kategori', options: KATEGORI_OBAT.map((k) => ({ value: k, label: k })) },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.obat.filter((o) => o.value !== 'stok_sedikit') },
          ]}
        />
      </Card>

      {obat.length === 0 && (
        <Card>
          <Empty icon={<FiSearch size={34} />}>Obat tidak ditemukan. Tekan Reset untuk melihat seluruh katalog.</Empty>
        </Card>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {obat.map((o, i) => {
            let Icon = IKON[o.kategori_obat];
            if (!Icon) Icon = FiPackage;
            return (
              <article key={o.id} className="glass hover-lift animate-stagger flex flex-col gap-2.5 rounded-3xl p-[18px]" style={{ '--i': Math.min(i, 10) }}>
                <div className="grid h-24 place-items-center rounded-2xl bg-gradient-to-br from-es/35 to-white/60 text-biru">
                  <Icon size={34} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-teks-pudar">{o.kategori_obat}</span>
                  {o.butuh_resep && <Badge warna="ungu" titik={false}>Perlu resep</Badge>}
                </div>
                <h3 className="text-[15px] font-bold">{o.nama_obat}</h3>
                <div className="text-xs text-teks-pudar">{o.satuan}</div>
                <div><StokBadge stok={o.stok} /></div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="text-base font-extrabold">{rupiah(o.harga)}</span>
                  <TombolTambahKeranjang obat={o} isPasien={isPasien} />
                </div>
              </article>
            );
          })}
      </div>
    </div>
  );
}
