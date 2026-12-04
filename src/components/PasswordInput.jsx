'use client';

// input password dengan tombol mata untuk melihat / menyembunyikan isi
import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function PasswordInput({ name, autoComplete = 'current-password', placeholder, ...props }) {
  const [terlihat, setTerlihat] = useState(false);
  let tipe = 'password';
  let label = 'Tampilkan password';
  let Ikon = FiEye;
  if (terlihat) {
    tipe = 'text';
    label = 'Sembunyikan password';
    Ikon = FiEyeOff;
  }
  return (
    <div className="relative">
      <input name={name} type={tipe} autoComplete={autoComplete} placeholder={placeholder} className="input pr-11" {...props} />
      <button
        type="button"
        onClick={() => setTerlihat(!terlihat)}
        aria-label={label}
        title={label}
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-teks-pudar hover:bg-biru/10 hover:text-biru"
      >
        <Ikon className="size-[18px]" />
      </button>
    </div>
  );
}
