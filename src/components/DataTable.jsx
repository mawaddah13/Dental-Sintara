'use client';

// tabel responsif: tabel biasa di desktop, kartu yang bisa dibuka-tutup di hp.
// kolom: { key, label, role, align, nowrap }. role: title | subtitle | badge | value | actions. tanpa role = detail.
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
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold">{isiSel(row, kolom.title)}</div>
          {kolom.subtitle && <div className="truncate text-xs font-semibold text-biru">{isiSel(row, kolom.subtitle)}</div>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {isiSel(row, kolom.badge)}
          <div className="flex items-center gap-1.5">
            {kolom.value && <b className="text-[15px]">{isiSel(row, kolom.value)}</b>}
            <FiChevronDown className={cn('size-5 text-biru transition-transform duration-500 ease-halus', terbuka && 'rotate-180')} />
          </div>
        </div>
      </button>

      {/* bagian detail: tinggi dianimasikan memakai grid-rows */}
      <div className={cn('grid transition-[grid-template-rows] duration-500 ease-halus', terbuka && 'grid-rows-[1fr]', !terbuka && 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="mx-4 border-t border-navy/8 pt-3 pb-4">
            {kolom.detail.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {kolom.detail.map((c) => (
                  <div key={c.key} className="min-w-0">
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

export default function DataTable({ columns, rows, empty = 'Tidak ada data.', emptyIcon }) {
  const [terbuka, setTerbuka] = useState(null);
  if (rows.length === 0) return <Empty icon={emptyIcon}>{empty}</Empty>;

  const kolom = {
    title: cariKolom(columns, 'title'),
    subtitle: cariKolom(columns, 'subtitle'),
    badge: cariKolom(columns, 'badge'),
    value: cariKolom(columns, 'value'),
    actions: cariKolom(columns, 'actions'),
    detail: columns.filter((c) => !c.role),
  };
  const kolomDesktop = columns.filter((c) => c.role !== 'subtitle');

  const toggle = (id) => {
    if (terbuka === id) setTerbuka(null);
    else setTerbuka(id);
  };

  return (
    <>
      {/* desktop & tablet */}
      <div className="-mx-2 hidden overflow-x-auto md:block xl:overflow-visible">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              {kolomDesktop.map((c) => (
                <th
                  key={c.key}
                  className={cn(
                    'border-b border-navy/8 px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap text-teks-pudar',
                    (c.align === 'right' || c.role === 'actions') && 'text-right',
                  )}
                >
                  {c.label}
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
                      'border-b border-navy/6 px-3 py-3 align-middle transition-colors duration-300 group-last:border-0 group-hover:bg-white/60',
                      (c.align === 'right' || c.role === 'actions') && 'text-right',
                      c.role === 'actions' && 'w-px whitespace-nowrap',
                      c.role === 'value' && 'font-bold whitespace-nowrap',
                      c.nowrap && 'whitespace-nowrap',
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
      <ul className="grid grid-cols-1 gap-3 md:hidden">
        {rows.map((r, i) => (
          <KartuHp key={r.id} row={r} index={i} terbuka={terbuka === r.id} onToggle={() => toggle(r.id)} kolom={kolom} />
        ))}
      </ul>
    </>
  );
}
