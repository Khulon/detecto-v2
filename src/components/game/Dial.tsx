/** Half-circle closeness gauge: red, yellow, green, with a white needle. */
export function Dial({ score = 7, size = 32 }: { score?: number; size?: number }) {
  const radius = size * 0.4;
  const cx = size / 2;
  const cy = size / 2 + size * 0.1;
  const stroke = size * 0.2;
  const angle = -180 + Math.max(0, Math.min(score / 10, 1)) * 180;
  const rad = (angle * Math.PI) / 180;
  const needle = radius - stroke * 0.3;
  const arc = (start: number, end: number) => {
    const a = (start * Math.PI) / 180;
    const b = (end * Math.PI) / 180;
    return `M ${cx + radius * Math.cos(a)} ${cy + radius * Math.sin(a)} A ${radius} ${radius} 0 0 1 ${cx + radius * Math.cos(b)} ${cy + radius * Math.sin(b)}`;
  };
  return (
    <svg width={size} height={size / 1.3} aria-hidden="true" style={{ display: "block" }}>
      <path d={arc(-180, -120)} stroke="#ef4444" strokeWidth={stroke} fill="none" />
      <path d={arc(-120, -60)} stroke="#facc15" strokeWidth={stroke} fill="none" />
      <path d={arc(-60, 0)} stroke="#22c55e" strokeWidth={stroke} fill="none" />
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(rad) * needle}
        y2={cy + Math.sin(rad) * needle}
        stroke="white"
        strokeWidth={size * 0.035}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={size * 0.045} fill="white" />
    </svg>
  );
}
