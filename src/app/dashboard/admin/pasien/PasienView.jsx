'use client';

// tampilan verifikasi identitas pasien: cek ktp/kk, perbaiki nik/nama, lalu tandai terverifikasi
import { useState } from 'react';
import { FiCheckCircle, FiEdit2, FiShield } from 'react-icons/fi';
import { ubahIdentitasPasienAction, verifikasiPasienAction } from '@/app/action/admin';
import { FormModal, TombolAksi } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, PageHeader, StatusVerifikasi } from '@/components/ui';
import { STATUS_VERIFIKASI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { tanggal } from '@/lib/format';

const OPSI_STATUS = Object.entries(STATUS_VERIFIKASI).map(([value, s]) => ({ value, label: s.label }));

const FIELD_IDENTITAS = [
  { name: 'nama_pasien', label: 'Nama pasien (sesuai KTP/KK)', span: true, cek: { wajib: true, min: 3, maks: 120 } },
  { name: 'nik', label: 'NIK', span: true, hint: '16 digit angka, tidak boleh sama dengan pasien lain.', cek: { wajib: true, jenis: 'nik' } },
];

// pasien terverifikasi: perubahan wajib dikonfirmasi ulang dengan ktp/kk
const FIELD_IDENTITAS_TERKUNCI = [
  ...FIELD_IDENTITAS,
  { name: 'konfirmasi', label: 'Saya sudah mencocokkan ulang perubahan ini dengan KTP/KK pasien', type: 'checkbox', span: true },
];

function ModalIdentitas({ pasien, onClose }) {
  if (!pasien) return null;
  const terverifikasi = pasien.status_verifikasi === 'TERVERIFIKASI';
  let fields = FIELD_IDENTITAS;
  let subtitle = 'Perbaiki salah ketik saat pasien mendaftar online. Cocokkan dengan KTP/KK pasien.';
  if (terverifikasi) {
    fields = FIELD_IDENTITAS_TERKUNCI;
    subtitle = 'Pasien ini sudah terverifikasi. Ubah hanya bila ada perbaikan data resmi, lalu centang konfirmasi.';
  }
  return (
    <FormModal
      open
      onClose={onClose}
      title={`Edit identitas ${pasien.nama_pasien}`}
      subtitle={subtitle}
      action={ubahIdentitasPasienAction}
      fields={fields}
      initial={{ nama_pasien: pasien.nama_pasien, nik: pasien.nik }}
      hidden={{ id: pasien.id }}
    />
  );
}

function AksiPasien({ p, onEdit }) {
  if (p.status_verifikasi === 'TERVERIFIKASI') {
    return (
      <Button size="xs" variant="kaca" onClick={onEdit}>
        <FiEdit2 /> Ubah data
      </Button>
    );
  }
  return (
    <>
      <Button size="xs" variant="kaca" onClick={onEdit}>
        <FiEdit2 /> Edit NIK / Data
      </Button>
      <TombolAksi
        size="xs"
        variant="sukses"
        konfirmasi={`Pastikan nama & NIK ${p.nama_pasien} sudah cocok dengan KTP/KK fisik. Tandai terverifikasi?`}
        onRun={() => verifikasiPasienAction(p.id)}
      >
        <FiShield /> Verifikasi KTP
      </TombolAksi>
    </>
  );
}

export default function PasienView({ filter, pasien, jumlahBelum }) {
  const [diedit, setDiedit] = useState(null);
  return (
    <>
      <PageHeader
        title="Verifikasi pasien"
        subtitle={`Cocokkan NIK & nama dengan KTP (17 tahun ke atas) atau KK/KIA (anak). ${jumlahBelum} pasien pada daftar ini belum diverifikasi.`}
      />
      <Card>
        <FilterBar
          action="/dashboard/admin/pasien"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama, NIK, atau No. RM' },
            { name: 'status', label: 'Status verifikasi', type: 'select', all: 'Semua status', options: OPSI_STATUS },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.pasien },
          ]}
        />
        <DataTable
          empty="Tidak ada pasien pada filter ini."
          columns={[
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'nik', label: 'NIK', nowrap: true },
            { key: 'akun', label: 'Akun' },
            { key: 'kunjungan', label: 'Kunjungan', nowrap: true },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={pasien.map((p) => {
            let akun = <span className="text-teks-pudar">Tanpa akun</span>;
            if (p.email) akun = p.email;
            let keterangan = null;
            if (p.diverifikasi_pada) {
              keterangan = (
                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-teks-pudar">
                  <FiCheckCircle /> {tanggal(p.diverifikasi_pada)}, {p.diverifikasi_oleh}
                </div>
              );
            }
            return {
              id: p.id,
              avatar: p.nama_pasien,
              cells: {
                pasien: p.nama_pasien,
                rm: p.no_rekam_medis,
                nik: p.nik,
                akun,
                kunjungan: `${p.jumlah_kunjungan} kunjungan`,
                status: (
                  <>
                    <StatusVerifikasi status={p.status_verifikasi} />
                    {keterangan}
                  </>
                ),
                aksi: <AksiPasien p={p} onEdit={() => setDiedit(p)} />,
              },
            };
          })}
        />
      </Card>
      <ModalIdentitas pasien={diedit} onClose={() => setDiedit(null)} />
    </>
  );
}