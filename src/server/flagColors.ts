import fs from 'node:fs';
import path from 'node:path';

export interface FlagColorSwatch {
  nameIt: string;
  nameEn: string;
  hex: string;
}

const NAMED_COLORS: Record<string, [number, number, number]> = {
  white: [255, 255, 255],
  black: [0, 0, 0],
  red: [220, 38, 38],
  green: [22, 163, 74],
  blue: [37, 99, 235],
  yellow: [250, 204, 21],
  gold: [245, 190, 25],
  orange: [249, 115, 22],
  navy: [20, 40, 100],
  crimson: [200, 20, 40],
};

function parseColor(raw: string): [number, number, number] | null {
  const c = raw.trim().toLowerCase();
  if (!c || c === 'none' || c === 'transparent') return null;
  if (NAMED_COLORS[c]) return NAMED_COLORS[c];
  if (c.startsWith('#')) {
    const h = c.slice(1);
    if (h.length === 3) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    if (h.length === 6) {
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
  }
  return null;
}

function classifyRgb(r: number, g: number, b: number): FlagColorSwatch | null {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (l > 0.88 && s < 0.25) return { nameIt: 'Bianco', nameEn: 'White', hex: '#f1f5f9' };
  if (l < 0.16 && s < 0.3) return { nameIt: 'Nero', nameEn: 'Black', hex: '#1e293b' };
  if (s < 0.15) return null; // ignore tiny grey outline details

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  if (h < 18 || h >= 335) return { nameIt: 'Rosso', nameEn: 'Red', hex: '#ef4444' };
  if (h < 40) return { nameIt: 'Arancione', nameEn: 'Orange', hex: '#f97316' };
  if (h < 68) return { nameIt: 'Giallo / Oro', nameEn: 'Yellow / Gold', hex: '#eab308' };
  if (h < 165) return { nameIt: 'Verde', nameEn: 'Green', hex: '#22c55e' };
  if (h < 208) return { nameIt: 'Azzurro', nameEn: 'Light Blue', hex: '#38bdf8' };
  if (h < 268) return { nameIt: 'Blu', nameEn: 'Blue', hex: '#2563eb' };
  return { nameIt: 'Rosso', nameEn: 'Red', hex: '#ef4444' };
}

export function getFlagColorSwatches(iso3: string): FlagColorSwatch[] {
  const svgPath = path.join(process.cwd(), 'public/flags', `${iso3}.svg`);
  if (!fs.existsSync(svgPath)) return [];
  const content = fs.readFileSync(svgPath, 'utf8');

  const counts = new Map<string, { swatch: FlagColorSwatch; count: number }>();
  const matches = [...content.matchAll(/(?:fill|stroke)\s*=\s*"([^"]+)"|fill\s*:\s*([^;"]+)/gi)];

  for (const m of matches) {
    const raw = m[1] || m[2] || '';
    const rgb = parseColor(raw);
    if (!rgb) continue;
    const cls = classifyRgb(rgb[0], rgb[1], rgb[2]);
    if (!cls) continue;
    const prev = counts.get(cls.nameIt);
    if (prev) prev.count += 1;
    else counts.set(cls.nameIt, { swatch: cls, count: 1 });
  }

  // Keep dominant families (at most 5) and sort alphabetically so pattern/stripe order is never leaked
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((x) => x.swatch)
    .sort((a, b) => a.nameIt.localeCompare(b.nameIt, 'it'));
}
