import { LITE, LITE_BY } from './lite';

/** Land-border graph. Convention is documented in docs/GEOGRAPHY.md. */
export const ADJ: Record<string, string[]> = Object.fromEntries(LITE.map((c) => [c.code, c.borders]));

export const areAdjacent = (a: string, b: string) => !!ADJ[a]?.includes(b);

/** BFS distances from `s` restricted to `allowed` (all if omitted). */
export function distancesFrom(s: string, allowed?: Set<string>): Record<string, number> {
  const d: Record<string, number> = { [s]: 0 };
  const q = [s];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of ADJ[u]) {
      if (d[v] != null || (allowed && !allowed.has(v))) continue;
      d[v] = d[u] + 1;
      q.push(v);
    }
  }
  return d;
}

export function shortestDistance(a: string, b: string, allowed?: Set<string>): number {
  const d = distancesFrom(a, allowed);
  return d[b] ?? -1;
}

/** Number of distinct shortest paths between a and b. */
export function countShortestPaths(a: string, b: string, allowed?: Set<string>): number {
  const d = distancesFrom(a, allowed);
  if (d[b] == null) return 0;
  const cnt: Record<string, number> = { [a]: 1 };
  const order = Object.keys(d).sort((x, y) => d[x] - d[y]);
  for (const u of order) {
    if (u === a) continue;
    cnt[u] = ADJ[u].filter((v) => d[v] === d[u] - 1).reduce((s, v) => s + (cnt[v] ?? 0), 0);
  }
  return cnt[b] ?? 0;
}

/** Enumerate up to `limit` shortest paths (inclusive endpoints). */
export function shortestPaths(a: string, b: string, limit = 50, allowed?: Set<string>): string[][] {
  const d = distancesFrom(b, allowed); // distance to b
  if (d[a] == null) return [];
  const res: string[][] = [];
  const walk = (u: string, path: string[]) => {
    if (res.length >= limit) return;
    if (u === b) { res.push(path); return; }
    for (const v of [...ADJ[u]].sort()) if (d[v] === d[u] - 1) walk(v, [...path, v]);
  };
  walk(a, [a]);
  return res;
}

/** Distinct countries appearing on at least one shortest path (for scoring "alternatives"). */
export function nodesOnShortestPaths(a: string, b: string, allowed?: Set<string>): Set<string> {
  const da = distancesFrom(a, allowed);
  const db = distancesFrom(b, allowed);
  const out = new Set<string>();
  const D = da[b];
  if (D == null) return out;
  for (const c of Object.keys(da)) if (db[c] != null && da[c] + db[c] === D) out.add(c);
  return out;
}

/** Best next hop from `current` towards `target` among unused neighbours (hint). */
export function bestNext(current: string, target: string, used: Set<string>, allowed?: Set<string>): string | null {
  const d = distancesFrom(target, allowed);
  let best: string | null = null;
  for (const v of ADJ[current]) {
    if (used.has(v) || d[v] == null || (allowed && !allowed.has(v))) continue;
    if (best == null || d[v] < d[best]) best = v;
  }
  return best;
}

export function continentSet(continent: string): Set<string> {
  return new Set(LITE.filter((c) => c.continent === continent).map((c) => c.code));
}
export { LITE_BY };
