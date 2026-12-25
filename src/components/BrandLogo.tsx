import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

/**
 * Custom mechanical-engineering "AR" monogram:
 * - Chamfered A-truss & central bearing spine (A)
 * - 5-tooth CNC involute half-gear bowl + angled connecting-rod leg (R)
 * - Concentric pivot bearing & forged molten piston crossbar
 */
export function BrandLogo({ size = 26, className, glow = true }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const steelId = `ar-steel-${uid}`;
  const forgeId = `ar-forge-${uid}`;
  const barId = `ar-bar-${uid}`;
  const glowId = `ar-glow-${uid}`;
  const maskId = `ar-mask-${uid}`;

  return (
    <svg
      className={className ? `brand-logo ${className}` : 'brand-logo'}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={steelId} x1="16" y1="16" x2="112" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4f3ef" />
          <stop offset="65%" stopColor="#dfe2ea" />
          <stop offset="100%" stopColor="#a2a9bb" />
        </linearGradient>
        <linearGradient id={forgeId} x1="62" y1="10" x2="104" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff0ad" />
          <stop offset="34%" stopColor="#ffb800" />
          <stop offset="100%" stopColor="#ff4d1a" />
        </linearGradient>
        <linearGradient id={barId} x1="30" y1="74" x2="58" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff4d1a" />
          <stop offset="100%" stopColor="#ffb800" />
        </linearGradient>
        {glow && (
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.1" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
        <mask id={maskId}>
          <rect width="128" height="128" fill="#fff" />
          <circle cx="62.5" cy="48" r="12.2" fill="#000" />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <path
          d="M 63.55,18.02 L 69.15,18.75 L 74.52,11.43 L 81.63,14.59 L 79.79,23.49 L 82.1,25.29 L 90.29,21.35 L 95.08,27.48 L 89.28,34.47 L 90.47,37.15 L 99.55,37.52 L 100.9,45.18 L 92.49,48.63 L 92.29,51.55 L 100.13,56.14 L 97.73,63.54 L 88.69,62.64 L 87.13,65.12 L 91.91,72.85 L 86.31,78.26 L 78.75,73.22 L 76.58,74.49 L 69.78 61.69 A 15.5 15.5 0 0 0 63.04 32.51 Z"
          fill={`url(#${forgeId})`}
          filter={glow ? `url(#${glowId})` : undefined}
        />
        <polygon points="44.30,74 57,74 57,86 39.61,86" fill={`url(#${barId})`} />
        <rect x="56" y="16" width="13" height="92" fill="#f4f3ef" />
        <polygon points="56,16 69,16 33,108 16,108" fill={`url(#${steelId})`} />
        <polygon points="69,71 86.5,71 112,108 92.5,108" fill={`url(#${steelId})`} />
      </g>

      <circle cx="62.5" cy="48" r="8.6" stroke="#f4f3ef" strokeWidth="2.6" fill="none" />
      <circle cx="62.5" cy="48" r="3.9" fill="#ffb800" />
    </svg>
  );
}
