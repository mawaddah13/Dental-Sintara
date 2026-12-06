'use client';

// tombol aksi & modal form. fungsi yang dijalankan (server action / api) dikirim lewat props.
import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Modal from './Modal';
import InputFoto from './InputFoto';
import PasswordInput from './PasswordInput';
import Pilihan from './Pilihan';
import { Button, Field, Tooltip } from './ui';
import { useAksi, useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';

/**
 * modal konfirmasi mandiri. data berisi pesan, label, varian tombol, dan fungsi yang dijalankan; null = tertutup.
 * render di lapisan paling luar halaman, jangan di dalam kartu: kartu kaca memakai backdrop-filter
 * sehingga latar modal yang ada di dalamnya hanya menutupi kartu itu, bukan seluruh layar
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

/** tombol yang menjalankan fungsi (mengembalikan { ok, message }) lalu menampilkan notifikasi
 * bila ada teks konfirmasi, muncul dulu jendela konfirmasi sendiri (bukan window.confirm bawaan browser) */
export function TombolAksi({ onRun, konfirmasi, children, disabled, ...props }) {
  const [jalankan, sedangProses] = useAksi();
  const [konfirmasiTerbuka, setKonfirmasiTerbuka] = useState(false);
  const klik = () => {
    if (konfirmasi) {
      setKonfirmasiTerbuka(true);
      return;
    }
    jalankan(onRun);
  };
  let isi = children;
  if (sedangProses) isi = 'Memproses…';
  let dialog = null;
  if (konfirmasiTerbuka) dialog = { pesan: konfirmasi, label: children, variant: props.variant, onRun };
  return (
    <>
      <Button {...props} disabled={disabled || sedangProses} onClick={klik}>
        {isi}
      </Button>
      <ModalKonfirmasi data={dialog} onClose={() => setKonfirmasiTerbuka(false)} />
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

/**
 * modal isian alasan wajib (batal kunjungan, batal pesanan, tolak obat).
 * data berisi judul, keterangan, teks tombol, placeholder, aturan, dan fungsi kirim; null = tertutup.
 * sama seperti modal konfirmasi, render di lapisan paling luar halaman supaya latarnya menutupi seluruh layar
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

/** tombol batal kunjungan dengan isian alasan wajib, fungsi batal mengembalikan { ok, message } */
export function TombolBatal({ onBatal, label = 'Batalkan', keterangan, size = 'sm' }) {
  const [terbuka, setTerbuka] = useState(false);
  let dialog = null;
  if (terbuka) dialog = dataBatalKunjungan(keterangan, onBatal);
  return (
    <>
      <Button variant="bahaya" size={size} onClick={() => setTerbuka(true)}>
        {label}
      </Button>
      <ModalAlasan data={dialog} onClose={() => setTerbuka(false)} />
    </>
  );
}

/** tombol yang membuka modal isian alasan wajib, untuk menolak obat / membatalkan pesanan. fungsi kirim mengembalikan { ok, message } */
export function TombolAlasan({ label, judul, keterangan, labelKirim, placeholder, aturan = ATURAN.alasanBatal, onKirim, size = 'xs', variant = 'bahaya', className }) {
  const [terbuka, setTerbuka] = useState(false);
  let dialog = null;
  if (terbuka) dialog = { judul, keterangan, labelKirim, placeholder, aturan, onKirim };
  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setTerbuka(true)}>
        {label}
      </Button>
      <ModalAlasan data={dialog} onClose={() => setTerbuka(false)} />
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