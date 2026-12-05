'use client';

// tabel responsif: tabel biasa di desktop, kartu yang bisa dibuka-tutup di hp.
// kolom: { key, label, role, align, nowrap, lebar, penuh }. role: title | subtitle | badge | value | actions. tanpa role = detail.
// lebar = kelas lebar kolom di desktop, penuh = di kartu hp kolom detail ini memakai satu baris penuh
// tampil: 'desktop' = kolom hanya di tabel desktop, 'hp' = kolom hanya di kartu hp. tengah = judul kolom rata tengah
// rapat = jarak kiri-kanan sel lebih kecil. tetap = lebar kolom mengikuti persen di lebar, tabel tidak pernah digeser ke samping
// baris: { id, avatar (nama untuk inisial, opsional), cells: { key: isi } }
import { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { Avatar, Empty, cn } from './ui';

function cariKolom(columns, role) {
  return columns.find((c) => c.role === role);
}

function isiSel(row, kolom) {
  if (!kolom) return null;
  return row.cells[kolom.key];
}

function SelDesktop({ row, kolom, subtitle }) {
  if (kolom.role === 'title') {
    return (
      <div className="flex items-center gap-3">
        {row.avatar && <Avatar nama={row.avatar} ukuran="kecil" />}
        <div>
          <div className="font-semibold">{row.cells[kolom.key]}</div>
          {subtitle && <div className="text-xs text-teks-pudar">{row.cells[subtitle.key]}</div>}
        </div>
      </div>
    );
  }
  if (kolom.role === 'actions') return <div className="flex flex-nowrap items-center justify-end gap-1.5">{row.cells[kolom.key]}</div>;
  return row.cells[kolom.key];
}

function KartuHp({ row, index, terbuka, onToggle, kolom }) {
  const isiAksi = isiSel(row, kolom.actions);
  return (
    <li
      className="animate-stagger min-w-0 rounded-3xl border border-white bg-white/85 shadow-[0_10px_30px_-18px_rgba(20,72,184,0.45)]"
      style={{ '--i': Math.min(index, 8) }}
    >
      <button type="button" onClick={onToggle} aria-expanded={terbuka} className="flex w-full items-center gap-3 p-4 text-left active:scale-100">
        {row.avatar && <Avatar nama={row.avatar} />}
        {/* status di bawah nama supaya nama panjang tidak terpotong */}
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 font-bold break-words">{isiSel(row, kolom.title)}</div>
          {kolom.subtitle && <div className="truncate text-xs font-semibold text-biru">{isiSel(row, kolom.subtitle)}</div>}
          {kolom.badge && <div className="mt-1.5">{isiSel(row, kolom.badge)}</div>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {kolom.value && <b className="text-[15px] whitespace-nowrap">{isiSel(row, kolom.value)}</b>}
          <FiChevronDown className={cn('size-5 text-biru transition-transform duration-500 ease-halus', terbuka && 'rotate-180')} />
        </div>
      </button>

      {/* bagian detail: tinggi dianimasikan memakai grid-rows */}
      <div className={cn('grid transition-[grid-template-rows] duration-500 ease-halus', terbuka && 'grid-rows-[1fr]', !terbuka && 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="mx-4 border-t border-navy/8 pt-3 pb-4">
            {kolom.detail.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {kolom.detail.map((c) => (
                  <div key={c.key} className={cn('min-w-0', c.penuh && 'col-span-2')}>
                    <dt className="text-[11px] text-teks-pudar">{c.label}</dt>
                    <dd className="text-[13px] font-semibold break-words">{row.cells[c.key]}</dd>
                  </div>
                ))}
              </dl>
            )}
            {isiAksi && <div className="mt-3 flex flex-wrap items-start gap-2">{isiAksi}</div>}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function DataTable({ columns, rows, empty = 'Tidak ada data.', emptyIcon, rapat = false, tetap = false }) {
  let jarakSel = 'px-3';
  if (rapat) jarakSel = 'px-2';
  const [terbuka, setTerbuka] = useState(null);
  if (rows.length === 0) return <Empty icon={emptyIcon}>{empty}</Empty>;

  const kolomHp = columns.filter((c) => c.tampil !== 'desktop');
  const kolom = {
    title: cariKolom(kolomHp, 'title'),
    subtitle: cariKolom(kolomHp, 'subtitle'),
    badge: cariKolom(kolomHp, 'badge'),
    value: cariKolom(kolomHp, 'value'),
    actions: cariKolom(kolomHp, 'actions'),
    detail: kolomHp.filter((c) => !c.role),
  };
  const kolomDesktop = columns.filter((c) => c.role !== 'subtitle' && c.tampil !== 'hp');
  // tabel tetap baru tampil mulai layar 1280px, di bawah itu memakai kartu seperti di hp
  let wadahTabel = 'hidden overflow-x-auto md:block min-[1440px]:overflow-visible';
  let wadahKartu = 'md:hidden';
  if (tetap) {
    wadahTabel = 'hidden overflow-x-hidden xl:block';
    wadahKartu = 'xl:hidden';
  }

  const toggle = (id) => {
    if (terbuka === id) setTerbuka(null);
    else setTerbuka(id);
  };

  return (
    <>
      {/* desktop & tablet. tabel biasa yang lebih lebar dari kartu bisa digeser, tabel tetap selalu muat */}
      <div className={cn('-mx-2', wadahTabel)}>
        <table className={cn('w-full border-separate border-spacing-0 text-sm', tetap && 'table-fixed')}>
          <thead>
            <tr>
              {kolomDesktop.map((c) => (
                <th
                  key={c.key}
                  className={cn(
                    'border-b border-navy/8 py-2.5 align-middle text-xs font-semibold whitespace-nowrap text-teks-pudar',
                    !c.tengah && 'text-left',
                    jarakSel,
                    (c.align === 'right' || c.role === 'actions') && !c.tengah && 'text-right',
                    c.tengah && 'text-center',
                    c.lebar,
                  )}
                >
                  {c.tengah && c.role === 'actions' && <span className="ml-auto block max-w-40 text-center">{c.label}</span>}
                  {!(c.tengah && c.role === 'actions') && c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="group">
                {kolomDesktop.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      'border-b border-navy/6 py-3 align-middle transition-colors duration-300 group-last:border-0 group-hover:bg-white/60',
                      jarakSel,
                      (c.align === 'right' || c.role === 'actions') && 'text-right',
                      c.role === 'actions' && !c.lebar && 'w-px whitespace-nowrap',
                      c.role === 'value' && 'font-bold whitespace-nowrap',
                      c.nowrap && 'whitespace-nowrap',
                      c.lebar,
                    )}
                  >
                    <SelDesktop row={r} kolom={c} subtitle={kolom.subtitle} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* hp: kartu */}
      <ul className={cn('grid grid-cols-1 gap-3', wadahKartu)}>
        {rows.map((r, i) => (
          <KartuHp key={r.id} row={r} index={i} terbuka={terbuka === r.id} onToggle={() => toggle(r.id)} kolom={kolom} />
        ))}
      </ul>
    </>
  );
}