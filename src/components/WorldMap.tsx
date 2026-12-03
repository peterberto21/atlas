'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { LITE_BY } from '@/engine/lite';
import { COUNTRY_BY } from '@/engine/countries';
import { playClick } from '@/lib/audio';

export type CountryMapState =
  | 'start'
  | 'goal'
  | 'path'
  | 'valid'
  | 'bad'
  | 'sel'
  | 'good'
  | 'dim'
  | 'reveal';

interface WorldMapProps {
  countryStates?: Record<string, CountryMapState>;
  pulseCodes?: string[];
  focusCodes?: string[];
  routeCodes?: string[];
  onCountryClick?: (code: string) => void;
  showLabels?: boolean;
  height?: number;
  lang?: 'it' | 'en';
  interactive?: boolean;
}

const W = 960;
const H = 480;

let cachedWorldPromise: Promise<Feature<Geometry, { n?: string }>[]> | null = null;

function loadWorldFeatures() {
  if (!cachedWorldPromise) {
    cachedWorldPromise = fetch('/data/world.json')
      .then((r) => r.json())
      .then((topo) => {
        const fc = topojson.feature(topo, topo.objects.countries) as unknown as FeatureCollection<
          Geometry,
          { n?: string }
        >;
        return fc.features;
      });
  }
  return cachedWorldPromise;
}

export function WorldMap({
  countryStates = {},
  pulseCodes = [],
  focusCodes = [],
  routeCodes = [],
  onCountryClick,
  showLabels = true,
  height = 420,
  lang = 'it',
  interactive = true,
}: WorldMapProps) {
  const [features, setFeatures] = useState<Feature<Geometry, { n?: string }>[]>([]);
  const [hoverCode, setHoverCode] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; px: number; py: number; moved: boolean }>({
    active: false,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
    moved: false,
  });

  useEffect(() => {
    loadWorldFeatures().then(setFeatures).catch(() => {});
  }, []);

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(172)
        .translate([W / 2, H / 2 + 12]),
    [],
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const rendered = useMemo(() => {
    return features.map((f) => {
      const id = String(f.id ?? f.properties?.n ?? '');
      const isNonSovereign = id.startsWith('x-');
      const d = pathGenerator(f) || '';
      const centroid = pathGenerator.centroid(f);
      return { id, isNonSovereign, d, centroid };
    });
  }, [features, pathGenerator]);

  const centroidMap = useMemo(() => {
    const m: Record<string, [number, number]> = {};
    for (const r of rendered) {
      if (!Number.isNaN(r.centroid[0]) && !Number.isNaN(r.centroid[1])) {
        m[r.id] = r.centroid;
      }
    }
    return m;
  }, [rendered]);

  // Auto-fit view to focusCodes whenever focusCodes change
  const focusKey = focusCodes.join(',');
  useEffect(() => {
    if (!focusCodes.length || !rendered.length) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const focusFeatures = features.filter((f) => focusCodes.includes(String(f.id ?? '')));
    if (!focusFeatures.length) return;
    let minX = W,
      minY = H,
      maxX = 0,
      maxY = 0;
    for (const f of focusFeatures) {
      const [[x0, y0], [x1, y1]] = pathGenerator.bounds(f);
      if (Number.isFinite(x0)) minX = Math.min(minX, x0);
      if (Number.isFinite(y0)) minY = Math.min(minY, y0);
      if (Number.isFinite(x1)) maxX = Math.max(maxX, x1);
      if (Number.isFinite(y1)) maxY = Math.max(maxY, y1);
    }
    const bw = Math.max(32, maxX - minX);
    const bh = Math.max(24, maxY - minY);
    const nextZoom = Math.max(1.15, Math.min(5.5, Math.min((W * 0.72) / bw, (H * 0.72) / bh)));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setZoom(nextZoom);
    setPan({ x: W / 2 - cx * nextZoom, y: H / 2 - cy * nextZoom });
  }, [focusKey, rendered.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetView = () => {
    playClick();
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const adjustZoom = (factor: number, anchorX = W / 2, anchorY = H / 2, silent = false) => {
    if (!silent) playClick();
    setZoom((z) => {
      const next = Math.max(1, Math.min(8, z * factor));
      const ratio = next / z;
      setPan((p) => ({
        x: anchorX - (anchorX - p.x) * ratio,
        y: anchorY - (anchorY - p.y) * ratio,
      }));
      return next;
    });
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !interactive) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      const scale = Math.min(rect.width / W, rect.height / H) || 1;
      const offsetX = (rect.width - W * scale) / 2;
      const offsetY = (rect.height - H * scale) / 2;
      const svgX = Math.max(0, Math.min(W, (e.clientX - rect.left - offsetX) / scale));
      const svgY = Math.max(0, Math.min(H, (e.clientY - rect.top - offsetY) / scale));
      const clampedDelta = Math.max(-90, Math.min(90, e.deltaY));
      const factor = Math.exp(-clampedDelta * 0.0045);
      adjustZoom(factor, svgX, svgY, true);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [interactive]);

  const routePoints = useMemo(() => {
    const pts: [number, number][] = [];
    for (const c of routeCodes) {
      const country = COUNTRY_BY[c];
      const projected = country ? projection([country.lng, country.lat]) : null;
      const pt = projected ?? centroidMap[c];
      if (pt) pts.push(pt);
    }
    return pts;
  }, [routeCodes, centroidMap, projection]);

  const pulseSet = useMemo(() => new Set(pulseCodes), [pulseCodes]);

  const isClickable = Boolean(onCountryClick);

  useEffect(() => {
    if (!showLabels) setHoverCode(null);
  }, [showLabels]);

  const hoverName = hoverCode && showLabels ? (lang === 'it' ? LITE_BY[hoverCode]?.it : LITE_BY[hoverCode]?.en) : null;

  return (
    <div
      ref={containerRef}
      data-zoom={zoom.toFixed(2)}
      className="map-wrap px-panel flat w-full select-none h-[230px] sm:h-[340px] md:h-[400px]"
      style={height !== 400 ? { maxHeight: height } : undefined}
      onPointerDown={(e) => {
        if (!interactive) return;
        dragRef.current = {
          active: true,
          sx: e.clientX,
          sy: e.clientY,
          px: pan.x,
          py: pan.y,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setHoverPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.sx;
        const dy = e.clientY - dragRef.current.sy;
        if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
        const scaleX = W / rect.width;
        const scaleY = H / rect.height;
        setPan({
          x: dragRef.current.px + dx * scaleX,
          y: dragRef.current.py + dy * scaleY,
        });
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
        setHoverCode(null);
      }}
    >
      <div className="map-ocean-dither" />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full h-full max-w-full relative z-10"
        preserveAspectRatio="xMidYMid meet"
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Subtle graticule lines */}
          <line x1={0} y1={H / 2 + 12} x2={W} y2={H / 2 + 12} stroke="rgba(98,185,232,0.12)" strokeDasharray="4 4" strokeWidth={0.7 / zoom} />
          <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="rgba(98,185,232,0.12)" strokeDasharray="4 4" strokeWidth={0.7 / zoom} />

          {rendered.map((item) => {
            if (!item.d) return null;
            if (item.isNonSovereign) {
              return <path key={item.id} d={item.d} className="cn x" />;
            }
            const state = countryStates[item.id];
            const cls = [
              'cn',
              isClickable ? 'clickable' : '',
              state,
              pulseSet.has(item.id) ? 'pulse' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <path
                key={item.id}
                d={item.d}
                className={cls}
                onMouseEnter={showLabels ? () => setHoverCode(item.id) : undefined}
                onClick={
                  isClickable
                    ? () => {
                        if (dragRef.current.moved || !onCountryClick) return;
                        onCountryClick(item.id);
                      }
                    : undefined
                }
              />
            );
          })}

          {/* Microstate helper dots when zoomed or active */}
          {rendered
            .filter((r) => !r.isNonSovereign && LITE_BY[r.id]?.micro && centroidMap[r.id])
            .map((r) => {
              const [cx, cy] = centroidMap[r.id];
              const state = countryStates[r.id];
              if (!state && zoom < 1.8) return null;
              const fill =
                state === 'start'
                  ? 'var(--good)'
                  : state === 'goal'
                    ? 'var(--bad)'
                    : state === 'path' || state === 'reveal'
                      ? 'var(--sand)'
                      : state === 'valid' || state === 'sel'
                        ? 'var(--sky)'
                        : 'var(--land-hi)';
              return (
                <circle
                  key={`mk-${r.id}`}
                  cx={cx}
                  cy={cy}
                  r={Math.max(2.2, 4.2 / zoom)}
                  fill={fill}
                  stroke="#0b0e13"
                  strokeWidth={1 / zoom}
                  className={isClickable ? 'cursor-pointer' : undefined}
                  onMouseEnter={showLabels ? () => setHoverCode(r.id) : undefined}
                  onClick={
                    isClickable
                      ? () => {
                          if (dragRef.current.moved || !onCountryClick) return;
                          onCountryClick(r.id);
                        }
                      : undefined
                  }
                />
              );
            })}

          {/* Animated route line in Borderlink */}
          {routePoints.length >= 2 && (
            <>
              <polyline
                fill="none"
                stroke="#0b0e13"
                strokeWidth={4 / zoom}
                strokeLinecap="square"
                points={routePoints.map((p) => p.join(',')).join(' ')}
                opacity={0.6}
              />
              <polyline
                fill="none"
                stroke="var(--sand)"
                strokeWidth={2 / zoom}
                strokeDasharray={`${5 / zoom} ${3 / zoom}`}
                points={routePoints.map((p) => p.join(',')).join(' ')}
              />
            </>
          )}
        </g>
      </svg>

      {/* Hover Tooltip */}
      {hoverName && (
        <div
          className="pointer-events-none absolute z-20 px-2.5 py-1 bg-[var(--bg)] border border-[var(--sand)] text-xs font-pixel text-[var(--sand)] shadow-lg whitespace-nowrap"
          style={{
            left: Math.min(hoverPos.x + 12, 520),
            top: Math.max(8, hoverPos.y - 28),
          }}
        >
          {hoverName}
        </div>
      )}

      {/* Zoom Controls */}
      {interactive && (
        <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1">
          <button
            type="button"
            onClick={() => adjustZoom(1.35)}
            className="w-8 h-8 bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--sand)] font-pixel font-bold cursor-pointer"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(0.75)}
            className="w-8 h-8 bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--sand)] font-pixel font-bold cursor-pointer"
            aria-label="Zoom out"
          >
            -
          </button>
          <button
            type="button"
            onClick={resetView}
            className="px-2 h-8 bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--sand)] font-micro text-[8px] cursor-pointer"
          >
            FIT
          </button>
        </div>
      )}
    </div>
  );
}
