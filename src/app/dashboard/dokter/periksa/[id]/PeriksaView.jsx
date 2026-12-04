'use client';

// tampilan pemeriksaan: peringatan alergi, form diagnosa & resep, data & riwayat medis pasien
import { useState } from 'react';
import { FiAlertTriangle, FiArrowLeft, FiCheckCircle, FiPlus, FiTrash2 } from 'react-icons/fi';
import { simpanPemeriksaanAction } from '@/app/action/dokter';
import { AlergiAlert, Button, Card, CardHead, Field, PageHeader, StatusKunjungan, cn } from '@/components/ui';
import { SPESIALISASI } from '@/lib/konstanta';
import { useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';
import { cocokAlergi, jam, strip, tanggal, tanggalHari, umur } from '@/lib/format';

function barisBaru() {
  return { kunci: Math.random().toString(36).slice(2), fk_obat_id: '', jumlah: '1', dosis: '' };
}

/** mengembalikan daftar kunci baris resep yang belum lengkap */
function cekResep(resep) {
  return resep
    .filter((r) => !r.fk_obat_id || !(Number(r.jumlah) >= 1 && Number(r.jumlah) <= 100) || r.dosis.trim().length < 2)
    .map((r) => r.kunci);
}

function BarisResep({ baris, obat, alergi, salah, onUbah, onHapus }) {
  const dipilih = obat.find((o) => String(o.id) === String(baris.fk_obat_id));
  return (
    <div className={cn('animate-dropdown grid gap-1.5 rounded-2xl border bg-white/60 p-3', salah && 'border-merah/50', !salah && 'border-transparent')}>
      <div className="grid grid-cols-[1fr_76px] gap-2 sm:grid-cols-[1.6fr_76px_1.4fr_auto]">
        <select className="input" value={baris.fk_obat_id} onChange={(e) => onUbah('fk_obat_id', e.target.value)} aria-label="Obat" aria-invalid={salah && !baris.fk_obat_id}>
          <option value="">Pilih obat</option>
          {obat.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nama_obat} (stok {o.stok})
            </option>
          ))}
        </select>
        <input type="number" className="input" min={1} max={100} value={baris.jumlah} onChange={(e) => onUbah('jumlah', e.target.value)} aria-label="Jumlah" />
        <input
          className="input"
          value={baris.dosis}
          onChange={(e) => onUbah('dosis', e.target.value)}
          placeholder="Aturan pakai, mis. 3x1 sesudah makan"
          aria-label="Aturan pakai"
          aria-invalid={salah && baris.dosis.trim().length < 2}
        />
        <Button variant="bahaya" size="ikon" onClick={onHapus} aria-label="Hapus baris">
          <FiTrash2 />
        </Button>
      </div>
      {salah && <p className="text-xs font-medium text-merah">Lengkapi obat, jumlah (1–100), dan aturan pakai.</p>}
      {dipilih && cocokAlergi(dipilih.nama_obat, alergi) && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-merah">
          <FiAlertTriangle /> Pasien tercatat alergi terhadap obat ini.
        </p>
      )}
      {dipilih && dipilih.stok < Number(baris.jumlah) && <p className="text-xs text-kuning">Stok apotek saat ini {dipilih.stok}; pasien mungkin belum bisa menebus penuh.</p>}
    </div>
  );
}

function FormPemeriksaan({ kunjungan, layanan, obat }) {
  const [resep, setResep] = useState([]);
  const [barisSalah, setBarisSalah] = useState([]);
  const alergi = kunjungan.riwayat_alergi;
  const urutanPoli = [kunjungan.spesialisasi, ...SPESIALISASI.filter((s) => s !== kunjungan.spesialisasi)];

  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN.pemeriksaan,
    kirim: async (data) => {
      const salah = cekResep(resep);
      setBarisSalah(salah);
      if (salah.length > 0) return { ok: false, message: 'Ada baris resep yang belum lengkap.' };
      const berbahaya = resep.map((r) => obat.find((o) => String(o.id) === String(r.fk_obat_id))).filter((o) => o && cocokAlergi(o.nama_obat, alergi));
      if (berbahaya.length > 0) {
        const lanjut = window.confirm(`Pasien tercatat alergi: ${alergi}.\nTetap simpan resep berisi ${berbahaya.map((o) => o.nama_obat).join(', ')}?`);
        if (!lanjut) return { ok: false, message: 'Penyimpanan dibatalkan.' };
      }
      return simpanPemeriksaanAction({
        ...data,
        fk_kunjungan_id: kunjungan.id,
        resep: resep.map((r) => ({ fk_obat_id: Number(r.fk_obat_id), jumlah: Number(r.jumlah), dosis: r.dosis })),
      });
    },
  });

  const ubahBaris = (kunci, field, nilai) => {
    setResep((daftar) => daftar.map((r) => {
      if (r.kunci !== kunci) return r;
      return { ...r, [field]: nilai };
    }));
    setBarisSalah((daftar) => daftar.filter((k) => k !== kunci));
  };
  let teksSimpan = 'Simpan & selesaikan kunjungan';
  if (sedangProses) teksSimpan = 'Menyimpan…';

  return (
    <Card as="form" onSubmit={kirimForm} onChange={saatDiubah} noValidate>
      <CardHead title="Hasil pemeriksaan" subtitle="Menyimpan form ini menyelesaikan kunjungan pasien." />
      <div className="grid gap-4">
        <Field label="Layanan / tindakan" error={errors.fk_layanan_id}>
          <select name="fk_layanan_id" className="input" defaultValue="">
            <option value="" disabled>
              Pilih layanan yang dikerjakan
            </option>
            {urutanPoli.map((poli) => (
              <optgroup key={poli} label={poli}>
                {layanan
                  .filter((l) => l.kategori_poli === poli)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nama_layanan}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Diagnosa gigi" error={errors.diagnosa}>
          <textarea name="diagnosa" className="input" placeholder="Contoh: Karies media gigi 46" />
        </Field>
        <Field label="Rincian tindakan" error={errors.tindakan_detail}>
          <textarea name="tindakan_detail" className="input" placeholder="Contoh: Penambalan komposit kelas I gigi 46" />
        </Field>
        <Field label="Catatan dokter" error={errors.catatan_dokter}>
          <textarea name="catatan_dokter" className="input min-h-[70px]" placeholder="Opsional: anjuran, jadwal kontrol" />
        </Field>

        <div className="grid gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-teks-sedang">Resep obat</span>
            <Button size="xs" variant="lembut" onClick={() => setResep((daftar) => [...daftar, barisBaru()])}>
              <FiPlus /> Tambah obat
            </Button>
          </div>
          {resep.length === 0 && <p className="text-[13px] text-teks-pudar">Tanpa resep. Tekan Tambah obat bila perlu.</p>}
          {resep.map((r) => (
            <BarisResep
              key={r.kunci}
              baris={r}
              obat={obat}
              alergi={alergi}
              salah={barisSalah.includes(r.kunci)}
              onUbah={(field, nilai) => ubahBaris(r.kunci, field, nilai)}
              onHapus={() => setResep((daftar) => daftar.filter((x) => x.kunci !== r.kunci))}
            />
          ))}
        </div>
        <Button type="submit" className="w-full" disabled={sedangProses}>
          {teksSimpan}
        </Button>
      </div>
    </Card>
  );
}

function teksResep(resep) {
  if (!resep || resep.length === 0) return 'Tanpa resep';
  return resep.map((r) => `${r.nama_obat} (${r.jumlah}), ${r.dosis}`).join('; ');
}

function HasilPemeriksaan({ k, hasil }) {
  if (!hasil) {
    return (
      <Card>
        <p className="text-sm text-teks-sedang">
          Kunjungan berstatus <StatusKunjungan status={k.status_kunjungan} />. Form pemeriksaan terbuka setelah resepsionis memanggil pasien ke ruang periksa.
        </p>
      </Card>
    );
  }
  return (
    <Card>
      <CardHead title="Hasil pemeriksaan">
        <StatusKunjungan status={k.status_kunjungan} />
      </CardHead>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[120px_1fr]">
        <dt className="text-teks-pudar">Layanan</dt>
        <dd className="font-semibold">{hasil.nama_layanan}</dd>
        <dt className="text-teks-pudar">Diagnosa</dt>
        <dd className="font-semibold">{hasil.diagnosa}</dd>
        <dt className="text-teks-pudar">Tindakan</dt>
        <dd className="font-semibold">{hasil.tindakan_detail}</dd>
        <dt className="text-teks-pudar">Catatan</dt>
        <dd className="font-semibold">{strip(hasil.catatan_dokter)}</dd>
        <dt className="text-teks-pudar">Resep</dt>
        <dd className="font-semibold">{teksResep(hasil.resep_json)}</dd>
      </dl>
    </Card>
  );
}

function namaObatResep(resep) {
  if (!resep || resep.length === 0) return '';
  return `, resep: ${resep.map((x) => x.nama_obat).join(', ')}`;
}

export default function PeriksaView({ kunjungan: k, riwayat, hasil, layanan, obat }) {
  let jenisKelamin = 'Perempuan';
  if (k.jenis_kelamin === 'L') jenisKelamin = 'Laki-laki';
  return (
    <>
      <PageHeader title={k.nama_pasien} subtitle={`${k.kode_kunjungan}, antrean ${strip(k.nomor_antrean)}, ${tanggalHari(k.tanggal_kunjungan)}`}>
        <Button href="/dashboard/dokter" variant="kaca">
          <FiArrowLeft /> Antrean
        </Button>
      </PageHeader>

      <AlergiAlert
        alergi={k.riwayat_alergi}
        iconBahaya={<FiAlertTriangle size={20} />}
        iconAman={<FiCheckCircle size={20} />}
        pesanBahaya="Hindari obat tersebut dan golongannya saat menulis resep."
        pesanAman="Tetap konfirmasi langsung kepada pasien sebelum peresepan."
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {k.status_kunjungan === 'diperiksa' && <FormPemeriksaan kunjungan={k} layanan={layanan} obat={obat} />}
        {k.status_kunjungan !== 'diperiksa' && <HasilPemeriksaan k={k} hasil={hasil} />}

        <div className="grid gap-5">
          <Card>
            <CardHead title="Data pasien" />
            <dl className="grid grid-cols-[100px_1fr] gap-x-4 gap-y-2.5 text-sm">
              <dt className="text-teks-pudar">No. RM</dt>
              <dd className="font-semibold">{k.no_rekam_medis}</dd>
              <dt className="text-teks-pudar">Usia</dt>
              <dd className="font-semibold">
                {umur(k.tgl_lahir)}, {jenisKelamin}
              </dd>
              <dt className="text-teks-pudar">Telepon</dt>
              <dd className="font-semibold">{k.no_telepon}</dd>
              <dt className="text-teks-pudar">Sesi</dt>
              <dd className="font-semibold">
                {jam(k.jam_mulai)}–{jam(k.jam_selesai)}
              </dd>
              <dt className="text-teks-pudar">Keluhan</dt>
              <dd className="font-semibold">{k.keluhan}</dd>
            </dl>
          </Card>
          <Card>
            <CardHead title="Riwayat medis" />
            {riwayat.length === 0 && <p className="text-[13px] text-teks-pudar">Belum ada riwayat pemeriksaan sebelumnya.</p>}
            {riwayat.map((r) => (
              <div key={r.kode_kunjungan} className="border-b border-navy/7 py-3 text-sm last:border-0">
                <div className="flex justify-between gap-2">
                  <b>{r.nama_layanan}</b>
                  <span className="text-xs text-teks-pudar">{tanggal(r.tanggal_kunjungan)}</span>
                </div>
                <div className="text-[13px]">{r.diagnosa}</div>
                <div className="text-xs text-teks-pudar">
                  {r.nama_dokter}
                  {namaObatResep(r.resep_json)}
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}