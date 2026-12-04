'use client';

// daftar kartu dokter dengan tombol "lihat dokter lainnya"
import { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import DoctorCard from './DoctorCard';
import { Button } from './ui';

// awalnya tampil 6 dokter, setiap tombol ditekan bertambah 9
const JUMLAH_AWAL = 6;
const TAMBAHAN = 9;

export default function DaftarDokter({ dokter }) {
  const [jumlah, setJumlah] = useState(JUMLAH_AWAL);
  const tampil = dokter.slice(0, jumlah);
  const masihAda = dokter.length > jumlah;

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        {tampil.map((d, i) => (
          <DoctorCard key={d.id} dokter={d} index={i} />
        ))}
      </div>
      {masihAda && (
        <div className="mt-7 flex justify-center">
          <Button variant="kaca" onClick={() => setJumlah(jumlah + TAMBAHAN)}>
            Lihat dokter lainnya <FiChevronDown />
          </Button>
        </div>
      )}
    </>
  );
}