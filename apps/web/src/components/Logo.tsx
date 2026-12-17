/** The AirLab mark: an A whose right leg ends in a pendulum bob. Drawn from the team's logo file. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill="#2748a7" />
      <path
        d="M117 382 246 126l104 196M188 274c46 22 92 22 118 0"
        fill="none"
        stroke="#ffffff"
        strokeWidth="38"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="362" cy="350" r="52" fill="#ffffff" />
    </svg>
  );
}
