import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { recordGameRun } from '@/server/db';
import { evaluateLabSubmission, pickLabPuzzle, serializeLabPuzzle } from '@/engine/lab';
import { LAB_PUZZLE_BY, type LabType } from '@/data/labPuzzles';
import type { Difficulty } from '@/lib/progression';

const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);
const VALID_TYPES = new Set<LabType>([
  'logic',
  'odd',
  'connection',
  'map',
  'ranking',
  'border_sieve',
  'coord_hunt',
  'stat_match',
]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const diffRaw = searchParams.get('difficulty') as Difficulty | null;
  const typeRaw = searchParams.get('type') as LabType | null;
  const id = searchParams.get('id') || undefined;
  const seed = searchParams.get('seed') || undefined;

  const difficulty = diffRaw && VALID_DIFFS.has(diffRaw) ? diffRaw : undefined;
  const type = typeRaw && VALID_TYPES.has(typeRaw) ? typeRaw : undefined;

  const raw = pickLabPuzzle({ difficulty, type, id, seed });
  return NextResponse.json({ puzzle: serializeLabPuzzle(raw, seed) });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const puzzleId = String(body.puzzleId ?? '');
    const puzzle = LAB_PUZZLE_BY[puzzleId];
    if (!puzzle) {
      return NextResponse.json({ error: 'Enigma non trovato' }, { status: 404 });
    }

    const attemptsUsed = Math.max(0, Number(body.attemptsUsed ?? 0));
    const hintsUsed = Math.max(0, Number(body.hintsUsed ?? 0));
    const timeMs = Math.max(500, Number(body.timeMs ?? 12000));
    const finalSubmit = Boolean(body.finalSubmit);
    const isDaily = Boolean(body.isDaily);

    const evalRes = evaluateLabSubmission({
      puzzleId,
      answer: body.answer,
      hintsUsed,
      attemptsUsed,
    });

    // For Logic / Odd / Map / Border Sieve / Coord Hunt, allow retry unless finalSubmit or correct
    const shouldFinalize =
      evalRes.correct ||
      finalSubmit ||
      puzzle.type === 'ranking' ||
      puzzle.type === 'connection' ||
      puzzle.type === 'stat_match';

    if (!shouldFinalize) {
      return NextResponse.json({
        finished: false,
        correct: false,
        partialRatio: evalRes.partialRatio,
        conditionResults: evalRes.conditionResults,
        borderChecks: evalRes.borderChecks,
        coordFeedback: evalRes.coordFeedback,
      });
    }

    const won =
      puzzle.type === 'ranking' || puzzle.type === 'stat_match'
        ? evalRes.score >= 500
        : evalRes.correct;
    const progression = isDaily
      ? { xpEarned: 0, newAchievements: [] as string[], newLevel: user.level }
      : recordGameRun({
          userId: user.id,
          mode: 'lab',
          difficulty: puzzle.difficulty,
          puzzleId: puzzle.id,
          score: evalRes.score,
          maxScore: evalRes.maxScore,
          accuracy: evalRes.accuracy,
          timeMs,
          hintsUsed,
          won,
          guessedCodes: evalRes.guessedCodes,
        });

    return NextResponse.json({
      finished: true,
      won,
      ...evalRes,
      ...progression,
    });
  } catch (err) {
    console.error('POST /api/game/lab error:', err);
    return NextResponse.json({ error: 'Errore server Geography Lab' }, { status: 500 });
  }
}
