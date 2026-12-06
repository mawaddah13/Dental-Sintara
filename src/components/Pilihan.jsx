'use client';

// bisa dipakai di form biasa (props name & nilai awal, nilainya ikut terkirim lewat input tersembunyi)
// maupun dikendalikan dari luar (props value & fungsi perubahan yang menerima nilai terpilih).
// opsi: { value, label, grup } — grup opsional untuk mengelompokkan pilihan (mis. per poli)
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiCheck, FiChevronDown } from 'react-icons/fi';
import { cn } from './ui';

const TINGGI_MAKS = 288;
const JARAK = 6;

/** mengubah nilai input tersembunyi lalu memicu event input, supaya pemeriksa perubahan pada form ikut berjalan */
function isiInput(el, nilai) {
  if (!el) return;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(el, nilai);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** posisi daftar pilihan di layar: di bawah tombol, atau di atas bila ruang bawah tidak cukup */
function hitungPosisi(tombol) {
  const r = tombol.getBoundingClientRect();
  const ruangBawah = window.innerHeight - r.bottom - JARAK - 8;
  const ruangAtas = r.top - JARAK - 8;
  let keAtas = false;
  if (ruangBawah < Math.min(TINGGI_MAKS, 180) && ruangAtas > ruangBawah) keAtas = true;
  let tinggi = Math.min(TINGGI_MAKS, ruangBawah);
  if (keAtas) tinggi = Math.min(TINGGI_MAKS, ruangAtas);
  const posisi = { left: r.left, width: r.width, maxHeight: Math.max(tinggi, 120) };
  if (keAtas) posisi.bottom = window.innerHeight - r.top + JARAK;
  if (!keAtas) posisi.top = r.bottom + JARAK;
  return posisi;
}

export default function Pilihan({
  name,
  options = [],
  value,
  defaultValue = '',
  onChange,
  placeholder = 'Pilih',
  disabled = false,
  className,
  kelasDaftar,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  id,
}) {
  const dikendalikan = value !== undefined;
  const [nilaiSendiri, setNilaiSendiri] = useState(String(defaultValue));
  let nilai = nilaiSendiri;
  if (dikendalikan) nilai = String(value);

  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(-1);
  const [posisi, setPosisi] = useState(null);
  const [siap, setSiap] = useState(false);
  const tombol = useRef(null);
  const daftar = useRef(null);
  const input = useRef(null);
  const idDaftar = useId();

  // portal baru boleh dipakai setelah halaman aktif di browser
  useEffect(() => setSiap(true), []);

  // nilai yang diubah dari luar (mode dikendalikan) ikut disalin ke input tersembunyi
  useEffect(() => {
    const el = input.current;
    if (el && el.value !== nilai) el.value = nilai;
  }, [nilai]);

  let terpilih = null;
  for (const o of options) {
    if (String(o.value) === nilai) terpilih = o;
  }

  const tutup = () => {
    setBuka(false);
    setSorot(-1);
  };

  const bukaDaftar = () => {
    if (disabled) return;
    let awal = 0;
    for (let i = 0; i < options.length; i++) {
      if (String(options[i].value) === nilai) awal = i;
    }
    setSorot(awal);
    setPosisi(hitungPosisi(tombol.current));
    setBuka(true);
  };

  const pilih = (o) => {
    const v = String(o.value);
    if (!dikendalikan) setNilaiSendiri(v);
    isiInput(input.current, v);
    if (onChange) onChange(v);
    tutup();
    if (tombol.current) tombol.current.focus();
  };

  // tutup saat klik di luar, ikuti posisi tombol saat halaman digulir atau ukuran layar berubah
  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e) => {
      if (tombol.current && tombol.current.contains(e.target)) return;
      if (daftar.current && daftar.current.contains(e.target)) return;
      tutup();
    };
    const geser = (e) => {
      if (daftar.current && daftar.current.contains(e.target)) return;
      if (tombol.current) setPosisi(hitungPosisi(tombol.current));
    };
    document.addEventListener('mousedown', klikLuar);
    window.addEventListener('scroll', geser, true);
    window.addEventListener('resize', geser);
    return () => {
      document.removeEventListener('mousedown', klikLuar);
      window.removeEventListener('scroll', geser, true);
      window.removeEventListener('resize', geser);
    };
  }, [buka]);

  // pilihan yang disorot keyboard selalu terlihat di dalam daftar
  useLayoutEffect(() => {
    if (!buka || sorot < 0 || !daftar.current) return;
    const el = daftar.current.querySelector(`[data-indeks="${sorot}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [buka, sorot]);

  const tekanTombol = (e) => {
    if (disabled) return;
    if (!buka) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        bukaDaftar();
      }
      return;
    }
    if (e.key === 'Escape') {
      // jangan sampai ikut menutup modal di belakangnya
      e.preventDefault();
      e.stopPropagation();
      tutup();
      return;
    }
    if (e.key === 'Tab') {
      tutup();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSorot(Math.min(options.length - 1, sorot + 1));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSorot(Math.max(0, sorot - 1));
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setSorot(0);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      setSorot(options.length - 1);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && sorot >= 0 && options[sorot]) {
      e.preventDefault();
      pilih(options[sorot]);
    }
  };

  let label = placeholder;
  if (terpilih) label = terpilih.label;

  let idSorot;
  if (buka && sorot >= 0) idSorot = `${idDaftar}-${sorot}`;

  let isiDaftar = null;
  if (buka && posisi && siap) {
    let grupSebelum = null;
    isiDaftar = createPortal(
      <ul
        ref={daftar}
        id={idDaftar}
        role="listbox"
        aria-label={ariaLabel}
        style={posisi}
        className={cn(
          'glass-pekat animate-dropdown fixed z-[80] min-w-44 overflow-y-auto overscroll-contain rounded-2xl p-1.5 shadow-[0_18px_40px_-18px_rgba(11,42,91,0.45)]',
          kelasDaftar,
        )}
      >
        {options.length === 0 && <li className="px-3 py-2.5 text-[13px] text-teks-pudar">Tidak ada pilihan</li>}
        {options.map((o, i) => {
          const aktif = String(o.value) === nilai;
          const disorot = i === sorot;
          let judulGrup = null;
          if (o.grup && o.grup !== grupSebelum) {
            judulGrup = (
              <li role="presentation" className="px-3 pt-2.5 pb-1 text-[11px] font-bold text-teks-pudar">
                {o.grup}
              </li>
            );
          }
          grupSebelum = o.grup;
          return (
            <Fragment key={`${o.value}-${i}`}>
              {judulGrup}
              <li
                id={`${idDaftar}-${i}`}
                role="option"
                aria-selected={aktif}
                data-indeks={i}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setSorot(i)}
                onClick={() => pilih(o)}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm duration-200',
                  aktif && 'bg-navy font-semibold text-white',
                  !aktif && disorot && 'bg-biru/8 text-biru',
                  !aktif && !disorot && 'text-teks-sedang',
                )}
              >
                <span className="min-w-0">{o.label}</span>
                {aktif && <FiCheck className="size-4 shrink-0" />}
              </li>
            </Fragment>
          );
        })}
      </ul>,
      document.body,
    );
  }

  return (
    <>
      <button
        ref={tombol}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (buka) tutup();
          if (!buka) bukaDaftar();
        }}
        onKeyDown={tekanTombol}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={idDaftar}
        aria-activedescendant={idSorot}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        className={cn(
          'input flex min-w-0 items-center justify-between gap-3 text-left disabled:cursor-not-allowed disabled:opacity-60',
          buka && 'border-biru shadow-[0_0_0_4px_rgba(30,99,233,0.14)]',
          className,
        )}
      >
        <span className={cn('min-w-0 truncate', !terpilih && 'text-[#9aabc7]')}>{label}</span>
        <FiChevronDown className={cn('size-4 shrink-0 text-teks-sedang transition-transform duration-300', buka && 'rotate-180 text-biru')} />
      </button>
      {name && <input ref={input} type="text" hidden name={name} defaultValue={nilai} />}
      {isiDaftar}
    </>
  );
}