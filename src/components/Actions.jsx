'use client';

// tombol aksi & modal form. fungsi yang dijalankan (server action / api) dikirim lewat props.
import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Modal from './Modal';
import InputFoto from './InputFoto';
import PasswordInput from './PasswordInput';
import Pilihan from './Pilihan';
import { Button, Field, Tooltip } from './ui';
import { ModalAlasan, ModalKonfirmasi, dataBatalKunjungan, useLapisanModal } from './LapisanModal';
import { useAksi, useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';

export { ModalAlasan, ModalKonfirmasi, dataBatalKunjungan } from './LapisanModal';

/** tombol yang menjalankan fungsi (mengembalikan { ok, message }) lalu menampilkan notifikasi.
 * bila ada teks konfirmasi, muncul dulu jendela konfirmasi sendiri (bukan window.confirm bawaan browser).
 * modalnya dirender oleh lapisan modal halaman, bukan di dalam kartu, supaya latarnya menutupi seluruh layar */
export function TombolAksi({ onRun, konfirmasi, children, disabled, ...props }) {
  const [jalankan, sedangProses] = useAksi();
  const lapisan = useLapisanModal();
  const [dialogLokal, setDialogLokal] = useState(null);
  const klik = () => {
    if (!konfirmasi) {
      jalankan(onRun);
      return;
    }
    const data = { pesan: konfirmasi, label: children, variant: props.variant, onRun };
    if (lapisan) lapisan.bukaKonfirmasi(data);
    else setDialogLokal(data);
  };
  let isi = children;
  if (sedangProses) isi = 'Memproses…';
  return (
    <>
      <Button {...props} disabled={disabled || sedangProses} onClick={klik}>
        {isi}
      </Button>
      {/* cadangan untuk halaman yang belum memakai lapisan modal */}
      {!lapisan && <ModalKonfirmasi data={dialogLokal} onClose={() => setDialogLokal(null)} />}
    </>
  );
}

/** tombol ubah kecil yang seragam di semua tabel */
export function TombolUbah({ onClick }) {
  return (
    <Button size="xs" variant="kaca" onClick={onClick}>
      <FiEdit2 /> Ubah
    </Button>
  );
}

/** tombol hapus. bila ada alasan, tombol abu-abu (nonaktif) dan alasannya muncul sebagai keterangan */
export function TombolHapus({ onHapus, konfirmasi, alasanTidakBisa }) {
  return (
    <Tooltip teks={alasanTidakBisa}>
      <TombolAksi
        size="ikonKecil"
        variant="bahaya"
        aria-label="Hapus"
        konfirmasi={konfirmasi}
        disabled={Boolean(alasanTidakBisa)}
        onRun={onHapus}
      >
        <FiTrash2 />
      </TombolAksi>
    </Tooltip>
  );
}

/** tombol batal kunjungan dengan isian alasan wajib, fungsi batal mengembalikan { ok, message } */
export function TombolBatal({ onBatal, label = 'Batalkan', keterangan, size = 'sm' }) {
  const lapisan = useLapisanModal();
  const [dialogLokal, setDialogLokal] = useState(null);
  const buka = () => {
    const data = dataBatalKunjungan(keterangan, onBatal);
    if (lapisan) lapisan.bukaAlasan(data);
    else setDialogLokal(data);
  };
  return (
    <>
      <Button variant="bahaya" size={size} onClick={buka}>
        {label}
      </Button>
      {!lapisan && <ModalAlasan data={dialogLokal} onClose={() => setDialogLokal(null)} />}
    </>
  );
}

/** tombol yang membuka modal isian alasan wajib, untuk menolak obat / membatalkan pesanan. fungsi kirim mengembalikan { ok, message } */
export function TombolAlasan({ label, judul, keterangan, labelKirim, placeholder, aturan = ATURAN.alasanBatal, onKirim, size = 'xs', variant = 'bahaya', className }) {
  const lapisan = useLapisanModal();
  const [dialogLokal, setDialogLokal] = useState(null);
  const buka = () => {
    const data = { judul, keterangan, labelKirim, placeholder, aturan, onKirim };
    if (lapisan) lapisan.bukaAlasan(data);
    else setDialogLokal(data);
  };
  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={buka}>
        {label}
      </Button>
      {!lapisan && <ModalAlasan data={dialogLokal} onClose={() => setDialogLokal(null)} />}
    </>
  );
}

function KontrolForm({ field, nilai, ...sisa }) {
  // sisa berisi aria-invalid dari komponen field
  const umum = { name: field.name, placeholder: field.placeholder, ...sisa };
  if (field.type === 'select') {
    return <Pilihan {...umum} defaultValue={String(nilai)} options={field.options} placeholder={field.placeholder || 'Pilih'} aria-label={field.label} />;
  }
  if (field.type === 'textarea') return <textarea {...umum} defaultValue={nilai} className="input" />;
  if (field.type === 'password') return <PasswordInput {...umum} autoComplete="new-password" />;
  let tipe = 'text';
  if (field.type) tipe = field.type;
  return <input {...umum} type={tipe} defaultValue={nilai} step={field.step} className="input" />;
}

/**
 * modal form generik untuk server action.
 * fields: { name, label, type, options, span, hint, placeholder, step, cek: aturan validasi }
 * type 'foto' = unggah foto dengan pratinjau (nilai awal = path foto lama), type 'judul' = judul pemisah bagian form
 */
export function FormModal({ open, onClose, title, subtitle, action, fields, initial = {}, hidden = {}, submitLabel = 'Simpan', footerKiri = null }) {
  const aturan = {};
  for (const f of fields) {
    if (f.cek) aturan[f.name] = { label: f.label, ...f.cek };
  }
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan,
    kirim: (data, formData) => action(formData),
    setelahBerhasil: onClose,
  });
  let teksSimpan = submitLabel;
  if (sedangProses) teksSimpan = 'Menyimpan…';

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={kirimForm} onChange={saatDiubah} noValidate key={JSON.stringify(initial)}>
        {Object.entries(hidden).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => {
            let kelasLebar = '';
            if (f.span) kelasLebar = 'sm:col-span-2';
            if (f.type === 'judul') {
              return (
                <div key={f.name} className="mt-1 border-t border-navy/8 pt-4 sm:col-span-2">
                  <h3 className="text-sm font-bold text-navy">{f.label}</h3>
                  {f.hint && <p className="mt-0.5 text-xs text-teks-pudar">{f.hint}</p>}
                </div>
              );
            }
            if (f.type === 'foto') {
              return <InputFoto key={f.name} name={f.name} label={f.label} fotoAwal={initial[f.name]} nama={initial.nama_lengkap} className={kelasLebar} />;
            }
            if (f.type === 'checkbox') {
              let tercentang = Boolean(f.default);
              if (initial[f.name] !== undefined) tercentang = Boolean(initial[f.name]);
              return (
                <label key={f.name} className={`flex h-11 items-center gap-2.5 self-end text-sm ${kelasLebar}`}>
                  <input type="checkbox" name={f.name} defaultChecked={tercentang} className="size-[18px] accent-biru" />
                  {f.label}
                </label>
              );
            }
            let nilai = '';
            if (f.default !== undefined) nilai = f.default;
            if (initial[f.name] !== undefined && initial[f.name] !== null) nilai = initial[f.name];
            return (
              <Field key={f.name} label={f.label} hint={f.hint} error={errors[f.name]} className={kelasLebar}>
                <KontrolForm field={f} nilai={nilai} />
              </Field>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>{footerKiri}</div>
          <div className="ml-auto flex gap-2">
            <Button variant="hantu" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={sedangProses}>
              {teksSimpan}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}