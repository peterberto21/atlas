'use client';

import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

const COLORS = ['#e6c47a', '#9bd65c', '#62b9e8', '#ef6f61', '#f6e29a'];

export function ParticleBurst({ trigger }: { trigger: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!trigger) return;
    if (document.documentElement.dataset.anim === '0') return;
    const batch: Particle[] = Array.from({ length: 24 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const spd = 40 + Math.random() * 90;
      return {
        id: i,
        x: Math.cos(ang) * spd,
        y: Math.sin(ang) * spd - 20,
        vx: 0,
        vy: 0,
        color: COLORS[i % COLORS.length],
        size: i % 3 === 0 ? 8 : 6,
      };
    });
    setParticles(batch);
    const t = setTimeout(() => setParticles([]), 900);
    return () => clearTimeout(t);
  }, [trigger]);

  if (!particles.length) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute transition-all duration-700 ease-out"
          style={{
            width: p.size,
            height: p.size,
            background: p.color,
            transform: `translate(${p.x}px, ${p.y}px)`,
            opacity: 0,
            animation: 'pop .85s steps(8) forwards',
          }}
        />
      ))}
    </div>
  );
}
