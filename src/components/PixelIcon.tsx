'use client';

import React from 'react';
import { PALETTE, SPRITES } from './sprites';

interface PixelIconProps {
  name: string;
  size?: number;
  className?: string;
  label?: string;
}

export function PixelIcon({ name, size = 24, className = '', label }: PixelIconProps) {
  const rows = SPRITES[name] ?? SPRITES.question;
  const dim = rows.length;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${dim} ${dim}`}
      shapeRendering="crispEdges"
      className={`inline-block shrink-0 pixelated ${className}`}
      role={label ? 'img' : 'presentation'}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.map((row, y) =>
        [...row].map((ch, x) => {
          if (ch === '.') return null;
          const fill = PALETTE[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        }),
      )}
    </svg>
  );
}
