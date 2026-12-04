// ilustrasi vektor buatan sendiri (tanpa foto/screenshot)

export function ToothArt({ id = 'tooth', className }) {
  const g = (n) => `${id}-${n}`;
  return (
    <svg viewBox="0 0 300 340" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={g('body')} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#e3f1ff" />
          <stop offset="1" stopColor="#7cc4ff" />
        </linearGradient>
        <linearGradient id={g('shade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#1e63e9" stopOpacity="0" />
          <stop offset="1" stopColor="#1e63e9" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={g('glow')} cx="0.35" cy="0.25" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M150 58C128 40 96 28 72 38C40 52 34 96 44 132C52 162 66 180 72 210C80 252 84 300 106 306C128 312 130 268 136 244C140 228 144 220 150 220C156 220 160 228 164 244C170 268 172 312 194 306C216 300 220 252 228 210C234 180 248 162 256 132C266 96 260 52 228 38C204 28 172 40 150 58Z"
        fill={`url(#${g('body')})`}
        stroke="#ffffff"
        strokeWidth="4"
      />
      <path
        d="M150 58C128 40 96 28 72 38C40 52 34 96 44 132C52 162 66 180 72 210C80 252 84 300 106 306C128 312 130 268 136 244C140 228 144 220 150 220C156 220 160 228 164 244C170 268 172 312 194 306C216 300 220 252 228 210C234 180 248 162 256 132C266 96 260 52 228 38C204 28 172 40 150 58Z"
        fill={`url(#${g('shade')})`}
      />
      <ellipse cx="118" cy="104" rx="70" ry="58" fill={`url(#${g('glow')})`} />
      <path d="M80 66C62 80 60 108 66 132" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
      <path d="M150 74C160 66 174 60 188 60" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
      <path d="M252 24l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#ffffff" />
      <path d="M38 236l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" fill="#ffffff" opacity="0.9" />
      <path d="M270 190l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="#ffffff" opacity="0.8" />
    </svg>
  );
}

export function ClinicArt({ className }) {
  return (
    <svg viewBox="0 0 360 300" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="clinic-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#bfe0ff" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="clinic-win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc4ff" />
          <stop offset="1" stopColor="#1e63e9" />
        </linearGradient>
      </defs>
      <rect x="40" y="70" width="200" height="230" rx="18" fill="url(#clinic-glass)" stroke="#fff" strokeWidth="3" />
      <rect x="200" y="130" width="150" height="170" rx="16" fill="url(#clinic-glass)" stroke="#fff" strokeWidth="3" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`a${r}${c}`} x={64 + c * 56} y={100 + r * 46} width="40" height="30" rx="6" fill="url(#clinic-win)" opacity={0.55 + ((r + c) % 3) * 0.15} />
        )),
      )}
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => (
          <rect key={`b${r}${c}`} x={226 + c * 56} y={160 + r * 42} width="40" height="26" rx="6" fill="url(#clinic-win)" opacity={0.5 + ((r + c) % 2) * 0.25} />
        )),
      )}
      <rect x="112" y="256" width="56" height="44" rx="8" fill="#0b2a5b" opacity="0.85" />
      <circle cx="140" cy="40" r="26" fill="#1e63e9" />
      <path d="M134 26h12v8h8v12h-8v8h-12v-8h-8V34h8z" fill="#fff" />
    </svg>
  );
}
