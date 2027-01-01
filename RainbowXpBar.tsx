import React from 'react';

interface RainbowXpBarProps {
  pct: number; // 0..100
  variant?: 'compact' | 'large';
  className?: string;
}

const BANDS = [
  { color: '#FF5CA8', r: 34, w: 4.5 },
  { color: '#FB923C', r: 29.5, w: 4.5 },
  { color: '#FACC15', r: 25, w: 4.5 },
  { color: '#34D399', r: 20.5, w: 4.5 },
  { color: '#38BDF8', r: 16, w: 4.5 },
];

export const RainbowXpBar: React.FC<RainbowXpBarProps> = ({
  pct,
  variant = 'compact',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, pct));

  if (variant === 'compact') {
    // Sleek compact arch rainbow for TopBar pill
    const cx = 44;
    const cy = 26;
    const compactBands = [
      { color: '#FF5CA8', r: 22, w: 3 },
      { color: '#FB923C', r: 19, w: 3 },
      { color: '#FACC15', r: 16, w: 3 },
      { color: '#34D399', r: 13, w: 3 },
      { color: '#38BDF8', r: 10, w: 3 },
    ];

    return (
      <svg
        viewBox="0 0 88 30"
        className={`w-[72px] md:w-[96px] h-[22px] md:h-[26px] overflow-visible ${className}`}
        fill="none"
        aria-hidden="true"
      >
        {compactBands.map((b) => {
          const arcLen = Math.PI * b.r;
          const offset = arcLen * (1 - clamped / 100);
          const d = `M ${cx - b.r} ${cy} A ${b.r} ${b.r} 0 0 1 ${cx + b.r} ${cy}`;
          return (
            <g key={b.color}>
              <path
                d={d}
                stroke="#7C4DB8"
                strokeWidth={b.w}
                strokeLinecap="round"
                opacity={0.72}
              />
              <path
                d={d}
                stroke={b.color}
                strokeWidth={b.w}
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={offset}
                opacity={clamped > 0 ? 1 : 0}
                style={{ transition: 'stroke-dashoffset 600ms ease-out, opacity 300ms ease' }}
              />
            </g>
          );
        })}
        {/* Cute mini clouds on both ends */}
        <g fill="#F8FAFC" opacity="0.95">
          <circle cx="21" cy="26" r="4.2" />
          <circle cx="25.5" cy="24.8" r="3.6" />
          <circle cx="29" cy="26.5" r="3.2" />
          <circle cx="67" cy="26" r="4.2" />
          <circle cx="62.5" cy="24.8" r="3.6" />
          <circle cx="59" cy="26.5" r="3.2" />
        </g>
      </svg>
    );
  }

  // Large celebratory rainbow for ChildProfile
  const cx = 60;
  const cy = 44;
  return (
    <svg
      viewBox="0 0 120 52"
      className={`w-full max-w-[220px] h-auto overflow-visible mx-auto ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {BANDS.map((b) => {
        const arcLen = Math.PI * b.r;
        const offset = arcLen * (1 - clamped / 100);
        const d = `M ${cx - b.r} ${cy} A ${b.r} ${b.r} 0 0 1 ${cx + b.r} ${cy}`;
        return (
          <g key={b.color}>
            <path
              d={d}
              stroke="#7C4DB8"
              strokeWidth={b.w}
              strokeLinecap="round"
              opacity={0.72}
            />
            <path
              d={d}
              stroke={b.color}
              strokeWidth={b.w}
              strokeLinecap="round"
              strokeDasharray={arcLen}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 650ms ease-out' }}
            />
          </g>
        );
      })}
      {/* Fluffy clouds at both ends */}
      <g fill="#FFFFFF" opacity="0.95">
        <circle cx="26" cy="44" r="6.5" />
        <circle cx="33" cy="42" r="5.5" />
        <circle cx="39" cy="44.5" r="5" />
        <circle cx="94" cy="44" r="6.5" />
        <circle cx="87" cy="42" r="5.5" />
        <circle cx="81" cy="44.5" r="5" />
      </g>
    </svg>
  );
};
