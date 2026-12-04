// baris filter selebar container: pencarian, tanggal, pilihan, urutan + tombol terapkan & reset.
// fields: { name, label, type: search | date | select, options, placeholder, all }
// all = teks pilihan kosong (mis. semua status). isi false bila tidak perlu pilihan kosong.
import Form from 'next/form';
import { FiFilter, FiRotateCcw } from 'react-icons/fi';
import { Button, cn } from './ui';

function KontrolFilter({ field, nilai }) {
  if (field.type === 'select') {
    let teksKosong = 'Semua';
    if (field.all) teksKosong = field.all;
    return (
      <select name={field.name} defaultValue={nilai} className="input">
        {field.all !== false && <option value="">{teksKosong}</option>}
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }
  let tipe = 'search';
  if (field.type === 'date') tipe = 'date';
  return <input type={tipe} name={field.name} defaultValue={nilai} placeholder={field.placeholder} className="input" />;
}

export default function FilterBar({ action, fields, values = {}, className }) {
  return (
    <Form action={action} className={cn('grid grid-cols-2 items-end gap-3 lg:flex lg:flex-wrap', className)}>
      {fields.map((f) => (
        <label key={f.name} className={cn('grid min-w-0 gap-1.5 lg:min-w-[150px] lg:flex-1', f.type === 'search' && 'col-span-2')}>
          <span className="text-[13px] font-semibold text-teks-sedang">{f.label}</span>
          <KontrolFilter field={f} nilai={values[f.name] || ''} />
        </label>
      ))}
      <div className="col-span-2 flex gap-2 lg:shrink-0">
        <Button type="submit" className="flex-1 lg:flex-none">
          <FiFilter /> Terapkan
        </Button>
        <Button href={action} variant="kaca" className="flex-1 lg:flex-none">
          <FiRotateCcw /> Reset
        </Button>
      </div>
    </Form>
  );
}
