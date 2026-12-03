import {
  ADJ,
  areAdjacent,
  bestNext,
  countShortestPaths,
  distancesFrom,
  nodesOnShortestPaths,
  shortestDistance,
  shortestPaths,
} from './graph';
import { COUNTRY_BY, COUNTRIES } from './countries';
import type { Difficulty } from '@/lib/progression';

export interface BorderlinkPuzzle {
  id: string;
  start: string;
  end: string;
  optimalSteps: number; // number of intermediate+end edges = distance
  shortestPathCount: number;
  sampleOptimalPath: string[]; // inclusive [start, ..., end]
  difficulty: Difficulty;
}

const CURATED_PAIRS: Record<Difficulty, [string, string][]> = {
  easy: [
    ['PRT', 'DEU'],
    ['ITA', 'NLD'],
    ['ESP', 'ITA'],
    ['FRA', 'POL'],
    ['BEL', 'AUT'],
    ['BRA', 'ARG'],
    ['MEX', 'GTM'],
    ['IND', 'THA'],
    ['KEN', 'ZMB'],
    ['NOR', 'RUS'],
  ],
  medium: [
    ['PRT', 'POL'],
    ['ESP', 'GRC'],
    ['FRA', 'ROU'],
    ['ITA', 'SWE'],
    ['DEU', 'TUR'],
    ['COL', 'URY'],
    ['MAR', 'EGY'],
    ['PAK', 'VNM'],
    ['ZAF', 'KEN'],
    ['GHA', 'NGA'],
  ],
  hard: [
    ['PRT', 'TUR'],
    ['ESP', 'FIN'],
    ['FRA', 'EGY'],
    ['NLD', 'IRN'],
    ['BEL', 'IND'],
    ['SEN', 'EGY'],
    ['NAM', 'ETH'],
    ['CHL', 'GUY'],
    ['MYS', 'JOR'],
    ['UZB', 'MMR'],
  ],
  expert: ([
    ['PRT', 'IND'],
    ['ESP', 'THA'],
    ['NOR', 'EGY'],
    ['ITA', 'SEN'],
    ['DEU', 'ZAF'],
    ['FRA', 'KEN'],
    ['POL', 'MYS'],
    ['GTM', 'ARG'],
    ['BGD', 'PRT'],
  ] as [string, string][]).filter(([a, b]) => shortestDistance(a, b) > 0),
  impossible: ([
    ['PRT', 'MYS'],
    ['ESP', 'ZAF'],
    ['NOR', 'LSO'],
    ['CAN', 'PAN'],
    ['CAN', 'COL'],
    ['LSO', 'KHM'],
    ['GMB', 'SGP'],
    ['LUX', 'VNM'],
    ['SMR', 'ZAF'],
    ['VAT', 'IND'],
  ] as [string, string][]).filter(([a, b]) => shortestDistance(a, b) > 0),
};

const DIST_RANGE: Record<Difficulty, [number, number]> = {
  easy: [2, 3],
  medium: [4, 5],
  hard: [6, 8],
  expert: [9, 12],
  impossible: [13, 25],
};

function seededIndex(seedStr: string, max: number): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % max;
}

export function buildBorderlinkPuzzle(start: string, end: string, difficulty: Difficulty, idOverride?: string): BorderlinkPuzzle | null {
  if (!COUNTRY_BY[start] || !COUNTRY_BY[end] || start === end) return null;
  const dist = shortestDistance(start, end);
  if (dist <= 0) return null;
  const paths = shortestPaths(start, end, 1);
  if (!paths.length) return null;
  return {
    id: idOverride ?? `bl:${start}-${end}`,
    start,
    end,
    optimalSteps: dist,
    shortestPathCount: countShortestPaths(start, end),
    sampleOptimalPath: paths[0],
    difficulty,
  };
}

/**
 * Generates or selects a verified Borderlink puzzle for a given difficulty.
 * Uses curated pairs plus graph-searched pairs from the 153-node Afro-Eurasia/Americas components.
 */
export function pickBorderlinkPuzzle(difficulty: Difficulty, seed?: string, specificPair?: string): BorderlinkPuzzle {
  if (specificPair) {
    const clean = specificPair.replace(/^bl:/, '');
    const [s, e] = clean.split('-');
    const built = buildBorderlinkPuzzle(s, e, difficulty, `bl:${s}-${e}`);
    if (built) return built;
  }

  const curated = CURATED_PAIRS[difficulty].filter(([a, b]) => {
    const d = shortestDistance(a, b);
    const [minD, maxD] = DIST_RANGE[difficulty];
    return d >= minD && d <= maxD;
  });

  // Build additional valid pairs from graph when seed is provided
  const [minD, maxD] = DIST_RANGE[difficulty];
  const dynamicPool: [string, string][] = [...curated];

  const candidates = COUNTRIES.filter((c) => !c.microstate && (ADJ[c.code]?.length ?? 0) > 0).map((c) => c.code);
  const effectiveSeed = seed || `${difficulty}-${Math.random()}`;
  const startIdx = seededIndex(effectiveSeed + ':pick', candidates.length);

  const isAmericas = (code: string) => {
    const c = COUNTRY_BY[code]?.continent;
    return c === 'North America' || c === 'South America';
  };

  for (let offset = 0; offset < 18 && dynamicPool.length < 24; offset++) {
    const a = candidates[(startIdx + offset * 7) % candidates.length];
    const dists = distancesFrom(a);
    for (const b of candidates) {
      if (a === b) continue;
      if (isAmericas(a) !== isAmericas(b)) continue;
      const d = dists[b];
      if (d != null && d >= minD && d <= maxD) {
        dynamicPool.push([a, b]);
        if (dynamicPool.length >= 24) break;
      }
    }
  }

  const chosen = dynamicPool[seededIndex(effectiveSeed, dynamicPool.length)] ?? ['PRT', 'POL'];
  return buildBorderlinkPuzzle(chosen[0], chosen[1], difficulty)!;
}

export function validateBorderlinkStep(params: {
  currentPath: string[]; // starts with [start, ...]
  candidateCode: string;
  targetCode: string;
}): {
  ok: boolean;
  reason?: 'invalid_country' | 'duplicate' | 'not_neighbor';
  reachedTarget?: boolean;
  onShortestPath?: boolean;
} {
  const { currentPath, candidateCode, targetCode } = params;
  if (!COUNTRY_BY[candidateCode]) {
    return { ok: false, reason: 'invalid_country' };
  }
  if (currentPath.includes(candidateCode)) {
    return { ok: false, reason: 'duplicate' };
  }
  const last = currentPath[currentPath.length - 1];
  if (!areAdjacent(last, candidateCode)) {
    return { ok: false, reason: 'not_neighbor' };
  }
  const reachedTarget = candidateCode === targetCode;
  const optimalSet = nodesOnShortestPaths(last, targetCode);
  return {
    ok: true,
    reachedTarget,
    onShortestPath: optimalSet.has(candidateCode),
  };
}

export function getBorderlinkHint(currentPath: string[], targetCode: string): string | null {
  const last = currentPath[currentPath.length - 1];
  const used = new Set(currentPath);
  return bestNext(last, targetCode, used) ?? bestNext(last, targetCode, new Set([last]));
}

export function scoreBorderlink(params: {
  start: string;
  end: string;
  finalPath: string[]; // [start, ...steps, end]
  wrongAttempts: number;
  hintsUsed: number;
  timeMs: number;
  gaveUp?: boolean;
}): {
  score: number;
  maxScore: number;
  accuracy: number;
  optimalSteps: number;
  usedSteps: number;
  isOptimal: boolean;
} {
  const optimalSteps = Math.max(1, shortestDistance(params.start, params.end));
  const usedSteps = Math.max(1, params.finalPath.length - 1);
  if (params.gaveUp || params.finalPath[params.finalPath.length - 1] !== params.end) {
    return {
      score: 0,
      maxScore: 1000,
      accuracy: 0,
      optimalSteps,
      usedSteps,
      isOptimal: false,
    };
  }

  const extraSteps = Math.max(0, usedSteps - optimalSteps);
  const efficiencyRatio = Math.min(1, optimalSteps / usedSteps);
  let score = Math.round(850 * efficiencyRatio + 150);
  score -= extraSteps * 35;
  score -= params.wrongAttempts * 55;
  score -= params.hintsUsed * 120;
  // Gentle speed polish (up to +40 if under 45s)
  if (params.timeMs < 45_000 && extraSteps === 0 && params.hintsUsed === 0) {
    score = Math.min(1000, score + 25);
  }
  score = Math.max(120, Math.min(1000, score));

  const accuracy = Math.max(
    0,
    Math.min(100, Math.round((optimalSteps / (usedSteps + params.wrongAttempts * 0.6)) * 100)),
  );

  return {
    score,
    maxScore: 1000,
    accuracy,
    optimalSteps,
    usedSteps,
    isOptimal: extraSteps === 0 && params.wrongAttempts === 0 && params.hintsUsed === 0,
  };
}

export function verifyFullBorderlinkPath(start: string, end: string, fullPath: string[]): boolean {
  if (fullPath.length < 2) return false;
  if (fullPath[0] !== start || fullPath[fullPath.length - 1] !== end) return false;
  const seen = new Set<string>([start]);
  for (let i = 1; i < fullPath.length; i++) {
    const prev = fullPath[i - 1];
    const cur = fullPath[i];
    if (seen.has(cur) || !areAdjacent(prev, cur)) return false;
    seen.add(cur);
  }
  return true;
}
