'use client';

// daftar pesanan obat (responsif). fungsi aksi menerima satu transaksi dan mengembalikan tombol
import { FiPackage } from 'react-icons/fi';
import DataTable from './DataTable';
import { Avatar, Badge, StatusTransaksi, cn } from './ui';
import { TRANSAKSI_AKTIF } from '@/lib/konstanta';
import { rupiah, waktu } from '@/lib/format';

function judulBaris(t, tampilPasien) {
  if (tampilPasien) return { judul: t.nama_pasien, sub: `${t.kode_transaksi}, ${t.no_rekam_medis}`, avatar: t.nama_pasien };
  if (t.kode_kunjungan) return { judul: t.kode_transaksi, sub: `Tebus resep ${t.kode_kunjungan}` };
  return { judul: t.kode_transaksi, sub: 'Pembelian apotek' };
}

// label di dalam kotak obat dibuat lebih kecil supaya muat sebaris
const BADGE_KECIL = 'px-2! text-[11px]!';

/** obat keras yang dibeli tanpa resep, hanya obat ini yang diputuskan resepsionis */
function perluSetuju(i) {
  return i.sumber === 'mandiri' && i.butuh_resep;
}

/** label asal obat: resep dokter / pilihan sendiri */
function LabelSumber({ i }) {
  if (i.sumber === 'resep') {
    return (
      <Badge warna="ungu" titik={false} className={BADGE_KECIL}>
        Resep dokter
      </Badge>
    );
  }
  return (
    <Badge warna="abu" titik={false} className={BADGE_KECIL}>
      Pilihan sendiri
    </Badge>
  );
}

/** status keputusan resepsionis, hanya untuk obat keras pilihan sendiri */
function LabelKeputusan({ i }) {
  if (i.status_persetujuan === 'menunggu') {
    return (
      <Badge warna="kuning" titik={false} className={BADGE_KECIL}>
        Menunggu persetujuan
      </Badge>
    );
  }
  if (i.status_persetujuan === 'ditolak') {
    return (
      <Badge warna="merah" titik={false} className={BADGE_KECIL}>
        Ditolak
      </Badge>
    );
  }
  return (
    <Badge warna="hijau" titik={false} className={BADGE_KECIL}>
      Disetujui
    </Badge>
  );
}

function TeksStok({ i }) {
  return <span className={cn('text-xs whitespace-nowrap', i.jumlah > i.stok && 'font-semibold text-merah', i.jumlah <= i.stok && 'text-teks-pudar')}>(stok {i.stok})</span>;
}

/**
 * satu obat dalam kotak putih. kiri: nama obat (1 baris) lalu deretan label & stok. kanan: tombol setujui / tolak.
 * di hp tombol turun ke bawah supaya nama obat tetap utuh
 */
function BarisItem({ t, i, cekStok, aksiItem }) {
  const ditolak = i.status_persetujuan === 'ditolak';
  let tombol = null;
  if (perluSetuju(i) && aksiItem) tombol = aksiItem(t, i);
  return (
    <li className="rounded-xl border border-navy/8 bg-white/70 px-2.5 py-2 text-[13px]">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
        <div className="min-w-0 flex-1">
          <div className={cn('font-semibold md:whitespace-nowrap', ditolak && 'text-teks-pudar line-through')}>
            {i.jumlah}× {i.nama_obat}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <LabelSumber i={i} />
            {perluSetuju(i) && <LabelKeputusan i={i} />}
            {cekStok && !ditolak && <TeksStok i={i} />}
          </div>
        </div>
        {tombol && <div className="flex shrink-0 items-center gap-1.5">{tombol}</div>}
      </div>
      {ditolak && i.alasan_tolak && <p className="mt-1.5 text-xs text-merah">Alasan ditolak: {i.alasan_tolak}</p>}
    </li>
  );
}

function DaftarItem({ t, tampilStok, aksiItem }) {
  const cekStok = tampilStok && TRANSAKSI_AKTIF.includes(t.status_transaksi);
  return (
    <div className="grid min-w-0 gap-1.5">
      <ul className="grid min-w-0 gap-1.5">
        {t.items.map((i) => (
          <BarisItem key={i.detail_id} t={t} i={i} cekStok={cekStok} aksiItem={aksiItem} />
        ))}
      </ul>
      {t.status_transaksi === 'batal' && t.alasan_batal && <p className="rounded-xl bg-merah/8 px-3 py-2 text-xs text-merah">Pesanan dibatalkan: {t.alasan_batal}</p>}
    </div>
  );
}

/** kolom desktop: avatar, nama / kode, lalu waktu transaksi di bawahnya */
function SelPasien({ t, j }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      {j.avatar && <Avatar nama={j.avatar} ukuran="kecil" />}
      <div className="min-w-0">
        <div className="font-semibold break-words">{j.judul}</div>
        <div className="text-xs break-words text-teks-pudar">{j.sub}</div>
        <div className="mt-1.5 text-xs font-medium whitespace-nowrap text-teks-sedang">{waktu(t.tanggal_transaksi)}</div>
        {t.diproses_oleh_nama && <div className="text-xs text-teks-pudar">oleh {t.diproses_oleh_nama}</div>}
      </div>
    </div>
  );
}

export default function TransaksiTable({ transaksi, aksi, aksiItem, tampilPasien = false, tampilStok = false, empty }) {
  let labelJudul = 'Pesanan';
  if (tampilPasien) labelJudul = 'Pasien';
  return (
    <DataTable
      tetap
      empty={empty}
      emptyIcon={<FiPackage size={34} />}
      columns={[
        // desktop: 4 kolom (pasien & waktu, item obat, total & status, aksi). hp: kartu memakai kolom berlabel tampil 'hp'
        { key: 'pasien', label: `${labelJudul} & waktu`, tampil: 'desktop', lebar: 'w-[24%]' },
        { key: 'judul', label: labelJudul, role: 'title', tampil: 'hp' },
        { key: 'sub', label: 'Kode', role: 'subtitle' },
        { key: 'tanggal', label: 'Tanggal', tampil: 'hp' },
        { key: 'items', label: 'Item obat', lebar: 'w-[40%]', penuh: true },
        { key: 'ringkas', label: 'Total & status', tampil: 'desktop', lebar: 'w-[18%]' },
        { key: 'total', label: 'Total harga', role: 'value', tampil: 'hp' },
        { key: 'status', label: 'Status', role: 'badge', tampil: 'hp' },
        { key: 'aksi', label: 'Aksi', role: 'actions', lebar: 'w-[18%]', tengah: true },
      ]}
      rows={transaksi.map((t) => {
        const j = judulBaris(t, tampilPasien);
        return {
          id: t.id,
          avatar: j.avatar,
          cells: {
            pasien: <SelPasien t={t} j={j} />,
            judul: j.judul,
            sub: j.sub,
            tanggal: (
              <>
                {waktu(t.tanggal_transaksi)}
                {t.diproses_oleh_nama && <div className="text-xs text-teks-pudar">oleh {t.diproses_oleh_nama}</div>}
              </>
            ),
            items: <DaftarItem t={t} tampilStok={tampilStok} aksiItem={aksiItem} />,
            ringkas: (
              <div className="grid justify-items-start gap-1.5 [&>span]:whitespace-normal">
                <b className="text-[15px] whitespace-nowrap">{rupiah(t.total_harga)}</b>
                <StatusTransaksi status={t.status_transaksi} />
              </div>
            ),
            total: rupiah(t.total_harga),
            status: <StatusTransaksi status={t.status_transaksi} />,
            aksi: aksi(t),
          },
        };
      })}
    />
  );
}