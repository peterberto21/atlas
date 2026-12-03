import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { recordGameRun } from '@/server/db';
import { COUNTRY_BY } from '@/engine/countries';
import {
  buildCluesForCountry,
  evaluateDetectiveGuess,
  pickDetectiveCountry,
  scoreDetective,
  visualClueMetadata,
} from '@/engine/detective';
import { getCountrySilhouetteData, getRegionSliceData } from '@/server/mapSvg';
import { getFlagColorSwatches, type FlagColorSwatch } from '@/server/flagColors';
import type { Difficulty } from '@/lib/progression';

const SECRET = process.env.ATLAS_SECRET || 'atlas-dev-secret-change-in-production';
const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);

export function signDetectiveToken(code: string, difficulty: Difficulty, id: string): string {
  const payload = Buffer.from(JSON.stringify({ code, difficulty, id })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyDetectiveToken(token: string): { code: string; difficulty: Difficulty; id: string } | null {
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const diffRaw = (searchParams.get('difficulty') || 'medium') as Difficulty;
  const difficulty: Difficulty = VALID_DIFFS.has(diffRaw) ? diffRaw : 'medium';
  const specificCode = searchParams.get('code')?.toUpperCase() || undefined;
  const seed = searchParams.get('seed') || undefined;

  const country = pickDetectiveCountry(difficulty, seed, specificCode);
  const clues = buildCluesForCountry(country);
  const meta = visualClueMetadata(country);
  const id = `det:${country.code}`;
  const puzzleToken = signDetectiveToken(country.code, difficulty, id);

  return NextResponse.json({
    puzzle: {
      id,
      puzzleToken,
      difficulty,
      totalClues: clues.length,
      latZone: meta.latZone,
      latBand: meta.latBand,
      clues: [clues[0]], // start with 1 clue only
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const action = String(body.action ?? '');
    const token = String(body.puzzleToken ?? '');
    const parsed = verifyDetectiveToken(token);

    if (!parsed || !COUNTRY_BY[parsed.code]) {
      return NextResponse.json({ error: 'Token sfida non valido' }, { status: 400 });
    }

    const target = COUNTRY_BY[parsed.code];
    const clues = buildCluesForCountry(target);

    if (action === 'guess' || action === 'skip') {
      const guessCode = String(body.guessCode ?? '').toUpperCase();
      const wrongGuesses = Math.max(0, Number(body.wrongGuesses ?? 0));
      const timeMs = Math.max(500, Number(body.timeMs ?? 8000));
      const maxAttempts = 6;
      const lang = body.lang === 'en' ? 'en' : 'it';
      const isDaily = Boolean(body.isDaily);

      const res =
        action === 'skip'
          ? { correct: false, guessCountry: null, distanceKm: 0, bearing: { arrow: '·', label: '' } }
          : evaluateDetectiveGuess({ targetCode: target.code, guessCode, lang });

      const nextWrong = res.correct ? wrongGuesses : wrongGuesses + 1;
      const gameOver = res.correct || nextWrong >= maxAttempts;

      if (!gameOver) {
        const nextClueIndex = Math.min(clues.length, nextWrong + 1);
        const unlockedClue = clues[nextClueIndex - 1];
        let silhouette: { pathD: string; viewBox: string } | undefined;
        let flagColors: FlagColorSwatch[] | undefined;
        let regionSlice: { targetD: string; neighborDs: string[]; viewBox: string } | undefined;

        if (nextClueIndex === 4) silhouette = getCountrySilhouetteData(target.code);
        if (nextClueIndex === 5) flagColors = getFlagColorSwatches(target.code);
        if (nextClueIndex === 6) regionSlice = getRegionSliceData(target.code);

        return NextResponse.json({
          ...res,
          skipped: action === 'skip',
          finished: false,
          won: false,
          unlockedClue,
          silhouette,
          flagColors,
          regionSlice,
        });
      }

      const attemptsUsed = res.correct ? wrongGuesses + 1 : maxAttempts;
      const scored = scoreDetective({
        won: res.correct,
        attemptsUsed,
      });

      const progression = isDaily
        ? { xpEarned: 0, newAchievements: [] as string[], newLevel: user.level }
        : recordGameRun({
            userId: user.id,
            mode: 'detective',
            difficulty: parsed.difficulty,
            puzzleId: parsed.id,
            score: scored.score,
            maxScore: scored.maxScore,
            accuracy: scored.accuracy,
            timeMs,
            hintsUsed: 0,
            won: res.correct,
            guessedCodes: res.correct ? [target.code] : [],
            detectiveFirstClue: res.correct && scored.firstClueWin,
          });

      return NextResponse.json({
        ...res,
        skipped: action === 'skip',
        finished: true,
        won: res.correct,
        ...scored,
        targetCountry: {
          code: target.code,
          nameIt: target.name.it,
          nameEn: target.name.en,
          capitalIt: target.capital.it,
          capitalEn: target.capital.en,
          flag: target.flag,
          population: target.population,
          area: target.area,
        },
        allClues: clues,
        ...progression,
      });
    }

    if (action === 'giveup') {
      const timeMs = Math.max(500, Number(body.timeMs ?? 10000));
      const isDaily = Boolean(body.isDaily);

      const progression = isDaily
        ? { xpEarned: 0, newAchievements: [] as string[], newLevel: user.level }
        : recordGameRun({
            userId: user.id,
            mode: 'detective',
            difficulty: parsed.difficulty,
            puzzleId: parsed.id,
            score: 0,
            maxScore: 1000,
            accuracy: 0,
            timeMs,
            hintsUsed: 0,
            won: false,
          });

      return NextResponse.json({
        finished: true,
        won: false,
        score: 0,
        maxScore: 1000,
        accuracy: 0,
        targetCountry: {
          code: target.code,
          nameIt: target.name.it,
          nameEn: target.name.en,
          capitalIt: target.capital.it,
          capitalEn: target.capital.en,
          flag: target.flag,
          population: target.population,
          area: target.area,
        },
        allClues: clues,
        ...progression,
      });
    }

    return NextResponse.json({ error: 'Azione non valida' }, { status: 400 });
  } catch (err) {
    console.error('POST /api/game/detective error:', err);
    return NextResponse.json({ error: 'Errore server Country Detective' }, { status: 500 });
  }
}
