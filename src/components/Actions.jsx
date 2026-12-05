'use client';

// tombol aksi & modal form. fungsi yang dijalankan (server action / api) dikirim lewat props.
import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Modal from './Modal';
import PasswordInput from './PasswordInput';
import { Button, Field, Tooltip } from './ui';
import { useAksi, useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';

/** tombol yang menjalankan fungsi (mengembalikan { ok, message }) lalu menampilkan notifikasi */
export function TombolAksi({ onRun, konfirmasi, children, disabled, ...props }) {
  const [jalankan, sedangProses] = useAksi();
  const klik = () => {
    if (konfirmasi && !window.confirm(konfirmasi)) return;
    jalankan(onRun);
  };
  let isi = children;
  if (sedangProses) isi = 'Memproses…';
  return (
    <Button {...props} disabled={disabled || sedangProses} onClick={klik}>
      {isi}
    </Button>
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
  const [terbuka, setTerbuka] = useState(false);
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN.alasanBatal,
    kirim: (data) => onBatal(data.alasan),
    setelahBerhasil: () => setTerbuka(false),
  });
  let teksTombol = 'Batalkan kunjungan';
  if (sedangProses) teksTombol = 'Memproses…';
  return (
    <>
      <Button variant="bahaya" size={size} onClick={() => setTerbuka(true)}>
        {label}
      </Button>
      <Modal open={terbuka} onClose={() => setTerbuka(false)} title="Batalkan kunjungan" subtitle={keterangan}>
        <form onSubmit={kirimForm} onChange={saatDiubah} noValidate>
          <Field label="Alasan pembatalan" error={errors.alasan}>
            <textarea name="alasan" className="input" maxLength={500} placeholder="Contoh: ada keperluan keluarga mendadak" />
          </Field>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="hantu" onClick={() => setTerbuka(false)}>
              Kembali
            </Button>
            <Button type="submit" variant="bahaya" disabled={sedangProses}>
              {teksTombol}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

/** tombol yang membuka modal isian alasan wajib, untuk menolak obat / membatalkan pesanan. fungsi kirim mengembalikan { ok, message } */
export function TombolAlasan({ label, judul, keterangan, labelKirim, placeholder, aturan = ATURAN.alasanBatal, onKirim, size = 'xs', variant = 'bahaya', className }) {
  const [terbuka, setTerbuka] = useState(false);
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan,
    kirim: (data) => onKirim(data.alasan),
    setelahBerhasil: () => setTerbuka(false),
  });
  let teksTombol = labelKirim;
  if (sedangProses) teksTombol = 'Memproses…';
  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setTerbuka(true)}>
        {label}
      </Button>
      <Modal open={terbuka} onClose={() => setTerbuka(false)} title={judul} subtitle={keterangan}>
        <form onSubmit={kirimForm} onChange={saatDiubah} noValidate>
          <Field label={aturan.alasan.label} error={errors.alasan}>
            <textarea name="alasan" className="input" maxLength={500} placeholder={placeholder} />
          </Field>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="hantu" onClick={() => setTerbuka(false)}>
              Kembali
            </Button>
            <Button type="submit" variant="bahaya" disabled={sedangProses}>
              {teksTombol}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function KontrolForm({ field, nilai, ...sisa }) {
  // sisa berisi aria-invalid dari komponen field
  const umum = { name: field.name, placeholder: field.placeholder, ...sisa };
  if (field.type === 'select') {
    return (
      <select {...umum} defaultValue={String(nilai)} className="input">
        {nilai === '' && (
          <option value="" disabled>
            Pilih
          </option>
        )}
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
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