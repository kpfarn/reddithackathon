import type { ReactNode } from 'react';

export const Crate = ({ x }: { x: number }) => (
  <g>
    <rect
      x={x}
      y={24}
      width={14}
      height={14}
      fill="#ffe6c7"
      stroke="#123c4a"
      strokeWidth={1.5}
    />
    <path d={`M${x} 31 H${x + 14}`} stroke="#ff5a36" strokeWidth={1.5} />
    <path
      d={`M${x + 7} 24 V38`}
      stroke="#123c4a"
      strokeWidth={1}
      opacity={0.4}
    />
  </g>
);

/**
 * The canonical plane. Both the loading/splash route map and the live HUD use
 * this exact glyph so the aircraft does not change shape between screens.
 */
export const PlaneGlyph = ({ children }: { children?: ReactNode }) => (
  <>
    {children}
    <path
      d="M52 46 L38 60 L76 48 Z"
      fill="#ff5a36"
      stroke="#123c4a"
      strokeWidth={1.5}
    />
    <path
      d="M30 44 L18 50 L36 48 Z"
      fill="#ff5a36"
      stroke="#123c4a"
      strokeWidth={1.5}
    />
    <path
      d="M30 40 L22 24 L42 36 Z"
      fill="#ff5a36"
      stroke="#123c4a"
      strokeWidth={1.5}
    />
    <path
      d="M28 44 C33 37 47 35 64 38 C76 39 84 41 90 45 C94 47 96 49 94 51 C88 53 76 54 64 53 C48 52 34 50 28 47 C26 46 26 45 28 44 Z"
      fill="#fff8e6"
      stroke="#123c4a"
      strokeWidth={2}
    />
    <rect x={52} y={43} width={6} height={4} fill="#2b8cc4" />
    <rect x={64} y={43} width={6} height={4} fill="#2b8cc4" />
    <rect x={76} y={43} width={6} height={4} fill="#2b8cc4" />
  </>
);
