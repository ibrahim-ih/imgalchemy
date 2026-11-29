/** Brand mark: never mirrored in RTL. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d28d9" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#logo-gradient)" />
      <path
        d="M12 7h8M14 7v6.5L8.6 22.4A2.4 2.4 0 0 0 10.7 26h10.6a2.4 2.4 0 0 0 2.1-3.6L18 13.5V7"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13.5" cy="21" r="1.4" fill="#fff" />
      <circle cx="18" cy="18.5" r="1" fill="#fff" />
    </svg>
  );
}
