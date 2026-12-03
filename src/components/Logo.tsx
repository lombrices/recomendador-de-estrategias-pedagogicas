export function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: "none" }}>
      <rect width="40" height="40" rx="10" fill="#1F5E57" />
      <path d="M9 13.5c3.6-1.6 7.3-1.2 11 1.2v14c-3.7-2.4-7.4-2.8-11-1.2z" fill="#FFFFFF" />
      <path d="M31 13.5c-3.6-1.6-7.3-1.2-11 1.2v14c3.7-2.4 7.4-2.8 11-1.2z" fill="#A9D0C6" />
      <circle cx="28.5" cy="8.5" r="2.5" fill="#F2C14E" />
    </svg>
  );
}
