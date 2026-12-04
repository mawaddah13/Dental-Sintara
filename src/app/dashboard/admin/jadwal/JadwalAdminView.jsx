'use client';

// tampilan manajemen jadwal praktik
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { hapusJadwalAction, simpanJadwalAction } from '@/app/action/admin';
import { TombolHapus, TombolUbah } from '@/components/Actions';
import Modal from '@/components/Modal';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, Field, PageHeader, StatusAktif, cn } from '@/components/ui';
import { HARI, KUOTA_SESI, labelSesi, sesiUntukHari } from '@/lib/konstanta';
import { useForm } from '@/lib/browser/aksi';
import { URUTAN } from '@/data/navigasi';
import { jam } from '@/lib/format';

const OPSI_HARI = HARI.map((h) => ({ value: h, label: h }));

const ATURAN_JADWAL = {
  fk_dokter_id: { label: 'Dokter', wajib: true },
  hari_praktik: { label: 'Hari praktik', wajib: true },
  sesi: { label: 'Sesi praktik', wajib: true },
  status_jadwal: { label: 'Status jadwal', wajib: true },
};

function alasanTidakBisaHapus(j) {
  if (j.aktif > 0) return `Masih ada ${j.aktif} kunjungan yang belum selesai atau dibatalkan. Selesaikan/batalkan dulu, atau ubah status menjadi nonaktif.`;
  return null;
}

/** dua rentang jam beririsan bila mulai opsi < selesai jadwal lama dan selesai opsi > mulai jadwal lama */
function beririsan(sesi, jadwalAda) {
  const [mulaiOpsi, selesaiOpsi] = sesi.split('-');
  return mulaiOpsi < jadwalAda.jam_selesai && selesaiOpsi > jadwalAda.jam_mulai;
}

/** jadwal aktif milik dokter pada hari tertentu, tanpa jadwal yang sedang diubah */
function jadwalTerpakai(jadwalAktif, dokterId, hari, idDiubah) {
  return jadwalAktif.filter((j) => String(j.fk_dokter_id) === dokterId && j.hari_praktik === hari && j.id !== idDiubah);
}

function sesiTerisi(sesi, terpakai) {
  return terpakai.some((j) => beririsan(sesi, j));
}

/** form tambah/ubah jadwal. pilihan sesi mengikuti hari, sesi yang bentrok tidak bisa dipilih */
function FormJadwal({ data, filterDokter, opsiDokter, jadwalAktif, onClose }) {
  let dokterAwal = '';
  let hariAwal = '';
  let sesiAwal = '';
  let statusAwal = 'aktif';
  let idDiubah = null;
  if (filterDokter) dokterAwal = filterDokter;
  if (data) {
    dokterAwal = String(data.fk_dokter_id);
    hariAwal = data.hari_praktik;
    sesiAwal = `${String(data.jam_mulai).slice(0, 5)}-${String(data.jam_selesai).slice(0, 5)}`;
    statusAwal = data.status_jadwal;
    idDiubah = data.id;
  }
  const [dokterId, setDokterId] = useState(dokterAwal);
  const [hari, setHari] = useState(hariAwal);
  const [sesi, setSesi] = useState(sesiAwal);
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN_JADWAL,
    kirim: (isian, formData) => simpanJadwalAction(formData),
    setelahBerhasil: onClose,
  });

  const terpakai = jadwalTerpakai(jadwalAktif, dokterId, hari, idDiubah);
  const pilihanSesi = sesiUntukHari(hari);
  const semuaTerisi = pilihanSesi.length > 0 && pilihanSesi.every((s) => sesiTerisi(s, terpakai));

  // saat dokter/hari diganti, sesi yang sudah dipilih dikosongkan bila tidak berlaku atau bentrok
  const sesuaikanSesi = (dokterBaru, hariBaru) => {
    if (!sesi) return;
    const tidakAdaDiHari = !sesiUntukHari(hariBaru).includes(sesi);
    const bentrok = sesiTerisi(sesi, jadwalTerpakai(jadwalAktif, dokterBaru, hariBaru, idDiubah));
    if (tidakAdaDiHari || bentrok) setSesi('');
  };

  let teksSimpan = 'Simpan';
  if (sedangProses) teksSimpan = 'Menyimpan…';
  let petunjukSesi = 'Pilih dokter dan hari praktik terlebih dahulu.';
  if (dokterId && hari === 'Sabtu') petunjukSesi = 'Sabtu buka 09.00 - 17.00, dibagi 4 sesi @ 2 jam.';
  if (dokterId && hari && hari !== 'Sabtu') petunjukSesi = 'Senin - Jumat buka 08.00 - 19.00, sesi terakhir 1 jam.';

  return (
    <form onSubmit={kirimForm} onChange={saatDiubah} noValidate>
      {data && <input type="hidden" name="id" value={data.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Dokter" error={errors.fk_dokter_id} className="sm:col-span-2">
          <select
            name="fk_dokter_id"
            className="input"
            value={dokterId}
            onChange={(e) => {
              setDokterId(e.target.value);
              sesuaikanSesi(e.target.value, hari);
            }}
          >
            <option value="" disabled>
              Pilih dokter
            </option>
            {opsiDokter.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Hari praktik" error={errors.hari_praktik}>
          <select
            name="hari_praktik"
            className="input"
            value={hari}
            onChange={(e) => {
              setHari(e.target.value);
              sesuaikanSesi(dokterId, e.target.value);
            }}
          >
            <option value="" disabled>
              Pilih hari
            </option>
            {OPSI_HARI.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status jadwal" error={errors.status_jadwal}>
          <select name="status_jadwal" className="input" defaultValue={statusAwal}>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </Field>

        <div className="grid gap-2 sm:col-span-2">
          <span className="text-[13px] font-semibold text-teks-sedang">Sesi praktik</span>
          {(!dokterId || !hari) && <p className="text-[13px] text-teks-pudar">{petunjukSesi}</p>}
          {dokterId && hari && (
            <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {pilihanSesi.map((s) => {
                  const terisi = sesiTerisi(s, terpakai);
                  const dipilih = sesi === s;
                  return (
                    <label
                      key={s}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-colors',
                        dipilih && 'border-biru bg-biru/8 text-biru',
                        !dipilih && !terisi && 'cursor-pointer border-navy/10 bg-white/70 text-teks hover:border-biru/50',
                        terisi && 'cursor-not-allowed border-navy/5 bg-navy/5 text-teks-pudar',
                        errors.sesi && !dipilih && !terisi && 'border-merah/50',
                      )}
                    >
                      <input type="radio" name="sesi" value={s} className="sr-only" checked={dipilih} disabled={terisi} onChange={() => setSesi(s)} />
                      {labelSesi(s)}
                      {terisi && <small className="text-[11px] font-medium">(Sudah ada jadwal)</small>}
                    </label>
                  );
                })}
              </div>
              <small className="text-xs text-teks-pudar">{petunjukSesi}</small>
              {semuaTerisi && <small className="text-xs font-medium text-kuning">Semua sesi dokter ini pada hari {hari} sudah dimasukkan jadwalnya. Pilih hari lain.</small>}
            </>
          )}
          {errors.sesi && <small className="text-xs font-medium text-merah">Pilih salah satu sesi yang belum ada jadwalnya.</small>}
        </div>

        <Field label="Kuota per sesi" hint="Standar maksimal 2 pasien per sesi (estimasi 60 menit per pasien)" className="sm:col-span-2">
          <input className="input" value={KUOTA_SESI} readOnly disabled />
        </Field>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="hantu" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" disabled={sedangProses}>
          {teksSimpan}
        </Button>
      </div>
    </form>
  );
}

function ModalJadwal({ modal, opsiDokter, jadwalAktif, filterDokter, onClose }) {
  if (!modal) return null;
  let judul = 'Tambah jadwal praktik';
  if (modal.data) judul = 'Ubah jadwal praktik';
  return (
    <Modal open onClose={onClose} title={judul} subtitle="Jam praktik mengikuti sesi tetap klinik, tidak bisa diisi bebas.">
      <FormJadwal data={modal.data} filterDokter={filterDokter} opsiDokter={opsiDokter} jadwalAktif={jadwalAktif} onClose={onClose} />
    </Modal>
  );
}

export default function JadwalAdminView({ filter, jadwal, jadwalAktif, dokter }) {
  const [modal, setModal] = useState(null);
  const opsiDokter = dokter.map((d) => ({ value: String(d.id), label: `${d.nama_dokter} (${d.spesialisasi})` }));

  return (
    <>
      <PageHeader title="Jadwal layanan dokter" subtitle="Satu baris jadwal = satu sesi praktik dengan kuota 2 pasien. Sesi aktif satu dokter tidak boleh bertumpuk pada hari yang sama.">
        <Button onClick={() => setModal({})}>
          <FiPlus /> Tambah jadwal
        </Button>
      </PageHeader>
      <Card>
        <FilterBar
          action="/dashboard/admin/jadwal"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'dokter', label: 'Dokter', type: 'select', all: 'Semua dokter', options: opsiDokter },
            { name: 'hari', label: 'Hari praktik', type: 'select', all: 'Semua hari', options: OPSI_HARI },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.jadwal },
          ]}
        />
        <DataTable
          empty="Belum ada jadwal pada filter ini."
          columns={[
            { key: 'dokter', label: 'Dokter', role: 'title' },
            { key: 'spes', label: 'Spesialisasi', role: 'subtitle' },
            { key: 'hari', label: 'Hari' },
            { key: 'jam', label: 'Sesi' },
            { key: 'kuota', label: 'Kuota' },
            { key: 'dipakai', label: 'Dipakai' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={jadwal.map((j) => ({
            id: j.id,
            avatar: j.nama_dokter,
            cells: {
              dokter: j.nama_dokter,
              spes: `${j.spesialisasi}, ${j.hari_praktik}`,
              hari: j.hari_praktik,
              jam: `${jam(j.jam_mulai)} - ${jam(j.jam_selesai)}`,
              kuota: `${j.kuota_harian} pasien/sesi`,
              dipakai: `${j.dipakai} kunjungan`,
              status: <StatusAktif aktif={j.status_jadwal === 'aktif'} />,
              aksi: (
                <>
                  <TombolUbah onClick={() => setModal({ data: j })} />
                  <TombolHapus konfirmasi="Hapus jadwal ini?" alasanTidakBisa={alasanTidakBisaHapus(j)} onHapus={() => hapusJadwalAction(j.id)} />
                </>
              ),
            },
          }))}
        />
      </Card>
      <ModalJadwal modal={modal} opsiDokter={opsiDokter} jadwalAktif={jadwalAktif} filterDokter={filter.dokter} onClose={() => setModal(null)} />
    </>
  );
}