'use client';

// lapisan modal halaman. modal konfirmasi & modal alasan dirender di sini, satu tingkat di luar
// seluruh isi halaman. kartu kaca memakai backdrop-filter, dan backdrop-filter membuat containing
// block baru, sehingga latar modal yang dirender di dalam kartu hanya menutupi kartu itu saja.
// dirender di sini juga membuat isi modal tidak ikut perataan teks kolom aksi tabel
import { createContext, useContext, useMemo, useState } from 'react';
import Modal from './Modal';
import { Button, Field } from './ui';
import { useAksi, useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';

const KonteksModal = createContext(null);

/** null bila halaman belum dibungkus penyedia. pemanggilnya lalu memakai modal miliknya sendiri */
export function useLapisanModal() {
  return useContext(KonteksModal);
}

/**
 * modal konfirmasi mandiri. data berisi pesan, label, varian tombol, dan fungsi yang dijalankan; null = tertutup
 */
export function ModalKonfirmasi({ data, onClose }) {
  const [jalankan, sedangProses] = useAksi();
  if (!data) return null;
  let varian = 'primer';
  if (data.variant === 'bahaya') varian = 'bahaya';
  if (data.variant === 'sukses') varian = 'sukses';
  let teks = data.label;
  if (sedangProses) teks = 'Memproses…';
  const lanjutkan = () => jalankan(data.onRun).then(() => onClose());
  return (
    <Modal open onClose={onClose} title="Konfirmasi">
      <p className="text-sm text-teks-sedang">{data.pesan}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="hantu" onClick={onClose}>
          Batal
        </Button>
        <Button variant={varian} disabled={sedangProses} onClick={lanjutkan}>
          {teks}
        </Button>
      </div>
    </Modal>
  );
}

/**
 * modal isian alasan wajib (batal kunjungan, batal pesanan, tolak obat).
 * data berisi judul, keterangan, teks tombol, placeholder, aturan, dan fungsi kirim; null = tertutup
 */
export function ModalAlasan({ data, onClose }) {
  if (!data) return null;
  return <IsiModalAlasan data={data} onClose={onClose} />;
}

// dipisah supaya isian & pesan error kosong lagi setiap modal dibuka
function IsiModalAlasan({ data, onClose }) {
  let aturan = ATURAN.alasanBatal;
  if (data.aturan) aturan = data.aturan;
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan,
    kirim: (isi) => data.onKirim(isi.alasan),
    setelahBerhasil: onClose,
  });
  let teksTombol = data.labelKirim;
  if (sedangProses) teksTombol = 'Memproses…';
  return (
    <Modal open onClose={onClose} title={data.judul} subtitle={data.keterangan}>
      <form onSubmit={kirimForm} onChange={saatDiubah} noValidate>
        <Field label={aturan.alasan.label} error={errors.alasan}>
          <textarea name="alasan" className="input" maxLength={500} placeholder={data.placeholder} />
        </Field>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="hantu" onClick={onClose}>
            Kembali
          </Button>
          <Button type="submit" variant="bahaya" disabled={sedangProses}>
            {teksTombol}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** isi modal alasan untuk membatalkan / menolak kunjungan */
export function dataBatalKunjungan(keterangan, onBatal) {
  return {
    judul: 'Batalkan kunjungan',
    keterangan,
    labelKirim: 'Batalkan kunjungan',
    placeholder: 'Contoh: ada keperluan keluarga mendadak',
    onKirim: onBatal,
  };
}

/** dipasang di kerangka halaman, satu tingkat di luar seluruh kartu */
export function PenyediaModal({ children }) {
  const [konfirmasi, setKonfirmasi] = useState(null);
  const [alasan, setAlasan] = useState(null);
  const nilai = useMemo(() => ({ bukaKonfirmasi: setKonfirmasi, bukaAlasan: setAlasan }), []);
  return (
    <KonteksModal.Provider value={nilai}>
      {children}
      <ModalKonfirmasi data={konfirmasi} onClose={() => setKonfirmasi(null)} />
      <ModalAlasan data={alasan} onClose={() => setAlasan(null)} />
    </KonteksModal.Provider>
  );
}