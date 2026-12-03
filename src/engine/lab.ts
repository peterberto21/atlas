import { COUNTRY_BY, bearingDirection, haversineKm } from './countries';
import {
  LAB_PUZZLES,
  LAB_PUZZLE_BY,
  computeRankingOrder,
  type LabPuzzle,
  type LabType,
} from '@/data/labPuzzles';
import type { Difficulty } from '@/lib/progression';

export interface LabCoordClue {
  lat: number;
  lng: number;
  latLabel: string;
  lngLabel: string;
  solarUtc: string;
  hemisphereIt: string;
  hemisphereEn: string;
  crossesIt: string[];
  crossesEn: string[];
  telemetryIt: string;
  telemetryEn: string;
}

export interface LabPuzzlePublic {
  id: string;
  type: LabType;
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  conditions?: { id: string; labelIt: string; labelEn: string }[];
  options?: { code: string; nameIt: string; nameEn: string; flag: string }[];
  countries?: { code: string; nameIt: string; nameEn: string; flag: string }[];
  choices?: { id: string; labelIt: string; labelEn: string }[];
  focusCodes?: string[];
  hiddenTargetCode?: string;
  coordClue?: LabCoordClue;
  dossiers?: { slotIndex: number; clueIt: string; clueEn: string }[];
}

function seededIndex(seedStr: string, max: number): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % max;
}

/**
 * Deterministic shuffle for Stat Match dossiers keyed purely on puzzle.id
 * so GET /api/game/lab and POST /api/game/lab always share identical slot indices.
 */
function shuffledStatMatchIndices(puzzleId: string, len: number): number[] {
  const order = Array.from({ length: len }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = seededIndex(`${puzzleId}:slot:${i}`, i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((v, idx) => v === idx) && order.length > 1) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

function buildCoordClue(p: Extract<LabPuzzle, { type: 'coord_hunt' }>): LabCoordClue {
  const c = COUNTRY_BY[p.answerCode];
  const lat = c?.capital.lat ?? c?.lat ?? 0;
  const lng = c?.capital.lng ?? c?.lng ?? 0;
  const latLabel = `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lngLabel = `${Math.abs(lng).toFixed(1)}° ${lng >= 0 ? 'E' : 'W'}`;
  const utcHr = Math.round(lng / 15);
  const solarUtc = utcHr === 0 ? 'UTC±0 (solare)' : `UTC${utcHr > 0 ? `+${utcHr}` : utcHr} (solare)`;
  const hemisphereIt = `${lat >= 0 ? 'Boreale (N)' : 'Australe (S)'} · ${lng >= 0 ? 'Orientale (E)' : 'Occidentale (W)'}`;
  const hemisphereEn = `${lat >= 0 ? 'Northern (N)' : 'Southern (S)'} · ${lng >= 0 ? 'Eastern (E)' : 'Western (W)'}`;

  const crossesIt: string[] = [];
  const crossesEn: string[] = [];
  if (c?.crosses.equator) {
    crossesIt.push('Equatore');
    crossesEn.push('Equator');
  }
  if (c?.crosses.cancer) {
    crossesIt.push('Tropico del Cancro');
    crossesEn.push('Tropic of Cancer');
  }
  if (c?.crosses.capricorn) {
    crossesIt.push('Tropico del Capricorno');
    crossesEn.push('Tropic of Capricorn');
  }
  if (c?.crosses.primeMeridian) {
    crossesIt.push('Meridiano di Greenwich');
    crossesEn.push('Prime Meridian');
  }

  return {
    lat,
    lng,
    latLabel,
    lngLabel,
    solarUtc,
    hemisphereIt,
    hemisphereEn,
    crossesIt,
    crossesEn,
    telemetryIt: p.telemetryIt,
    telemetryEn: p.telemetryEn,
  };
}

export function serializeLabPuzzle(p: LabPuzzle, seed?: string): LabPuzzlePublic {
  const base = {
    id: p.id,
    type: p.type,
    difficulty: p.difficulty,
    titleIt: p.titleIt,
    titleEn: p.titleEn,
    promptIt: p.promptIt,
    promptEn: p.promptEn,
    hintIt: p.hintIt,
    hintEn: p.hintEn,
  };

  if (p.type === 'logic') {
    return {
      ...base,
      conditions: p.conditions.map((c) => ({ id: c.id, labelIt: c.labelIt, labelEn: c.labelEn })),
    };
  }

  if (p.type === 'odd') {
    return {
      ...base,
      options: p.options.map((code) => ({
        code,
        nameIt: COUNTRY_BY[code]?.name.it ?? code,
        nameEn: COUNTRY_BY[code]?.name.en ?? code,
        flag: `/flags/${code}.svg`,
      })),
    };
  }

  if (p.type === 'connection') {
    return {
      ...base,
      countries: p.countries.map((code) => ({
        code,
        nameIt: COUNTRY_BY[code]?.name.it ?? code,
        nameEn: COUNTRY_BY[code]?.name.en ?? code,
        flag: `/flags/${code}.svg`,
      })),
      choices: p.choices,
    };
  }

  if (p.type === 'map') {
    return {
      ...base,
      focusCodes: p.focusCodes,
      hiddenTargetCode: p.hiddenTargetCode,
    };
  }

  if (p.type === 'border_sieve') {
    return {
      ...base,
      countries: p.mustBorder.map((code) => ({
        code,
        nameIt: COUNTRY_BY[code]?.name.it ?? code,
        nameEn: COUNTRY_BY[code]?.name.en ?? code,
        flag: `/flags/${code}.svg`,
      })),
    };
  }

  if (p.type === 'coord_hunt') {
    return {
      ...base,
      coordClue: buildCoordClue(p),
    };
  }

  if (p.type === 'stat_match') {
    const order = shuffledStatMatchIndices(p.id, p.pairs.length);
    return {
      ...base,
      countries: p.pairs.map((pair) => ({
        code: pair.code,
        nameIt: COUNTRY_BY[pair.code]?.name.it ?? pair.code,
        nameEn: COUNTRY_BY[pair.code]?.name.en ?? pair.code,
        flag: `/flags/${pair.code}.svg`,
      })),
      dossiers: order.map((pairIdx, slotIndex) => ({
        slotIndex,
        clueIt: p.pairs[pairIdx].clueIt,
        clueEn: p.pairs[pairIdx].clueEn,
      })),
    };
  }

  // Ranking: shuffle deterministically if seed provided so answer isn't pre-sorted
  const list = [...p.countries];
  const orderSeed = seed ?? p.id;
  for (let i = list.length - 1; i > 0; i--) {
    const j = seededIndex(`${orderSeed}:${i}`, i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  const solution = computeRankingOrder(p.countries, p.metric);
  if (list.every((c, i) => c === solution[i]) && list.length > 1) {
    [list[0], list[1]] = [list[1], list[0]];
  }

  return {
    ...base,
    countries: list.map((code) => ({
      code,
      nameIt: COUNTRY_BY[code]?.name.it ?? code,
      nameEn: COUNTRY_BY[code]?.name.en ?? code,
      flag: `/flags/${code}.svg`,
    })),
  };
}

export function pickLabPuzzle(params: {
  difficulty?: Difficulty;
  type?: LabType;
  id?: string;
  seed?: string;
}): LabPuzzle {
  if (params.id && LAB_PUZZLE_BY[params.id]) {
    return LAB_PUZZLE_BY[params.id];
  }
  let pool = LAB_PUZZLES;
  if (params.difficulty) {
    const byDiff = pool.filter((p) => p.difficulty === params.difficulty);
    if (byDiff.length) pool = byDiff;
  }
  if (params.type) {
    const byType = pool.filter((p) => p.type === params.type);
    if (byType.length) pool = byType;
  }
  const s = params.seed ?? `${params.difficulty ?? 'all'}-${params.type ?? 'all'}-${Math.random()}`;
  return pool[seededIndex(s, pool.length)];
}

export function evaluateLabSubmission(params: {
  puzzleId: string;
  answer: string | string[]; // ISO3 for logic/odd/map/border_sieve/coord_hunt, choiceId for connection, ISO3[] for ranking/stat_match
  hintsUsed: number;
  attemptsUsed: number;
}): {
  correct: boolean;
  partialRatio: number;
  score: number;
  maxScore: number;
  accuracy: number;
  conditionResults?: { id: string; passed: boolean }[];
  borderChecks?: { code: string; nameIt: string; nameEn: string; passed: boolean }[];
  coordFeedback?: {
    guessCode: string;
    nameIt: string;
    nameEn: string;
    lat: number;
    lng: number;
    distanceKm: number;
    arrow: string;
    dirIt: string;
    dirEn: string;
  };
  correctAnswer: string | string[];
  explanationIt: string;
  explanationEn: string;
  guessedCodes: string[];
} {
  const puzzle = LAB_PUZZLE_BY[params.puzzleId];
  if (!puzzle) {
    throw new Error(`Unknown lab puzzle: ${params.puzzleId}`);
  }

  const maxScore = 1000;

  if (puzzle.type === 'logic') {
    const guessCode = String(params.answer);
    const guessCountry = COUNTRY_BY[guessCode];
    const conditionResults = puzzle.conditions.map((cond) => ({
      id: cond.id,
      passed: guessCountry ? cond.check(guessCountry) : false,
    }));
    const correct = guessCode === puzzle.answerCode;
    const passedCount = conditionResults.filter((r) => r.passed).length;
    const partialRatio = passedCount / puzzle.conditions.length;
    const score = correct
      ? Math.max(250, maxScore - params.attemptsUsed * 120 - params.hintsUsed * 150)
      : 0;
    const accuracy = correct
      ? Math.max(30, Math.round((1 / (1 + params.attemptsUsed * 0.45)) * 100))
      : Math.round(partialRatio * 40);
    return {
      correct,
      partialRatio,
      score,
      maxScore,
      accuracy,
      conditionResults,
      correctAnswer: puzzle.answerCode,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? [puzzle.answerCode] : [],
    };
  }

  if (puzzle.type === 'border_sieve') {
    const guessCode = String(params.answer);
    const guessCountry = COUNTRY_BY[guessCode];
    const borderChecks = puzzle.mustBorder.map((req) => ({
      code: req,
      nameIt: COUNTRY_BY[req]?.name.it ?? req,
      nameEn: COUNTRY_BY[req]?.name.en ?? req,
      passed: Boolean(guessCountry?.borders.includes(req)),
    }));
    const correct = guessCode === puzzle.answerCode;
    const passedCount = borderChecks.filter((b) => b.passed).length;
    const partialRatio = puzzle.mustBorder.length ? passedCount / puzzle.mustBorder.length : 0;
    const score = correct
      ? Math.max(250, maxScore - params.attemptsUsed * 180 - params.hintsUsed * 150)
      : 0;
    const accuracy = correct
      ? Math.max(35, Math.round((1 / (1 + params.attemptsUsed * 0.45)) * 100))
      : Math.round(partialRatio * 40);
    return {
      correct,
      partialRatio,
      score,
      maxScore,
      accuracy,
      borderChecks,
      correctAnswer: puzzle.answerCode,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? [puzzle.answerCode] : [],
    };
  }

  if (puzzle.type === 'coord_hunt') {
    const guessCode = String(params.answer);
    const guessCountry = COUNTRY_BY[guessCode];
    const targetCountry = COUNTRY_BY[puzzle.answerCode];
    const correct = guessCode === puzzle.answerCode;

    let coordFeedback:
      | {
          guessCode: string;
          nameIt: string;
          nameEn: string;
          lat: number;
          lng: number;
          distanceKm: number;
          arrow: string;
          dirIt: string;
          dirEn: string;
        }
      | undefined;

    if (guessCountry && targetCountry) {
      const gLat = guessCountry.capital.lat ?? guessCountry.lat;
      const gLng = guessCountry.capital.lng ?? guessCountry.lng;
      const tLat = targetCountry.capital.lat ?? targetCountry.lat;
      const tLng = targetCountry.capital.lng ?? targetCountry.lng;
      const distanceKm = haversineKm(gLat, gLng, tLat, tLng);
      const bIt = bearingDirection(gLat, gLng, tLat, tLng, 'it');
      const bEn = bearingDirection(gLat, gLng, tLat, tLng, 'en');
      coordFeedback = {
        guessCode,
        nameIt: guessCountry.name.it,
        nameEn: guessCountry.name.en,
        lat: gLat,
        lng: gLng,
        distanceKm,
        arrow: bIt.arrow,
        dirIt: bIt.label,
        dirEn: bEn.label,
      };
    }

    const score = correct
      ? Math.max(250, maxScore - params.attemptsUsed * 180 - params.hintsUsed * 150)
      : 0;
    const accuracy = correct ? Math.max(35, Math.round((1 / (1 + params.attemptsUsed * 0.45)) * 100)) : 0;

    return {
      correct,
      partialRatio: correct ? 1 : 0,
      score,
      maxScore,
      accuracy,
      coordFeedback,
      correctAnswer: puzzle.answerCode,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? [puzzle.answerCode] : [],
    };
  }

  if (puzzle.type === 'stat_match') {
    const order = shuffledStatMatchIndices(puzzle.id, puzzle.pairs.length);
    const expected = order.map((idx) => puzzle.pairs[idx].code);
    const submitted = Array.isArray(params.answer) ? params.answer : [];
    let exactMatches = 0;
    for (let i = 0; i < expected.length; i += 1) {
      if (submitted[i] === expected[i]) exactMatches += 1;
    }
    const exactRatio = expected.length ? exactMatches / expected.length : 0;
    const correct = exactMatches === expected.length;
    const rawScore = Math.round(maxScore * (correct ? 1 : exactRatio * 0.7)) - params.hintsUsed * 150;
    const score = Math.max(0, Math.min(maxScore, rawScore));

    return {
      correct,
      partialRatio: exactRatio,
      score,
      maxScore,
      accuracy: Math.round(exactRatio * 100),
      correctAnswer: expected,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? expected : [],
    };
  }

  if (puzzle.type === 'odd' || puzzle.type === 'map') {
    const guessCode = String(params.answer);
    const correct = guessCode === puzzle.answerCode;
    const score = correct
      ? Math.max(250, maxScore - params.attemptsUsed * 200 - params.hintsUsed * 150)
      : 0;
    const accuracy = correct ? Math.max(30, Math.round((1 / (1 + params.attemptsUsed * 0.5)) * 100)) : 0;
    return {
      correct,
      partialRatio: correct ? 1 : 0,
      score,
      maxScore,
      accuracy,
      correctAnswer: puzzle.answerCode,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? [puzzle.answerCode] : [],
    };
  }

  if (puzzle.type === 'connection') {
    const choiceId = String(params.answer);
    const correct = choiceId === puzzle.answerChoiceId;
    const score = correct
      ? Math.max(300, maxScore - params.attemptsUsed * 250 - params.hintsUsed * 150)
      : 0;
    return {
      correct,
      partialRatio: correct ? 1 : 0,
      score,
      maxScore,
      accuracy: correct ? Math.max(40, 100 - params.attemptsUsed * 25) : 0,
      correctAnswer: puzzle.answerChoiceId,
      explanationIt: puzzle.explanationIt,
      explanationEn: puzzle.explanationEn,
      guessedCodes: correct ? puzzle.countries : [],
    };
  }

  // Ranking: supports partial credit based on exact matches
  const submitted = Array.isArray(params.answer) ? params.answer : [];
  const expected = computeRankingOrder(puzzle.countries, puzzle.metric);
  let exactMatches = 0;
  for (let i = 0; i < expected.length; i++) {
    if (submitted[i] === expected[i]) exactMatches++;
  }
  const exactRatio = expected.length ? exactMatches / expected.length : 0;
  const correct = exactMatches === expected.length;
  const rawScore = Math.round(maxScore * (correct ? 1 : exactRatio * 0.75)) - params.hintsUsed * 150;
  const score = Math.max(0, Math.min(maxScore, rawScore));

  return {
    correct,
    partialRatio: exactRatio,
    score,
    maxScore,
    accuracy: Math.round(exactRatio * 100),
    correctAnswer: expected,
    explanationIt: puzzle.explanationIt,
    explanationEn: puzzle.explanationEn,
    guessedCodes: correct ? expected : [],
  };
}
