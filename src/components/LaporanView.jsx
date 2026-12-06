// tampilan laporan ringkasan (admin & resepsionis). data & tautan kartu disiapkan oleh page.js
import Form from 'next/form';
import { FiActivity, FiCalendar, FiDollarSign, FiRotateCcw, FiUsers } from 'react-icons/fi';
import { Badge, Button, Card, CardHead, Empty, Kpi, KpiRow, cn } from './ui';
import { hariDari, rupiah, tanggal, tanggalHariSingkat } from '@/lib/format';

function teksBiasa(v) {
  return v;
}

function Batang({ rows, label, value, format = teksBiasa }) {
  if (rows.length === 0) return <Empty>Belum ada data pada periode ini.</Empty>;
  const maks = Math.max(1, ...rows.map((r) => Number(r[value])));
  return (
    <div className="grid gap-3">
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1.2fr)_2fr_auto] items-center gap-3 text-[13px]">
          <span className="truncate">{label(r)}</span>
          <div className="h-2.5 overflow-hidden rounded-full bg-navy/6">
            <div className="h-full rounded-full bg-gradient-to-r from-biru to-toska" style={{ width: `${(Number(r[value]) / maks) * 100}%` }} />
          </div>
          <b className="text-right whitespace-nowrap">{format(r[value])}</b>
        </div>
      ))}
    </div>
  );
}

function GrafikHarian({ harian }) {
  const maks = Math.max(1, ...harian.map((h) => h.total));
  return (
    <div className="flex h-40 items-end gap-1.5" role="img" aria-label="Grafik kunjungan harian">
      {harian.map((h, i) => (
        <div key={h.tanggal} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 text-[10px] text-teks-pudar" title={`${tanggal(h.tanggal)}: ${h.total} kunjungan`}>
          {h.total > 0 && <b className="text-[11px] text-teks-sedang">{h.total}</b>}
          <i
            className="animate-fade-up block min-h-[3px] w-full max-w-[26px] rounded-t-md rounded-b-sm bg-gradient-to-b from-es to-biru"
            style={{ height: `${(h.total / maks) * 100}%`, animationDelay: `${i * 30}ms` }}
          />
          <span>{h.tanggal.slice(8)}</span>
        </div>
      ))}
    </div>
  );
}

/** rekap penjualan obat per hari selama 6 hari operasional (senin - sabtu) */
function RekapObatPekan({ rows }) {
  const maks = Math.max(1, ...rows.map((h) => Number(h.omzet)));
  const total = rows.reduce((n, h) => n + Number(h.omzet), 0);
  const totalTrx = rows.reduce((n, h) => n + h.transaksi, 0);
  const totalQty = rows.reduce((n, h) => n + h.qty, 0);
  return (
    <div className="grid gap-2.5">
      {rows.map((h) => (
        <div key={h.tanggal} className="grid grid-cols-[92px_minmax(0,1fr)_auto] items-center gap-3 text-[13px]">
          <span className="leading-tight">
            <b className="block font-semibold text-navy">{hariDari(h.tanggal)}</b>
            <span className="text-[11px] text-teks-pudar">{tanggal(h.tanggal)}</span>
          </span>
          <div className="h-2.5 overflow-hidden rounded-full bg-navy/6">
            <div className="h-full rounded-full bg-gradient-to-r from-biru to-toska" style={{ width: `${(Number(h.omzet) / maks) * 100}%` }} />
          </div>
          <span className="text-right leading-tight whitespace-nowrap">
            <b className={cn('block', Number(h.omzet) === 0 && 'font-medium text-teks-pudar')}>{rupiah(h.omzet)}</b>
            <span className="text-[11px] text-teks-pudar">
              {h.transaksi} transaksi, {h.qty} item
            </span>
          </span>
        </div>
      ))}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-navy/8 pt-3 text-[13px]">
        <span className="text-teks-sedang">
          Total 6 hari: {totalTrx} transaksi, {totalQty} item
        </span>
        <b className="text-base">{rupiah(total)}</b>
      </div>
    </div>
  );
}

export default function LaporanView({ basePath, periode, data, tautan }) {
  const { ringkasan: r, perDokter, perLayanan, penjualanObat, harian, stokMenipis, rekapObatPekan = [] } = data;
  let rentangPekan = '';
  if (rekapObatPekan.length > 0) {
    rentangPekan = `${tanggalHariSingkat(rekapObatPekan[0].tanggal)} – ${tanggalHariSingkat(rekapObatPekan[rekapObatPekan.length - 1].tanggal)}`;
  }
  // tombol pekan ini disorot bila periode yang tampil memang pekan berjalan
  let varianPekan = 'kaca';
  if (periode.pekanIni && periode.dari === periode.pekanIni.dari && periode.sampai === periode.pekanIni.sampai) varianPekan = 'lembut';
  return (
    <>
      <Card className="mb-5 p-4 md:p-4">
        <Form action={basePath} className="grid grid-cols-2 items-end gap-3 lg:flex">
          <label className="grid gap-1.5 lg:flex-1">
            <span className="text-[13px] font-semibold text-teks-sedang">Periode dari</span>
            <input type="date" name="dari" defaultValue={periode.dari} className="input" />
          </label>
          <label className="grid gap-1.5 lg:flex-1">
            <span className="text-[13px] font-semibold text-teks-sedang">Sampai</span>
            <input type="date" name="sampai" defaultValue={periode.sampai} className="input" />
          </label>
          <div className="col-span-2 grid grid-cols-2 gap-2 lg:flex lg:shrink-0">
            <Button type="submit" className="col-span-2 lg:flex-none">
              Terapkan
            </Button>
            {periode.pekanIni && (
              <Button
                href={`${basePath}?dari=${periode.pekanIni.dari}&sampai=${periode.pekanIni.sampai}`}
                variant={varianPekan}
                className="min-w-0 lg:flex-none"
              >
                <FiCalendar /> Pekan ini
              </Button>
            )}
            <Button href={basePath} variant="kaca" className="min-w-0 lg:flex-none">
              <FiRotateCcw /> Bulan ini
            </Button>
          </div>
        </Form>
      </Card>

      <KpiRow>
        <Kpi gelap href={tautan.pasien} icon={<FiUsers size={20} />} value={r.total_pasien} label="Total pasien terdaftar" />
        <Kpi href={tautan.kunjungan} icon={<FiCalendar size={20} />} value={`${r.kunjungan_hari_ini} / ${r.kunjungan_bulan_ini}`} label="Kunjungan hari ini / bulan ini" />
        <Kpi href={tautan.selesai} icon={<FiActivity size={20} />} value={`${r.selesai_periode} / ${r.kunjungan_periode}`} label={`Selesai dari total periode (${r.batal_periode} batal)`} />
        <Kpi href={tautan.penjualan} icon={<FiDollarSign size={20} />} value={rupiah(r.penjualan_obat_periode)} label="Penjualan obat periode" />
      </KpiRow>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card id="grafik-kunjungan" className="scroll-mt-6">
          <CardHead title="Kunjungan 14 hari terakhir" subtitle="Tidak termasuk kunjungan batal." />
          <GrafikHarian harian={harian} />
        </Card>
        <Card id="per-dokter" className="scroll-mt-6">
          <CardHead title="Kunjungan per dokter" subtitle={`${tanggal(periode.dari)} s.d. ${tanggal(periode.sampai)}`} />
          <Batang rows={perDokter} label={(d) => d.nama_dokter} value="total" />
        </Card>
        <Card id="per-layanan" className="scroll-mt-6">
          <CardHead title="Rekap layanan / tindakan" subtitle="Berdasarkan hasil pemeriksaan dokter." />
          <Batang rows={perLayanan} label={(l) => l.nama_layanan} value="total" />
        </Card>
        <Card id="penjualan-obat" className="scroll-mt-6">
          <CardHead title="Penjualan obat" subtitle="Transaksi berstatus selesai, obat yang ditolak tidak dihitung." />
          <Batang rows={penjualanObat} label={(o) => `${o.nama_obat} (${o.qty})`} value="omzet" format={rupiah} />
        </Card>
      </div>

      <Card id="rekap-obat-pekan" className="mt-5 scroll-mt-6">
        <CardHead
          title="Rekap penjualan obat mingguan"
          subtitle={`6 hari operasional: ${rentangPekan}. Mengikuti pekan dari tanggal akhir periode.`}
        />
        <RekapObatPekan rows={rekapObatPekan} />
      </Card>

      <Card className="mt-5">
        <CardHead title="Stok menipis & habis" subtitle="Obat aktif dengan stok 10 atau kurang." />
        {stokMenipis.length === 0 && <p className="text-[13px] text-teks-pudar">Semua stok aman.</p>}
        <div className="flex flex-wrap gap-2">
          {stokMenipis.map((o) => {
            if (o.stok <= 0) {
              return (
                <Badge key={o.kode_obat} warna="merah">
                  {o.nama_obat}: habis
                </Badge>
              );
            }
            return (
              <Badge key={o.kode_obat} warna="kuning">
                {o.nama_obat}: {o.stok} tersisa
              </Badge>
            );
          })}
        </div>
      </Card>
    </>
  );
}