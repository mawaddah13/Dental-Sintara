// tampilan direktori dokter & jadwal praktik
import { FiUserX } from 'react-icons/fi';
import DoctorCard from '@/components/DoctorCard';
import FilterBar from '@/components/FilterBar';
import { Card, Empty } from '@/components/ui';
import { HARI, SPESIALISASI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';

const opsi = (list) => list.map((v) => ({ value: v, label: v }));

export default function JadwalDokterView({ filter, dokter }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5">
      <header className="pt-12 pb-7">
        <h1 className="text-[34px] font-extrabold tracking-[-0.04em] md:text-[56px]">Dokter & jadwal praktik</h1>
        <p className="mt-2.5 max-w-[600px] text-teks-sedang">
          Cari dokter gigi berdasarkan spesialisasi atau hari praktik. Sisa kuota ditampilkan untuk tanggal praktik terdekat.
        </p>
      </header>

      <Card className="mb-6 p-4 md:p-4">
        <FilterBar
          action="/jadwal-dokter"
          values={filter}
          fields={[
            { name: 'q', label: 'Nama dokter', type: 'search', placeholder: 'Ketik nama dokter' },
            { name: 'spesialisasi', label: 'Spesialisasi', type: 'select', all: 'Semua spesialisasi', options: opsi(SPESIALISASI) },
            { name: 'hari', label: 'Hari praktik', type: 'select', all: 'Semua hari', options: opsi(HARI) },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.dokter },
          ]}
        />
      </Card>

      {dokter.length === 0 && (
        <Card>
          <Empty icon={<FiUserX size={36} />}>Tidak ada dokter yang cocok dengan filter ini. Tekan Reset untuk melihat semua dokter.</Empty>
        </Card>
      )}
      {dokter.length > 0 && <p className="mb-3.5 text-[13px] text-teks-pudar">{dokter.length} dokter ditemukan</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dokter.map((d, i) => (
          <DoctorCard key={d.id} dokter={d} index={i} />
        ))}
      </div>
    </div>
  );
}
