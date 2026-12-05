'use client';

// daftar pesanan obat (responsif). fungsi aksi menerima satu transaksi dan mengembalikan tombol
import { FiPackage } from 'react-icons/fi';
import DataTable from './DataTable';
import { Badge, StatusTransaksi, cn } from './ui';
import { TRANSAKSI_AKTIF } from '@/lib/konstanta';
import { rupiah, waktu } from '@/lib/format';

function judulBaris(t, tampilPasien) {
  if (tampilPasien) return { judul: t.nama_pasien, sub: `${t.kode_transaksi}, ${t.no_rekam_medis}`, avatar: t.nama_pasien };
  if (t.kode_kunjungan) return { judul: t.kode_transaksi, sub: `Tebus resep ${t.kode_kunjungan}` };
  return { judul: t.kode_transaksi, sub: 'Pembelian apotek' };
}

/** penanda asal obat: resep dokter atau pilihan pasien sendiri (beserta keputusan resepsionis) */
function LabelItem({ i }) {
  return (
    <>
      {i.sumber === 'resep' && (
        <Badge warna="ungu" titik={false}>
          Resep dokter
        </Badge>
      )}
      {i.sumber === 'mandiri' && (
        <Badge warna="abu" titik={false}>
          Pilihan sendiri
        </Badge>
      )}
      {i.status_persetujuan === 'menunggu' && (
        <Badge warna="kuning" titik={false}>
          Menunggu persetujuan
        </Badge>
      )}
      {i.status_persetujuan === 'ditolak' && (
        <Badge warna="merah" titik={false}>
          Ditolak
        </Badge>
      )}
    </>
  );
}

function DaftarItem({ t, tampilStok, aksiItem }) {
  const cekStok = tampilStok && TRANSAKSI_AKTIF.includes(t.status_transaksi);
  return (
    <ul className="grid gap-1.5">
      {t.items.map((i) => {
        const ditolak = i.status_persetujuan === 'ditolak';
        return (
          <li key={i.detail_id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
            <span className={cn(ditolak && 'text-teks-pudar line-through')}>
              {i.jumlah}× {i.nama_obat}
            </span>
            <LabelItem i={i} />
            {cekStok && !ditolak && <span className={cn('text-xs', i.jumlah > i.stok && 'font-semibold text-merah', i.jumlah <= i.stok && 'text-teks-pudar')}>(stok {i.stok})</span>}
            {aksiItem && aksiItem(t, i)}
          </li>
        );
      })}
    </ul>
  );
}

export default function TransaksiTable({ transaksi, aksi, aksiItem, tampilPasien = false, tampilStok = false, empty }) {
  let labelJudul = 'Pesanan';
  if (tampilPasien) labelJudul = 'Pasien';
  return (
    <DataTable
      empty={empty}
      emptyIcon={<FiPackage size={34} />}
      columns={[
        { key: 'judul', label: labelJudul, role: 'title' },
        { key: 'sub', label: 'Kode', role: 'subtitle' },
        { key: 'tanggal', label: 'Tanggal' },
        { key: 'items', label: 'Item obat' },
        { key: 'total', label: 'Total', role: 'value', align: 'right' },
        { key: 'status', label: 'Status', role: 'badge' },
        { key: 'aksi', label: 'Aksi', role: 'actions' },
      ]}
      rows={transaksi.map((t) => {
        const j = judulBaris(t, tampilPasien);
        return {
          id: t.id,
          avatar: j.avatar,
          cells: {
            judul: j.judul,
            sub: j.sub,
            tanggal: (
              <>
                {waktu(t.tanggal_transaksi)}
                {t.diproses_oleh_nama && <div className="text-xs text-teks-pudar">oleh {t.diproses_oleh_nama}</div>}
              </>
            ),
            items: <DaftarItem t={t} tampilStok={tampilStok} aksiItem={aksiItem} />,
            total: rupiah(t.total_harga),
            status: <StatusTransaksi status={t.status_transaksi} />,
            aksi: aksi(t),
          },
        };
      })}
    />
  );
}
