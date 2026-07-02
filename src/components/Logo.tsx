export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <defs>
        <linearGradient id="solen-g" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3333CC" />
          <stop offset="1" stopColor="#6D7BFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#0A0A2E" />
      <path d="M40 9 L20 35 L31 35 L24 55 L46 27 L34 27 Z" fill="url(#solen-g)" />
    </svg>
  );
}
