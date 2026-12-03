import { pickBorderlinkPuzzle, type BorderlinkPuzzle } from './borderlink';
import { pickDetectiveCountry, buildCluesForCountry, visualClueMetadata, type LatZone } from './detective';
import { LAB_PUZZLES } from '@/data/labPuzzles';
import { serializeLabPuzzle, type LabPuzzlePublic } from './lab';
import type { Difficulty } from '@/lib/progression';

export interface DailyBundle {
  dateKey: string; // YYYY-MM-DD (UTC)
  challengeNumber: number;
  borderlink: Omit<BorderlinkPuzzle, 'sampleOptimalPath'>;
  detective: {
    id: string;
    difficulty: Difficulty;
    targetCode: string; // kept server-side; stripped before sending to client!
    latZone: LatZone;
    latBand: string;
    cluesCount: number;
  };
  lab: LabPuzzlePublic;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function todayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isValidDateKey(dateKey: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateKey);
}

export function recentDateKeys(days = 7): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function challengeNumberForDate(dateKey: string): number {
  const epoch = Date.UTC(2026, 0, 1);
  const target = Date.parse(`${dateKey}T00:00:00Z`);
  return Math.max(1, Math.floor((target - epoch) / 86_400_000) + 1);
}

export function generateDailyChallenge(dateKey: string): DailyBundle {
  const seed = `${dateKey}:atlas-daily-v1`;
  const blDiffs: Difficulty[] = ['medium', 'hard', 'expert'];
  const detDiffs: Difficulty[] = ['medium', 'hard', 'expert'];

  const blDiff = blDiffs[hashSeed(`${seed}:bldiff`) % blDiffs.length];
  const detDiff = detDiffs[hashSeed(`${seed}:detdiff`) % detDiffs.length];

  const bl = pickBorderlinkPuzzle(blDiff, `${seed}:bl`);
  const detCountry = pickDetectiveCountry(detDiff, `${seed}:det`);
  const detClues = buildCluesForCountry(detCountry);
  const detMeta = visualClueMetadata(detCountry);

  const labIdx = hashSeed(`${seed}:lab`) % LAB_PUZZLES.length;
  const labRaw = LAB_PUZZLES[labIdx];
  const lab = serializeLabPuzzle(labRaw, `${seed}:lab-order`);

  return {
    dateKey,
    challengeNumber: challengeNumberForDate(dateKey),
    borderlink: {
      id: `daily:${dateKey}:bl:${bl.start}-${bl.end}`,
      start: bl.start,
      end: bl.end,
      optimalSteps: bl.optimalSteps,
      shortestPathCount: bl.shortestPathCount,
      difficulty: bl.difficulty,
    },
    detective: {
      id: `daily:${dateKey}:det:${detCountry.code}`,
      difficulty: detDiff,
      targetCode: detCountry.code,
      latZone: detMeta.latZone,
      latBand: detMeta.latBand,
      cluesCount: detClues.length,
    },
    lab,
  };
}
