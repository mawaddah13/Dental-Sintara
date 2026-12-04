// penanda langkah untuk form bertahap: lingkaran bernomor yang disambung garis
import { FiCheck } from 'react-icons/fi';
import { cn } from './ui';

/** langkah: daftar label, aktif: indeks langkah yang sedang dibuka (mulai 0) */
export default function Stepper({ langkah, aktif, className }) {
  return (
    <ol className={cn('flex items-start', className)} aria-label={`Langkah ${aktif + 1} dari ${langkah.length}`}>
      {langkah.map((label, i) => {
        const selesai = i < aktif;
        const sekarang = i === aktif;
        let penanda;
        if (sekarang) penanda = 'step';
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-[17px] right-1/2 left-[-50%] h-0.5 -translate-y-1/2 transition-colors duration-500',
                  i <= aktif && 'bg-biru',
                  i > aktif && 'bg-navy/12',
                )}
              />
            )}
            <span
              className={cn(
                'relative z-10 grid size-[34px] place-items-center rounded-full border-2 text-sm font-bold transition-all duration-300',
                sekarang && 'border-biru bg-biru text-white shadow-[0_0_0_5px_rgba(30,99,233,0.18)]',
                selesai && 'border-biru bg-white text-biru',
                !sekarang && !selesai && 'border-navy/15 bg-white text-teks-pudar',
              )}
              aria-current={penanda}
            >
              {selesai && <FiCheck />}
              {!selesai && i + 1}
            </span>
            <span className={cn('text-xs sm:text-[13px]', sekarang && 'font-semibold text-navy', !sekarang && 'text-teks-pudar')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}