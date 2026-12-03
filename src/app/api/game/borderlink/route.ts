import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { recordGameRun } from '@/server/db';
import {
  getBorderlinkHint,
  pickBorderlinkPuzzle,
  scoreBorderlink,
  validateBorderlinkStep,
  verifyFullBorderlinkPath,
} from '@/engine/borderlink';
import { shortestPaths } from '@/engine/graph';
import { COUNTRY_BY } from '@/engine/countries';
import type { Difficulty } from '@/lib/progression';

const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const diffRaw = (searchParams.get('difficulty') || 'medium') as Difficulty;
  const difficulty: Difficulty = VALID_DIFFS.has(diffRaw) ? diffRaw : 'medium';
  const pair = searchParams.get('pair') || undefined;
  const seed = searchParams.get('seed') || undefined;

  const puzzle = pickBorderlinkPuzzle(difficulty, seed, pair);
  return NextResponse.json({
    puzzle: {
      id: puzzle.id,
      start: puzzle.start,
      end: puzzle.end,
      startCountry: {
        code: puzzle.start,
        nameIt: COUNTRY_BY[puzzle.start]?.name.it ?? puzzle.start,
        nameEn: COUNTRY_BY[puzzle.start]?.name.en ?? puzzle.start,
        flag: `/flags/${puzzle.start}.svg`,
      },
      endCountry: {
        code: puzzle.end,
        nameIt: COUNTRY_BY[puzzle.end]?.name.it ?? puzzle.end,
        nameEn: COUNTRY_BY[puzzle.end]?.name.en ?? puzzle.end,
        flag: `/flags/${puzzle.end}.svg`,
      },
      optimalSteps: puzzle.optimalSteps,
      shortestPathCount: puzzle.shortestPathCount,
      difficulty: puzzle.difficulty,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const action = String(body.action ?? '');

    if (action === 'step') {
      const currentPath = Array.isArray(body.currentPath) ? body.currentPath.map(String) : [];
      const candidateCode = String(body.candidateCode ?? '').toUpperCase();
      const targetCode = String(body.targetCode ?? '').toUpperCase();
      const res = validateBorderlinkStep({ currentPath, candidateCode, targetCode });
      return NextResponse.json({
        ...res,
        country: COUNTRY_BY[candidateCode]
          ? {
              code: candidateCode,
              nameIt: COUNTRY_BY[candidateCode].name.it,
              nameEn: COUNTRY_BY[candidateCode].name.en,
              flag: `/flags/${candidateCode}.svg`,
            }
          : null,
      });
    }

    if (action === 'hint') {
      const currentPath = Array.isArray(body.currentPath) ? body.currentPath.map(String) : [];
      const targetCode = String(body.targetCode ?? '').toUpperCase();
      const hintCode = getBorderlinkHint(currentPath, targetCode);
      return NextResponse.json({
        hintCode,
        country: hintCode && COUNTRY_BY[hintCode]
          ? {
              code: hintCode,
              nameIt: COUNTRY_BY[hintCode].name.it,
              nameEn: COUNTRY_BY[hintCode].name.en,
              flag: `/flags/${hintCode}.svg`,
            }
          : null,
      });
    }

    if (action === 'finish') {
      const start = String(body.start ?? '').toUpperCase();
      const end = String(body.end ?? '').toUpperCase();
      const finalPath = Array.isArray(body.finalPath) ? body.finalPath.map(String) : [];
      const difficulty = (VALID_DIFFS.has(body.difficulty) ? body.difficulty : 'medium') as Difficulty;
      const wrongAttempts = Math.max(0, Number(body.wrongAttempts ?? 0));
      const hintsUsed = Math.max(0, Number(body.hintsUsed ?? 0));
      const timeMs = Math.max(500, Number(body.timeMs ?? 10000));
      const gaveUp = Boolean(body.gaveUp);
      const puzzleId = String(body.puzzleId ?? `bl:${start}-${end}`);
      const isDaily = Boolean(body.isDaily);

      const validWin = !gaveUp && verifyFullBorderlinkPath(start, end, finalPath);
      const scored = scoreBorderlink({
        start,
        end,
        finalPath,
        wrongAttempts,
        hintsUsed,
        timeMs,
        gaveUp: !validWin,
      });

      const sampleOptimalPath = shortestPaths(start, end, 1)[0] ?? [start, end];
      const guessedCodes = validWin ? finalPath : [];

      const progression = isDaily
        ? { xpEarned: 0, newAchievements: [] as string[], newLevel: user.level }
        : recordGameRun({
            userId: user.id,
            mode: 'borderlink',
            difficulty,
            puzzleId,
            score: scored.score,
            maxScore: scored.maxScore,
            accuracy: scored.accuracy,
            timeMs,
            hintsUsed,
            won: validWin,
            guessedCodes,
            optimalBorderlink: validWin && scored.isOptimal,
          });

      return NextResponse.json({
        won: validWin,
        ...scored,
        sampleOptimalPath: sampleOptimalPath.map((code) => ({
          code,
          nameIt: COUNTRY_BY[code]?.name.it ?? code,
          nameEn: COUNTRY_BY[code]?.name.en ?? code,
        })),
        ...progression,
      });
    }

    return NextResponse.json({ error: 'Azione non valida' }, { status: 400 });
  } catch (err) {
    console.error('POST /api/game/borderlink error:', err);
    return NextResponse.json({ error: 'Errore server Borderlink' }, { status: 500 });
  }
}
