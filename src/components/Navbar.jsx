'use client';

// navbar halaman publik (kaca, menempel di atas)
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiMenu, FiShoppingBag, FiX } from 'react-icons/fi';
import Logo from './Logo';
import { Button, cn } from './ui';
import { PUBLIC_LINKS } from '@/data/navigasi';
import { useKeranjang } from '@/lib/browser/keranjang';

function TombolPasien({ jumlah }) {
  return (
    <>
      <Link
        href="/keranjang"
        aria-label={`Keranjang (${jumlah} item)`}
        className="relative grid size-11 place-items-center rounded-full border border-white bg-white/80 text-navy shadow-[0_8px_20px_-12px_rgba(20,72,184,0.5)] hover:-translate-y-0.5 hover:bg-white"
      >
        <FiShoppingBag size={18} />
        {jumlah > 0 && (
          <b className="animate-pop-in absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-biru px-1 text-[11px] text-white">{jumlah}</b>
        )}
      </Link>
      <Button href="/portal" className="max-sm:h-10 max-sm:px-4">
        Portal Saya
      </Button>
    </>
  );
}

function TombolTamu() {
  return (
    <>
      <Button href="/login" variant="hantu" className="hidden sm:inline-flex">
        Masuk
      </Button>
      <Button href="/login?next=/portal/jadwal" className="max-sm:h-10 max-sm:px-4">
        Booking Jadwal
      </Button>
    </>
  );
}

export default function Navbar({ isPasien }) {
  const pathname = usePathname();
  const [terbuka, setTerbuka] = useState(false);
  const { jumlah } = useKeranjang();
  let labelMenu = 'Buka menu';
  let IkonMenu = FiMenu;
  if (terbuka) {
    labelMenu = 'Tutup menu';
    IkonMenu = FiX;
  }

  return (
    <div className="sticky top-3 z-40 px-3 pt-3 md:px-5">
      <nav className="glass-pekat relative mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 rounded-full pr-2 pl-4 md:pl-6" aria-label="Navigasi utama">
        <Logo textClassName="[&_small]:hidden sm:[&_small]:block" />

        <ul className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                data-active={pathname === l.href}
                className="link-underline block rounded-full px-3.5 py-2 text-sm font-medium text-teks-sedang hover:text-biru data-[active=true]:font-semibold data-[active=true]:text-biru"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {isPasien && <TombolPasien jumlah={jumlah} />}
          {!isPasien && <TombolTamu />}
          <button
            onClick={() => setTerbuka(!terbuka)}
            className="grid size-10 place-items-center rounded-full border border-white bg-white/80 text-navy lg:hidden"
            aria-label={labelMenu}
            aria-expanded={terbuka}
          >
            <IkonMenu />
          </button>
        </div>

        {terbuka && (
          <ul className="glass-pekat animate-dropdown absolute top-[calc(100%+10px)] right-0 left-0 grid gap-1 rounded-3xl p-2 lg:hidden">
            {PUBLIC_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setTerbuka(false)}
                  className={cn('block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-biru/10 hover:text-biru', pathname === l.href && 'bg-biru/10 text-biru')}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {!isPasien && (
              <li>
                <Link href="/login" className="block rounded-2xl px-4 py-3 text-sm font-semibold text-biru hover:bg-biru/10">
                  Masuk / Daftar
                </Link>
              </li>
            )}
          </ul>
        )}
      </nav>
    </div>
  );
}
