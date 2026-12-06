'use client';

// navbar halaman publik (kaca, menempel di atas)
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FiMenu, FiShoppingBag, FiUser, FiX } from 'react-icons/fi';
import Logo from './Logo';
import { Button, cn } from './ui';
import { PUBLIC_LINKS } from '@/data/navigasi';
import { useKeranjang } from '@/lib/browser/keranjang';

const BAGIAN_BERANDA = ['layanan', 'dokter', 'kontak'];

function TombolPasien({ jumlah }) {
  return (
    <>
      <Link
        href="/keranjang"
        aria-label={`Keranjang (${jumlah} item)`}
        className="relative grid size-10 place-items-center rounded-full border border-white bg-white/80 sm:size-11 text-navy shadow-[0_8px_20px_-12px_rgba(20,72,184,0.5)] hover:-translate-y-0.5 hover:bg-white"
      >
        <FiShoppingBag size={18} />
        {jumlah > 0 && (
          <b className="animate-pop-in absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-biru px-1 text-[11px] text-white">
            {jumlah}
          </b>
        )}
      </Link>

      <Button href="/akun" className="max-sm:hidden">
        Akun Saya
      </Button>

      <Link
        href="/akun"
        aria-label="Akun Saya"
        className="grid size-10 place-items-center rounded-full bg-navy text-white shadow-[0_10px_24px_-10px_rgba(11,42,91,0.75)] sm:hidden"
      >
        <FiUser size={17} />
      </Link>
    </>
  );
}

function TombolTamu() {
  return (
    <Button href="/login" className="max-sm:h-10 max-sm:px-4">
      Masuk
    </Button>
  );
}

export default function Navbar({ isPasien }) {
  const pathname = usePathname();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [bagianAktif, setBagianAktif] = useState(pathname);
  const sedangGulir = useRef(false);
  const tujuanSetelahPindah = useRef(null);
  const timerGulir = useRef(null);
  const { jumlah } = useKeranjang(isPasien);

  let labelMenu = 'Buka menu';
  let IkonMenu = FiMenu;

  if (terbuka) {
    labelMenu = 'Tutup menu';
    IkonMenu = FiX;
  }

  const kunciAktifSementara = (href) => {
    setBagianAktif(href);
    sedangGulir.current = true;
    clearTimeout(timerGulir.current);
    timerGulir.current = setTimeout(() => {
      sedangGulir.current = false;
    }, 800);
  };

  // pantau posisi scroll di halaman utama supaya garis aktif pindah otomatis
  useEffect(() => {
    if (pathname !== '/') {
      setBagianAktif(pathname);
      return;
    }

    if (tujuanSetelahPindah.current) {
      const id = tujuanSetelahPindah.current;
      tujuanSetelahPindah.current = null;
      const target = document.getElementById(id);

      if (target) {
        kunciAktifSementara(`/#${id}`);
        window.history.replaceState(null, '', `/#${id}`);
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        });
      }
    } else if (window.location.hash) {
      setBagianAktif(`/${window.location.hash}`);
    } else {
      setBagianAktif('/');
    }

    const perbaruiAktifSaatScroll = () => {
      if (sedangGulir.current) return;

      const diPalingBawah =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (diPalingBawah) {
        setBagianAktif('/#kontak');
        return;
      }

      let terpilih = '/';

      for (let i = BAGIAN_BERANDA.length - 1; i >= 0; i -= 1) {
        const id = BAGIAN_BERANDA[i];
        const el = document.getElementById(id);

        if (el && el.getBoundingClientRect().top <= 180) {
          terpilih = `/#${id}`;
          break;
        }
      }

      setBagianAktif(terpilih);
    };

    window.addEventListener('scroll', perbaruiAktifSaatScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener('scroll', perbaruiAktifSaatScroll);
  }, [pathname]);

  useEffect(() => () => clearTimeout(timerGulir.current), []);

  const tanganiKlik = (e, href) => {
    setTerbuka(false);

    if (
      e.currentTarget &&
      typeof e.currentTarget.blur === 'function'
    ) {
      e.currentTarget.blur();
    }

    if (pathname === '/') {
      if (href === '/') {
        e.preventDefault();
        kunciAktifSementara('/');
        window.history.replaceState(null, '', '/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (href.startsWith('/#')) {
        const id = href.slice(2);
        const target = document.getElementById(id);

        if (target) {
          e.preventDefault();
          kunciAktifSementara(href);
          window.history.replaceState(null, '', href);
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }

      return;
    }

    if (href.startsWith('/#')) {
      e.preventDefault();
      tujuanSetelahPindah.current = href.slice(2);
      router.push('/', { scroll: false });
    }
  };

  return (
    <div className="sticky top-3 z-40 px-3 pt-3 md:px-5">
      <nav
        className="glass-pekat relative mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 rounded-full px-2 lg:gap-3 lg:pr-2 lg:pl-6"
        aria-label="Navigasi utama"
      >
        <button
          onClick={() => setTerbuka(!terbuka)}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-white bg-white/80 text-navy lg:hidden"
          aria-label={labelMenu}
          aria-expanded={terbuka}
        >
          <IkonMenu />
        </button>

        {/* Logo berada di tengah secara vertikal */}
        <div
          onClick={(e) => tanganiKlik(e, '/')}
          className="absolute left-1/2 flex -translate-x-1/2 items-center lg:static lg:translate-x-0"
        >
          <Logo />
        </div>

        <ul className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={(e) => tanganiKlik(e, l.href)}
                data-active={bagianAktif === l.href}
                className="link-underline block rounded-full px-3.5 py-2 text-sm font-medium text-teks-sedang hover:text-biru data-[active=true]:font-semibold data-[active=true]:text-biru"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          {isPasien && <TombolPasien jumlah={jumlah} />}
          {!isPasien && <TombolTamu />}
        </div>

        {terbuka && (
          <ul className="glass-pekat animate-dropdown absolute top-[calc(100%+10px)] right-0 left-0 grid gap-1 rounded-3xl p-2 lg:hidden">
            {PUBLIC_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={(e) => tanganiKlik(e, l.href)}
                  className={cn(
                    'block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-biru/10 hover:text-biru',
                    bagianAktif === l.href && 'bg-biru/10 text-biru'
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}

            {!isPasien && (
              <li>
                <Link
                  href="/login"
                  onClick={() => setTerbuka(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-semibold text-biru hover:bg-biru/10"
                >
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