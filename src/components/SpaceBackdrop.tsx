'use client';

import React, { useEffect, useRef } from 'react';

type RGB = readonly [number, number, number];

// 4x4 ordered Bayer dithering matrix normalized [0..15]
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function getThemeSpacePalette(theme: string | undefined): {
  voidPal: readonly RGB[];
} {
  switch (theme) {
    case 'sunset':
      return {
        voidPal: [
          [11, 7, 12],
          [19, 11, 20],
          [32, 17, 30],
          [48, 25, 42],
          [66, 35, 52],
        ],
      };
    case 'forest':
      return {
        voidPal: [
          [5, 11, 9],
          [8, 18, 15],
          [13, 29, 24],
          [19, 44, 36],
          [28, 62, 50],
        ],
      };
    case 'gameboy':
      return {
        voidPal: [
          [7, 15, 7],
          [11, 24, 11],
          [17, 37, 17],
          [24, 52, 22],
          [35, 70, 30],
        ],
      };
    case 'paper':
      return {
        voidPal: [
          [12, 12, 10],
          [18, 17, 15],
          [26, 25, 22],
          [37, 35, 29],
          [50, 46, 36],
        ],
      };
    default:
      return {
        voidPal: [
          [4, 8, 15],
          [7, 13, 24],
          [11, 22, 38],
          [16, 34, 58],
          [24, 50, 82],
        ],
      };
  }
}

interface StarSpec {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  kind: 'dot' | 'bright' | 'cross';
  tint: string;
}

function buildStars(count: number, seedOffset: number): StarSpec[] {
  const tints = ['#d9dfe6', '#e6ebf0', '#62b9e8', '#e6c47a', '#9ad8f5'];
  const out: StarSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const idx = i + seedOffset;
    const a = Math.sin(idx * 17.9898 + 41.233) * 43758.5453;
    const b = Math.sin(idx * 79.9898 + 27.133) * 24634.6345;
    const nx = a - Math.floor(a);
    const ny = b - Math.floor(b);
    const kind: StarSpec['kind'] = i % 8 === 0 ? 'cross' : i % 3 === 0 ? 'bright' : 'dot';
    out.push({
      nx,
      ny,
      phase: (idx * 1.47) % (Math.PI * 2),
      speed: 0.9 + (idx % 5) * 0.28,
      kind,
      tint: tints[idx % tints.length],
    });
  }
  return out;
}

const DISTANT_STARS = buildStars(52, 0);
const FOREGROUND_STARS = buildStars(24, 300);

export function SpaceBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let gw = 400;
    let gh = 250;
    let bufH = 500;
    let vh = 900;
    let vw = 1440;
    let bgBuffer: HTMLCanvasElement | null = null;
    let palette = getThemeSpacePalette(document.documentElement.dataset.theme);

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    const buildStaticNebula = () => {
      vw = Math.max(320, window.innerWidth);
      vh = Math.max(320, window.innerHeight);
      gw = vw < 640 ? 240 : 400;
      gh = Math.max(200, Math.round(gw * (vh / vw)));
      bufH = gh * 2;
      canvas.width = gw;
      canvas.height = gh;

      palette = getThemeSpacePalette(document.documentElement.dataset.theme);

      const off = document.createElement('canvas');
      off.width = gw;
      off.height = bufH;
      const octx = off.getContext('2d');
      if (!octx) return;

      const img = octx.createImageData(gw, bufH);
      const d = img.data;
      const TAU = Math.PI * 2;

      for (let y = 0; y < bufH; y += 1) {
        const vPhase = (y / bufH) * TAU;
        for (let x = 0; x < gw; x += 1) {
          const nx = x / gw;
          const wave1 = Math.sin(nx * 6.8 + vPhase * 2) * 0.5 + 0.5;
          const wave2 = Math.cos(nx * 11.5 - vPhase * 3 + 0.8) * 0.5 + 0.5;
          const ridge = Math.sin(nx * 3.5 + Math.sin(vPhase) * 1.3);
          const neb = 0.45 * wave1 + 0.35 * wave2 + 0.2 * (1 - Math.abs(ridge));

          const edgeBoost = 0.48 + 0.56 * Math.min(1, Math.abs(nx - 0.5) * 1.9);
          const scalar = Math.max(0, Math.min(0.99, neb * edgeBoost * 0.88));

          const scaled = scalar * (palette.voidPal.length - 1);
          const baseIdx = Math.floor(scaled);
          const frac = scaled - baseIdx;
          const threshold = (BAYER4[y & 3][x & 3] + 0.5) / 16;
          const idx = Math.min(palette.voidPal.length - 1, frac > threshold ? baseIdx + 1 : baseIdx);

          const rgb = palette.voidPal[idx];
          const p = (y * gw + x) << 2;
          d[p] = rgb[0];
          d[p + 1] = rgb[1];
          d[p + 2] = rgb[2];
          d[p + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      bgBuffer = off;
    };

    const drawExplorerShip = (sx: number, sy: number, phase: number) => {
      const flicker = Math.floor(phase * 14) % 2 === 0;
      ctx.fillStyle = '#ef6f61';
      ctx.fillRect(sx - 6, sy, 2, 1);
      ctx.fillStyle = flicker ? '#f2a65a' : '#f6e29a';
      ctx.fillRect(sx - 4, sy, 2, 1);
      if (flicker) ctx.fillRect(sx - 8, sy, 1, 1);

      ctx.fillStyle = '#6e8299';
      ctx.fillRect(sx - 2, sy - 3, 2, 1);
      ctx.fillRect(sx - 1, sy - 2, 3, 1);
      ctx.fillRect(sx - 1, sy + 2, 3, 1);
      ctx.fillRect(sx - 2, sy + 3, 2, 1);
      ctx.fillStyle = '#ef6f61';
      ctx.fillRect(sx - 2, sy - 3, 1, 1);
      ctx.fillRect(sx - 2, sy + 3, 1, 1);

      ctx.fillStyle = '#d9e3ed';
      ctx.fillRect(sx - 2, sy - 1, 7, 2);
      ctx.fillRect(sx + 5, sy, 2, 1);
      ctx.fillStyle = '#9aa8b8';
      ctx.fillRect(sx - 2, sy + 1, 6, 1);
      ctx.fillStyle = '#62b9e8';
      ctx.fillRect(sx + 2, sy - 1, 2, 1);
    };

    const drawOrbitalStation = (sx: number, sy: number, phase: number) => {
      ctx.fillStyle = '#09101a';
      ctx.fillRect(sx - 6, sy - 2, 13, 5);
      ctx.fillStyle = '#e6c47a';
      ctx.fillRect(sx - 5, sy - 1, 4, 3);
      ctx.fillRect(sx + 2, sy - 1, 4, 3);
      ctx.fillStyle = '#9e7c38';
      ctx.fillRect(sx - 3, sy - 1, 1, 3);
      ctx.fillRect(sx + 4, sy - 1, 1, 3);
      ctx.fillStyle = '#eef4fa';
      ctx.fillRect(sx - 1, sy - 2, 3, 5);
      ctx.fillStyle = '#62b9e8';
      ctx.fillRect(sx, sy, 1, 1);
      ctx.fillStyle = Math.sin(phase * 4.5) > 0 ? '#ef6f61' : '#ffffff';
      ctx.fillRect(sx, sy - 3, 1, 1);
    };

    const drawVoyagerProbe = (sx: number, sy: number, phase: number) => {
      ctx.fillStyle = '#eef4fa';
      ctx.fillRect(sx, sy - 2, 1, 4);
      ctx.fillRect(sx + 1, sy - 1, 2, 2);
      ctx.fillStyle = '#9aa8b8';
      ctx.fillRect(sx - 4, sy, 4, 1);
      ctx.fillStyle = '#e6c47a';
      ctx.fillRect(sx - 1, sy + 1, 2, 2);
      ctx.fillStyle = Math.sin(phase * 7) > 0 ? '#62b9e8' : '#2c7fb0';
      ctx.fillRect(sx - 5, sy, 1, 1);
    };

    const drawPixelComet = (hx: number, hy: number, dirX: number, dirY: number, tailLen: number) => {
      for (let k = 1; k <= tailLen; k += 1) {
        const tx = Math.round(hx - dirX * k * 1.35);
        const ty = Math.round(hy - dirY * k * 1.35);
        ctx.fillStyle = k <= 3 ? '#9ad8f5' : k <= 7 ? '#62b9e8' : k <= 10 ? '#2c6a96' : '#173854';
        ctx.fillRect(tx, ty, 1, 1);

        if (k >= 2 && k <= tailLen - 3) {
          ctx.fillStyle = k <= 5 ? '#62b9e8' : '#214c70';
          ctx.fillRect(tx, ty + 1, 1, 1);
        }
        if (k % 3 === 0 && k < tailLen - 1) {
          ctx.fillStyle = '#e6c47a';
          ctx.fillRect(tx - dirX, ty - 1, 1, 1);
        }
      }

      ctx.fillStyle = '#9ad8f5';
      ctx.fillRect(hx - 1, hy, 3, 2);
      ctx.fillRect(hx, hy - 1, 2, 3);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx, hy, 2, 2);
    };

    buildStaticNebula();

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPtrX = (e.clientX / Math.max(1, vw)) * 2 - 1;
      targetPtrY = (e.clientY / Math.max(1, vh)) * 2 - 1;
    };

    const themeObs = new MutationObserver(() => {
      buildStaticNebula();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', buildStaticNebula);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let raf = 0;
    let lastTs = 0;
    let phase = 5.2; // Starts with spacecraft already mid-flight and Comet 1 entering

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);

      const noAnim =
        document.documentElement.dataset.anim === '0' ||
        (document.documentElement.dataset.anim !== '1' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      const minDelta = 34;
      if (lastTs && ts - lastTs < minDelta) return;

      const dt = lastTs ? Math.min(0.12, (ts - lastTs) / 1000) : 0.034;
      lastTs = ts;

      if (noAnim) {
        smoothScrollY = targetScrollY;
      } else {
        phase += dt;
        const diff = targetScrollY - smoothScrollY;
        smoothScrollY = Math.abs(diff) < 0.2 ? targetScrollY : smoothScrollY + diff * 0.18;
      }

      ptrX += (targetPtrX - ptrX) * 0.08;
      ptrY += (targetPtrY - ptrY) * 0.08;

      if (!bgBuffer) return;

      if (wrapRef.current) {
        wrapRef.current.dataset.scrollY = String(Math.round(smoothScrollY));
      }

      const scrollGrid = (smoothScrollY * gh) / Math.max(1, vh);

      // 1. Calm Tiled Nebula (0.025x scroll + 1px pointer parallax)
      const nebShift = ((Math.round(scrollGrid * 0.025) % bufH) + bufH) % bufH;
      const px1 = Math.round(-ptrX * 1);
      ctx.drawImage(bgBuffer, 0, nebShift, gw, bufH - nebShift, px1, 0, gw, bufH - nebShift);
      if (bufH - nebShift < gh) {
        const rem = gh - (bufH - nebShift);
        ctx.drawImage(bgBuffer, 0, 0, gw, rem, px1, bufH - nebShift, gw, rem);
      }

      // 2. Distant Starfield (0.045x scroll + 1px pointer)
      const px2 = Math.round(-ptrX * 1);
      const py2Shift = scrollGrid * 0.045 + ptrY * 1;
      for (const st of DISTANT_STARS) {
        const sx = (((Math.round(st.nx * gw) + px2) % gw) + gw) % gw;
        const sy = (((Math.round(st.ny * gh - py2Shift) % gh) + gh) % gh);
        const pulse = Math.sin(phase * st.speed + st.phase);
        ctx.fillStyle = pulse > 0.2 ? st.tint : pulse > -0.45 ? '#354f70' : '#18293f';
        ctx.fillRect(sx, sy, 1, 1);
      }

      // 3. Foreground Starfield (0.09x scroll + 3px pointer)
      const px4 = Math.round(-ptrX * 3);
      const py4Shift = scrollGrid * 0.09 + ptrY * 3;
      for (const st of FOREGROUND_STARS) {
        const sx = (((Math.round(st.nx * gw) + px4) % gw) + gw) % gw;
        const sy = (((Math.round(st.ny * gh - py4Shift) % gh) + gh) % gh);
        const pulse = Math.sin(phase * st.speed + st.phase);

        if (st.kind === 'cross') {
          ctx.fillStyle = pulse > 0 ? '#ffffff' : st.tint;
          ctx.fillRect(sx, sy, 1, 1);
          if (pulse > 0.25) {
            ctx.fillStyle = st.tint;
            ctx.fillRect(sx - 1, sy, 1, 1);
            ctx.fillRect(sx + 1, sy, 1, 1);
            ctx.fillRect(sx, sy - 1, 1, 1);
            ctx.fillRect(sx, sy + 1, 1, 1);
          }
        } else {
          ctx.fillStyle = pulse > -0.1 ? st.tint : '#4d6c91';
          ctx.fillRect(sx, sy, 1, 1);
        }
      }

      // 4. Passing Pixel Spaceships, Orbital Station, Probe & Comets
      const pxShip = Math.round(-ptrX * 2);
      const shipYScroll = scrollGrid * 0.07 + ptrY * 2;

      const tShip1 = (phase / 26) % 1;
      const ship1X = Math.round(-20 + tShip1 * (gw + 40)) + pxShip;
      const ship1Y = (((Math.round(gh * 0.28 + Math.sin(phase * 0.45) * 5 - shipYScroll) % (gh + 24)) + (gh + 24)) % (gh + 24)) - 12;
      drawExplorerShip(ship1X, ship1Y, phase);

      const tShip2 = (phase / 32 + 0.38) % 1;
      const ship2X = Math.round(gw + 20 - tShip2 * (gw + 40)) + pxShip;
      const ship2Y = (((Math.round(gh * 0.62 - Math.cos(phase * 0.35) * 6 - shipYScroll) % (gh + 24)) + (gh + 24)) % (gh + 24)) - 12;
      drawOrbitalStation(ship2X, ship2Y, phase);

      const tShip3 = (phase / 38 + 0.68) % 1;
      const ship3X = Math.round(-16 + tShip3 * (gw + 32)) + pxShip;
      const ship3Y = (((Math.round(gh * 0.86 + Math.sin(phase * 0.3) * 4 - shipYScroll) % (gh + 24)) + (gh + 24)) % (gh + 24)) - 12;
      drawVoyagerProbe(ship3X, ship3Y, phase);

      if (!noAnim) {
        // Comet 1: upper-left -> mid-right every 9s
        const c1 = (phase + 4.2) % 9.0;
        if (c1 < 2.2) {
          const t = c1 / 2.2;
          const hx = Math.round(gw * (-0.04 + t * 1.08));
          const hy = Math.round(gh * (0.14 + t * 0.34));
          drawPixelComet(hx, hy, 1, 0.55, 13);
        }

        // Comet 2: upper-right -> lower-left every 14.5s
        const c2 = (phase + 11.2) % 14.5;
        if (c2 < 2.4) {
          const t = c2 / 2.4;
          const hx = Math.round(gw * (1.04 - t * 1.08));
          const hy = Math.round(gh * (0.22 + t * 0.44));
          drawPixelComet(hx, hy, -1, 0.45, 11);
        }
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener('resize', buildStaticNebula);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="pixelated block w-full h-full" />
    </div>
  );
}
