import lite from '@/data/generated/lite.json';

export interface LiteCountry {
  code: string;
  it: string;
  en: string;
  aliases: string[];
  continent: string;
  borders: string[];
  micro: boolean;
  status: 0 | 1 | 2; // 0 UN member, 1 disputed recognition, 2 observer state
}

type Raw = { c: string; it: string; en: string; a: string[]; k: string; b: string[]; m: number; s: number };

export const LITE: LiteCountry[] = (lite as Raw[]).map((r) => ({
  code: r.c, it: r.it, en: r.en, aliases: r.a, continent: r.k, borders: r.b, micro: !!r.m, status: r.s as 0 | 1 | 2,
}));
export const LITE_BY: Record<string, LiteCountry> = Object.fromEntries(LITE.map((c) => [c.code, c]));
export const CODES = LITE.map((c) => c.code);

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

const aliasIndex = new Map<string, Set<string>>();
for (const c of LITE) {
  for (const a of new Set([normalize(c.it), normalize(c.en), ...c.aliases])) {
    if (!a) continue;
    if (!aliasIndex.has(a)) aliasIndex.set(a, new Set());
    aliasIndex.get(a)!.add(c.code);
  }
}

/** Exact resolution of a typed name to one country (any language variant). Ambiguous or unknown => null. */
export function resolveName(input: string): string | null {
  const n = normalize(input);
  if (!n) return null;
  const hit = aliasIndex.get(n);
  if (hit && hit.size === 1) return [...hit][0];
  return null;
}

function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Ranked autocomplete suggestions. */
export function suggest(input: string, exclude?: Set<string>, limit = 7): LiteCountry[] {
  const n = normalize(input);
  if (!n) return [];
  const scored: { c: LiteCountry; s: number }[] = [];
  for (const c of LITE) {
    if (exclude?.has(c.code)) continue;
    const names = [normalize(c.it), normalize(c.en), ...c.aliases];
    let best = 99;
    for (const nm of names) {
      let s = 99;
      if (nm === n) s = 0;
      else if (nm.startsWith(n)) s = 1;
      else if (nm.split(' ').some((w) => w.startsWith(n))) s = 2;
      else if (n.length >= 3 && nm.includes(n)) s = 3;
      else if (n.length >= 4) {
        const d = lev(nm.slice(0, n.length + 1), n, 2);
        const d2 = lev(nm, n, 2);
        if (Math.min(d, d2) <= (n.length >= 6 ? 2 : 1)) s = 4 + Math.min(d, d2);
      }
      if (s < best) best = s;
    }
    if (best < 99) scored.push({ c, s: best });
  }
  scored.sort((a, b) => a.s - b.s || a.c.it.localeCompare(b.c.it, 'it'));
  return scored.slice(0, limit).map((x) => x.c);
}

export const flagUrl = (code: string) => `/flags/${code}.svg`;
export const nameOf = (code: string) => LITE_BY[code]?.it ?? code;
