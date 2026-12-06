// tampilan jadwal & kuota dokter (baca saja). tidak ada tombol tambah/ubah/hapus: pengelolaan jadwal tetap di admin
import { FiCalendar, FiClock, FiSlash, FiUsers } from 'react-icons/fi';
import FilterBar from '@/components/FilterBar';
import FotoDokter from '@/components/FotoDokter';
import { Badge, Button, Card, Empty, Kpi, KpiRow, PageHeader } from '@/components/ui';
import { hariDari, tambahHari, tanggalHari } from '@/lib/format';

/** sesi berurutan dikelompokkan per dokter, urutan dari server tetap dipertahankan */
function kelompokkanPerDokter(jadwal) {
  const hasil = [];
  for (const j of jadwal) {
    let grup = hasil.find((g) => g.id === j.fk_dokter_id);
    if (!grup) {
      grup = { id: j.fk_dokter_id, nama: j.nama_dokter, poli: j.spesialisasi, foto: j.foto, sesi: [] };
      hasil.push(grup);
    }
    grup.sesi.push(j);
  }
  return hasil;
}

function StatusSesi({ libur }) {
  if (libur) return <Badge warna="kuning">Libur</Badge>;
  return <Badge warna="hijau">Aktif</Badge>;
}

/** tersedia (kuota utuh), sisa sebagian, atau penuh */
function BadgeKuota({ j }) {
  if (j.libur) return null;
  if (j.sisa_kuota <= 0) {
    return (
      <Badge warna="merah" titik={false}>
        Kuota Penuh
      </Badge>
    );
  }
  if (j.sisa_kuota >= j.kuota_harian) {
    return (
      <Badge warna="biru" titik={false}>
        Tersedia {j.sisa_kuota} slot
      </Badge>
    );
  }
  return (
    <Badge warna="toska" titik={false}>
      Sisa {j.sisa_kuota} slot
    </Badge>
  );
}

function KeteranganSesi({ j }) {
  if (j.libur) return <div className="text-xs text-teks-pudar">Tidak menerima pasien pada tanggal ini</div>;
  if (j.sudah_lewat) return <div className="text-xs text-teks-pudar">Sesi sudah berakhir</div>;
  return null;
}

function KartuDokter({ grup }) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <FotoDokter src={grup.foto} nama={grup.nama} className="size-12 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <div className="truncate font-bold text-navy">{grup.nama}</div>
          <div className="text-[13px] text-teks-pudar">{grup.poli}</div>
        </div>
      </div>
      <ul className="divide-y divide-navy/8 border-t border-navy/8">
        {grup.sesi.map((j) => (
          <li key={j.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-2.5">
            <div>
              <div className="text-sm font-semibold tabular-nums">
                {j.jam_mulai} – {j.jam_selesai}
              </div>
              <KeteranganSesi j={j} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <StatusSesi libur={j.libur} />
              <BadgeKuota j={j} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function hitungRingkasan(jadwal) {
  const buka = jadwal.filter((j) => !j.libur);
  let slot = 0;
  for (const j of buka) {
    if (!j.sudah_lewat && j.sisa_kuota > 0) slot += j.sisa_kuota;
  }
  return {
    dokter: new Set(jadwal.map((j) => j.fk_dokter_id)).size,
    slot,
    penuh: buka.filter((j) => j.sisa_kuota <= 0).length,
    libur: jadwal.length - buka.length,
  };
}

export default function JadwalKuotaView({ filter, hariIni, jadwal, opsiPoli, opsiDokter }) {
  const grup = kelompokkanPerDokter(jadwal);
  const r = hitungRingkasan(jadwal);
  const besok = tambahHari(hariIni, 1);
  const minggu = hariDari(filter.tanggal) === 'Minggu';

  let kosong = 'Tidak ada jadwal praktik pada tanggal dan filter ini.';
  if (minggu) kosong = 'Klinik tutup setiap hari Minggu. Pilih tanggal Senin sampai Sabtu.';

  return (
    <>
      <PageHeader title="Jadwal & kuota dokter" subtitle={`${tanggalHari(filter.tanggal)}. Hanya untuk dilihat, perubahan jadwal dilakukan admin.`}>
        <Button variant="kaca" href="/dashboard/resepsionis/jadwal">
          Hari ini
        </Button>
        <Button variant="kaca" href={`/dashboard/resepsionis/jadwal?tanggal=${besok}`}>
          Besok
        </Button>
      </PageHeader>

      <KpiRow>
        <Kpi gelap icon={<FiUsers size={20} />} value={r.dokter} label="Dokter praktik" />
        <Kpi icon={<FiClock size={20} />} value={r.slot} label="Slot masih tersedia" />
        <Kpi icon={<FiSlash size={20} />} value={r.penuh} label="Sesi kuota penuh" />
        <Kpi icon={<FiCalendar size={20} />} value={r.libur} label="Sesi libur" />
      </KpiRow>

      <Card className="mb-5">
        <FilterBar
          action="/dashboard/resepsionis/jadwal"
          values={filter}
          fields={[
            { name: 'tanggal', label: 'Tanggal', type: 'date' },
            { name: 'poli', label: 'Poli', type: 'select', all: 'Semua poli', options: opsiPoli },
            { name: 'dokter', label: 'Dokter', type: 'select', all: 'Semua dokter', options: opsiDokter },
          ]}
        />
      </Card>

      {grup.length === 0 && (
        <Card>
          <Empty icon={<FiCalendar size={28} />}>{kosong}</Empty>
        </Card>
      )}
      {grup.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {grup.map((g) => (
            <KartuDokter key={g.id} grup={g} />
          ))}
        </div>
      )}
    </>
  );
}