'use client';

import React, { useEffect, useRef } from 'react';
import { geoOrthographic, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import type { FeatureCollection, Geometry, MultiLineString } from 'geojson';

interface WorldVectorData {
  land: FeatureCollection<Geometry>;
  borders: MultiLineString;
}

let worldVectorPromise: Promise<WorldVectorData> | null = null;

function loadWorldVector(): Promise<WorldVectorData> {
  if (!worldVectorPromise) {
    worldVectorPromise = fetch('/data/world.json')
      .then((res) => res.json())
      .then((topo) => {
        const land = topojson.feature(
          topo,
          topo.objects.countries
        ) as unknown as FeatureCollection<Geometry>;
        const borders = topojson.mesh(
          topo,
          topo.objects.countries,
          (a, b) => a !== b
        ) as unknown as MultiLineString;
        return { land, borders };
      });
  }
  return worldVectorPromise;
}

type RGB = readonly [number, number, number];

// 4-band cel-shaded palettes per biome
const DEEP_OCEAN: readonly [RGB, RGB, RGB, RGB] = [
  [10, 27, 48],
  [16, 48, 78],
  [25, 78, 118],
  [36, 112, 158],
];

const COAST_OCEAN: readonly [RGB, RGB, RGB, RGB] = [
  [20, 62, 92],
  [31, 98, 134],
  [49, 144, 182],
  [84, 192, 222],
];

const GREEN_LAND: readonly [RGB, RGB, RGB, RGB] = [
  [26, 56, 32],
  [54, 108, 46],
  [92, 162, 62],
  [136, 204, 92],
];

const TAIGA_LAND: readonly [RGB, RGB, RGB, RGB] = [
  [20, 48, 34],
  [40, 88, 52],
  [68, 130, 68],
  [104, 168, 92],
];

const DESERT_LAND: readonly [RGB, RGB, RGB, RGB] = [
  [98, 70, 32],
  [156, 114, 52],
  [208, 162, 82],
  [238, 206, 126],
];

const ICE_LAND: readonly [RGB, RGB, RGB, RGB] = [
  [104, 124, 148],
  [158, 182, 206],
  [208, 224, 238],
  [236, 244, 250],
];

const CLOUD_COLOR: readonly [RGB, RGB, RGB, RGB] = [
  [100, 120, 144],
  [168, 188, 208],
  [218, 230, 240],
  [244, 248, 252],
];

const BAYER2 = [
  [-0.085, 0.035],
  [0.06, -0.04],
];

const STARS: readonly [number, number, number][] = [
  [8, 11, 0], [18, 6, 1], [110, 9, 2], [119, 18, 0], [6, 36, 2],
  [121, 38, 1], [10, 64, 1], [122, 67, 0], [7, 94, 0], [118, 96, 2],
  [14, 116, 2], [112, 118, 1], [29, 8, 0], [95, 7, 1], [28, 120, 1],
  [98, 121, 0], [4, 50, 0], [124, 52, 2], [16, 24, 1], [113, 25, 0],
  [14, 104, 0], [111, 106, 2], [44, 5, 2], [84, 5, 0], [46, 123, 0],
  [82, 122, 1], [3, 80, 1], [123, 83, 0],
];

const RAD2DEG = 180 / Math.PI;
const DEG2RAD = Math.PI / 180;
const BASE_TILT_DEG = 18;

function clampLon180(deg: number): number {
  let v = ((deg + 180) % 360 + 360) % 360 - 180;
  if (v === -180) v = 180;
  return v;
}

function isAridRegion(lat: number, lon: number): boolean {
  const n =
    Math.sin(lon * 0.13) * Math.cos(lat * 0.17) +
    0.45 * Math.cos((lon + lat * 1.4) * 0.22);
  // Sahara + Arabia
  if (lat > 13 && lat < 33 && lon > -17 && lon < 60 && n > -0.45) return true;
  // Central Asian steppe / Gobi
  if (lat > 35 && lat < 47 && lon > 54 && lon < 107 && n > -0.25) return true;
  // Australian Outback
  if (lat < -18 && lat > -32 && lon > 114 && lon < 142 && n > -0.3) return true;
  // Sonora / Mojave / Chihuahuan
  if (lat > 22 && lat < 37 && lon > -118 && lon < -102 && n > -0.15) return true;
  // Namib / Kalahari
  if (lat < -18 && lat > -30 && lon > 12 && lon < 24 && n > -0.1) return true;
  // Patagonia / Atacama
  if (lat < -19 && lat > -48 && lon > -72 && lon < -64 && n > 0.05) return true;
  return false;
}

function isCloudAt(lat: number, cloudLon: number): boolean {
  if (Math.abs(lat) > 74) return false;
  const f1 =
    Math.sin(cloudLon * 0.095 + 0.7) * Math.cos(lat * 0.13 - 0.3) +
    0.55 * Math.sin(cloudLon * 0.21 - lat * 0.16);
  const f2 = Math.cos(cloudLon * 0.16 + lat * 0.11);
  return f1 > 0.96 && f2 > -0.1;
}

export function PixelEarth({ size = 480, className = '' }: { size?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const G = 128;
    canvas.width = G;
    canvas.height = G;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = G;
    maskCanvas.height = G;
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    if (!maskCtx) return;

    const outImg = ctx.createImageData(G, G);
    const out = outImg.data;

    let worldData: WorldVectorData | null = null;
    let alive = true;
    loadWorldVector()
      .then((d) => {
        if (alive) worldData = d;
      })
      .catch(() => {});

    const cx = 63.5;
    const cy = 63.5;
    const r = 52.5;
    const rOuter = r + 1.8;

    const projection = geoOrthographic()
      .translate([cx, cy])
      .scale(r)
      .clipAngle(90)
      .precision(0.4);
    const pathGen = geoPath(projection, maskCtx);

    let raf = 0;
    let lastTs = 0;
    let rotLon = -16; // Starts centered over Europe / Africa / Mediterranean
    let phase = 0;
    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const setPx = (x: number, y: number, rgb: RGB, alpha = 255) => {
      const i = (y * G + x) << 2;
      out[i] = rgb[0];
      out[i + 1] = rgb[1];
      out[i + 2] = rgb[2];
      out[i + 3] = alpha;
    };

    const drawFrame = (ts: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(drawFrame);

      // Throttle to ~30fps so rotation feels crisply pixel-stepped and lightweight
      if (lastTs && ts - lastTs < 32) return;
      const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0.032;
      lastTs = ts;

      const noAnim =
        document.documentElement.dataset.anim === '0' ||
        (document.documentElement.dataset.anim !== '1' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (noAnim) {
        smoothScrollY = targetScrollY;
      } else {
        rotLon += dt * 9.5;
        phase += dt;
        const diff = targetScrollY - smoothScrollY;
        smoothScrollY = Math.abs(diff) < 0.2 ? targetScrollY : smoothScrollY + diff * 0.16;
      }

      const scrollLon = smoothScrollY * 0.016;
      const effectiveRotLon = rotLon + scrollLon;
      const tiltDeg = Math.max(8, BASE_TILT_DEG - Math.min(4, smoothScrollY * 0.003));
      const cosTilt = Math.cos(tiltDeg * DEG2RAD);
      const sinTilt = Math.sin(tiltDeg * DEG2RAD);

      // 1. Rasterize real Natural Earth polygons & country borders into offscreen mask
      maskCtx.clearRect(0, 0, G, G);
      let maskData: Uint8ClampedArray | null = null;
      if (worldData) {
        projection.rotate([effectiveRotLon, -tiltDeg, 0]);
        maskCtx.fillStyle = '#00ff00';
        maskCtx.beginPath();
        pathGen(worldData.land);
        maskCtx.fill();

        maskCtx.strokeStyle = '#ff0000';
        maskCtx.lineWidth = 0.85;
        maskCtx.beginPath();
        pathGen(worldData.borders);
        maskCtx.stroke();

        maskData = maskCtx.getImageData(0, 0, G, G).data;
      }

      // Clear output ImageData
      out.fill(0);

      // 2. Shade every pixel inside sphere + atmospheric rim
      for (let y = 0; y < G; y++) {
        const dy = y - cy;
        for (let x = 0; x < G; x++) {
          const dx = x - cx;
          const dist2 = dx * dx + dy * dy;
          if (dist2 > rOuter * rOuter) continue;

          const dist = Math.sqrt(dist2);
          if (dist > r) {
            // Crisp retro planet outline / top-left sunlit atmospheric halo
            const rimLight = -dx - dy;
            if (rimLight > 10) {
              setPx(x, y, dist > r + 0.9 ? [56, 134, 184] : [116, 206, 242]);
            } else if (rimLight > -20) {
              setPx(x, y, [30, 74, 110]);
            } else {
              setPx(x, y, [8, 12, 18]);
            }
            continue;
          }

          const nx = dx / r;
          const ny = dy / r;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

          // Sunlit direction from upper-left front with Bayer ordered dither at band edges
          const dither = BAYER2[y & 1][x & 1];
          const light = nx * -0.56 + ny * -0.42 + nz * 0.71 + dither;
          const band: 0 | 1 | 2 | 3 =
            light > 0.56 ? 3 : light > 0.24 ? 2 : light > -0.04 ? 1 : 0;

          // Exact rotated geographic lat/lon for biome mapping, clouds & graticule
          const vy = -ny;
          const worldY = Math.max(-1, Math.min(1, vy * cosTilt + nz * sinTilt));
          const worldZ = -vy * sinTilt + nz * cosTilt;
          const lat = Math.asin(worldY) * RAD2DEG;
          const lon = clampLon180(Math.atan2(nx, worldZ) * RAD2DEG - effectiveRotLon);

          const mIdx = (y * G + x) << 2;
          const isLand = maskData ? maskData[mIdx + 1] > 110 : false;
          const isBorder = maskData ? maskData[mIdx] > 88 : false;

          let rgb: RGB;
          if (isLand) {
            if (lat < -63 || lat > 72 || (lat > 61 && lon > -54 && lon < -20)) {
              rgb = ICE_LAND[band];
            } else if (isAridRegion(lat, lon)) {
              rgb = DESERT_LAND[band];
            } else if (lat > 52) {
              rgb = TAIGA_LAND[band];
            } else {
              rgb = GREEN_LAND[band];
            }

            if (isBorder) {
              rgb = [
                Math.max(12, Math.round(rgb[0] * 0.7)),
                Math.max(16, Math.round(rgb[1] * 0.7)),
                Math.max(18, Math.round(rgb[2] * 0.74)),
              ];
            } else if (band === 0 && Math.abs(lat) < 56) {
              // Sparse warm amber city-lights on night hemisphere
              const cityHash = Math.sin(lon * 1.9 + lat * 2.7) * Math.cos(lon * 3.1 - lat * 1.3);
              if (cityHash > 0.935) {
                rgb = [230, 196, 122];
              }
            }
          } else {
            // Detect 2px coastal turquoise shelf around landmasses
            let isCoast = false;
            if (maskData) {
              const xMin = Math.max(0, x - 2);
              const xMax = Math.min(G - 1, x + 2);
              const yMin = Math.max(0, y - 2);
              const yMax = Math.min(G - 1, y + 2);
              for (let ny2 = yMin; ny2 <= yMax && !isCoast; ny2 += 1) {
                for (let nx2 = xMin; nx2 <= xMax; nx2 += 1) {
                  if (Math.abs(nx2 - x) + Math.abs(ny2 - y) <= 2) {
                    if (maskData[((ny2 * G + nx2) << 2) + 1] > 110) {
                      isCoast = true;
                      break;
                    }
                  }
                }
              }
            }

            if (isCoast) {
              rgb = COAST_OCEAN[band];
            } else {
              const onGrat =
                Math.abs(lat) < 1.1 ||
                Math.abs(Math.abs(lat) - 30) < 1.0 ||
                Math.abs(Math.abs(lat) - 60) < 1.0 ||
                Math.abs(((lon % 30) + 30) % 30) < 1.1;
              if (onGrat && (x + y) % 2 === 0 && band > 0) {
                rgb = COAST_OCEAN[band - 1];
              } else {
                rgb = DEEP_OCEAN[band];
              }
            }
          }

          // Atmospheric limb glow on outermost sunlit land/sea ring
          if (dist > r - 1.6 && band >= 2) {
            rgb = [
              Math.min(255, Math.round(rgb[0] * 0.72 + 40)),
              Math.min(255, Math.round(rgb[1] * 0.78 + 56)),
              Math.min(255, Math.round(rgb[2] * 0.8 + 62)),
            ];
          }

          // Drifting cloud layer + 1px shadow offset
          const cloudLon = clampLon180(lon - phase * 11);
          if (isCloudAt(lat, cloudLon)) {
            rgb = CLOUD_COLOR[band];
          } else if (band >= 2 && isCloudAt(lat + 2.2, cloudLon - 2.2)) {
            rgb = [
              Math.round(rgb[0] * 0.74),
              Math.round(rgb[1] * 0.76),
              Math.round(rgb[2] * 0.82),
            ];
          }

          setPx(x, y, rgb);
        }
      }

      ctx.putImageData(outImg, 0, 0);

      // 3. Twinkling pixel stars
      STARS.forEach(([sx, sy, tint], idx) => {
        const pulse = Math.sin(phase * 2.1 + idx * 1.7);
        if (pulse < -0.55) return;
        ctx.fillStyle =
          pulse > 0.35
            ? tint === 0
              ? '#e6c47a'
              : tint === 1
                ? '#62b9e8'
                : '#e6ebf0'
            : '#2c415e';
        ctx.fillRect(sx, sy, 1, 1);
        if (pulse > 0.82 && idx % 5 === 0) {
          ctx.fillRect(sx - 1, sy, 1, 1);
          ctx.fillRect(sx + 1, sy, 1, 1);
          ctx.fillRect(sx, sy - 1, 1, 1);
          ctx.fillRect(sx, sy + 1, 1, 1);
        }
      });

      // 4. Orbiting pixel satellite (hides cleanly behind sphere)
      const orbAng = phase * 0.85;
      const orbX = cx + Math.cos(orbAng) * (r + 7.5);
      const orbY = cy + Math.sin(orbAng) * 18 - Math.cos(orbAng) * 8;
      const orbZ = Math.sin(orbAng);
      if (orbZ >= -0.05 || Math.hypot(orbX - cx, orbY - cy) > r + 2) {
        const sx = Math.round(orbX);
        const sy = Math.round(orbY);
        ctx.fillStyle = '#090e16';
        ctx.fillRect(sx - 3, sy - 1, 7, 3);
        ctx.fillStyle = '#e6c47a';
        ctx.fillRect(sx - 2, sy - 1, 2, 3);
        ctx.fillRect(sx + 1, sy - 1, 2, 3);
        ctx.fillStyle = '#62b9e8';
        ctx.fillRect(sx, sy - 1, 1, 3);
        ctx.fillStyle = Math.sin(phase * 6) > 0 ? '#e85d52' : '#eef4fa';
        ctx.fillRect(sx, sy - 2, 1, 1);
      }
    };

    raf = requestAnimationFrame(drawFrame);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Animated Pixel Earth Globe"
      className={`pixelated block w-full h-full ${className}`}
    />
  );
}
