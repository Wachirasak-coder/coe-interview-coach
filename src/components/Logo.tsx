/** App logo: a microphone with a lightning bolt inside. Colours follow the current look. */
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="COE Interview Coach">
      <rect width="32" height="32" rx="9" fill="var(--logo-bg)" />
      <rect x="11.5" y="5" width="9" height="14" rx="4.5" fill="none" stroke="var(--logo-fg)" strokeWidth="2" />
      <path d="M8 15a8 8 0 0 0 16 0M16 23v4M12 27h8" fill="none" stroke="var(--logo-fg)" strokeWidth="2" strokeLinecap="round" />
      <path d="M17.2 7.5l-3 5h3.2l-2.4 4.2" fill="none" stroke="var(--logo-bolt)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
