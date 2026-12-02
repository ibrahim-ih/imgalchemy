/**
 * Brand mark: a flask whose potion is a picture (the same drawing as app/icon.svg). A filled
 * tile, so it reads on light and dark backgrounds alike. Decorative: the name is next to it.
 * Never mirrored in RTL.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#4c1d95" />
        </linearGradient>
        <clipPath id="logo-flask">
          <path d="M26 14h12v12l12 20a5 5 0 0 1-4.3 7.5H18.3A5 5 0 0 1 14 46l12-20Z" />
        </clipPath>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#logo-bg)" />
      <g clipPath="url(#logo-flask)">
        <path d="M10 40c8-6 14-6 20-1s12 5 24-2v20H10Z" fill="#fde68a" />
        <path d="M10 46l10-7 8 6 8-5 18 9v8H10Z" fill="#fbbf24" />
      </g>
      <circle cx="35" cy="33" r="3" fill="#fde68a" />
      <path
        d="M26 14h12v12l12 20a5 5 0 0 1-4.3 7.5H18.3A5 5 0 0 1 14 46l12-20ZM23 12h18"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
