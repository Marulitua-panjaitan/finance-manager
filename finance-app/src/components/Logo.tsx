export default function Logo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="0.5" y="0.5" width="39" height="39" rx="9" fill="#161B22" stroke="#2A313C" />
      <text
        x="20"
        y="24.5"
        textAnchor="middle"
        fontFamily="var(--font-display), 'Poppins', sans-serif"
        fontWeight="700"
        fontSize="15.5"
        letterSpacing="0.5"
        fill="#C08A3E"
      >
        DG
      </text>
      {/* accent tick — echoes the gauge motif used elsewhere in the app */}
      <rect x="13" y="29" width="14" height="2" rx="1" fill="#C08A3E" opacity="0.55" />
      <circle cx="30.5" cy="9.5" r="2.1" fill="#4E9A6B" />
    </svg>
  );
}