import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { getDb, grantAchievementIfMissing, recordGuessedCountries } from '@/server/db';
import { COUNTRY_BY } from '@/engine/countries';
import { buildCluesForCountry } from '@/engine/detective';
import {
  generateDailyChallenge,
  isValidDateKey,
  recentDateKeys,
  todayUtcKey,
} from '@/engine/daily';
import { signDetectiveToken } from '@/app/api/game/detective/route';
import { calculateGameXp, levelFromXp } from '@/lib/progression';

interface DailyRow {
  user_id: string;
  date_key: string;
  stage_borderlink_json: string | null;
  stage_detective_json: string | null;
  stage_lab_json: string | null;
  total_score: number;
  total_time_ms: number;
  completed: number;
  completed_at: string | null;
}

function yesterdayKey(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const { searchParams } = new URL(req.url);
    const today = todayUtcKey();
    const reqDate = searchParams.get('date') || today;
    const dateKey = isValidDateKey(reqDate) && reqDate <= today ? reqDate : today;

    const bundle = generateDailyChallenge(dateKey);
    const detCountry = COUNTRY_BY[bundle.detective.targetCode];
    const detClues = buildCluesForCountry(detCountry);
    const detToken = signDetectiveToken(detCountry.code, bundle.detective.difficulty, bundle.detective.id);

    const db = getDb();
    const row = db
      .prepare('SELECT * FROM daily_progress WHERE user_id = ? AND date_key = ?')
      .get(user.id, dateKey) as DailyRow | undefined;

    const completedCount = (
      db.prepare('SELECT COUNT(*) as c FROM daily_progress WHERE date_key = ? AND completed = 1').get(dateKey) as {
        c: number;
      }
    ).c;

    let dailyRank: number | null = null;
    if (row?.completed === 1) {
      const ahead = (
        db
          .prepare(
            `SELECT COUNT(*) as c FROM daily_progress
             WHERE date_key = ? AND completed = 1
             AND (total_score > ? OR (total_score = ? AND total_time_ms < ?))`,
          )
          .get(dateKey, row.total_score, row.total_score, row.total_time_ms) as { c: number }
      ).c;
      dailyRank = ahead + 1;
    }

    const recent = recentDateKeys(7);
    const archiveRows = db
      .prepare(
        `SELECT date_key, total_score, completed FROM daily_progress
         WHERE user_id = ? AND date_key IN (${recent.map(() => '?').join(',')})`,
      )
      .all(user.id, ...recent) as { date_key: string; total_score: number; completed: number }[];
    const archiveMap = Object.fromEntries(archiveRows.map((r) => [r.date_key, r]));

    return NextResponse.json({
      dateKey,
      isToday: dateKey === today,
      challengeNumber: bundle.challengeNumber,
      completedCount,
      dailyRank,
      challenge: {
        borderlink: {
          ...bundle.borderlink,
          startCountry: {
            code: bundle.borderlink.start,
            nameIt: COUNTRY_BY[bundle.borderlink.start]?.name.it ?? bundle.borderlink.start,
            nameEn: COUNTRY_BY[bundle.borderlink.start]?.name.en ?? bundle.borderlink.start,
            flag: `/flags/${bundle.borderlink.start}.svg`,
          },
          endCountry: {
            code: bundle.borderlink.end,
            nameIt: COUNTRY_BY[bundle.borderlink.end]?.name.it ?? bundle.borderlink.end,
            nameEn: COUNTRY_BY[bundle.borderlink.end]?.name.en ?? bundle.borderlink.end,
            flag: `/flags/${bundle.borderlink.end}.svg`,
          },
        },
        detective: {
          id: bundle.detective.id,
          puzzleToken: detToken,
          difficulty: bundle.detective.difficulty,
          totalClues: detClues.length,
          latZone: bundle.detective.latZone,
          latBand: bundle.detective.latBand,
          clues: [detClues[0]],
        },
        lab: bundle.lab,
      },
      progress: row
        ? {
            borderlink: row.stage_borderlink_json ? JSON.parse(row.stage_borderlink_json) : null,
            detective: row.stage_detective_json ? JSON.parse(row.stage_detective_json) : null,
            lab: row.stage_lab_json ? JSON.parse(row.stage_lab_json) : null,
            totalScore: row.total_score,
            totalTimeMs: row.total_time_ms,
            completed: row.completed === 1,
          }
        : {
            borderlink: null,
            detective: null,
            lab: null,
            totalScore: 0,
            totalTimeMs: 0,
            completed: false,
          },
      archive: recent.map((dk) => ({
        dateKey: dk,
        completed: archiveMap[dk]?.completed === 1,
        totalScore: archiveMap[dk]?.total_score ?? 0,
      })),
    });
  } catch (err) {
    console.error('GET /api/daily error:', err);
    return NextResponse.json({ error: 'Errore caricamento Sfida Giornaliera' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const today = todayUtcKey();
    const dateKey = isValidDateKey(String(body.dateKey ?? '')) ? String(body.dateKey) : today;
    const stage = String(body.stage ?? '') as 'borderlink' | 'detective' | 'lab';
    const result = body.result as {
      score: number;
      maxScore: number;
      accuracy: number;
      timeMs: number;
      won: boolean;
      guessedCodes?: string[];
    };

    if (!['borderlink', 'detective', 'lab'].includes(stage) || !result) {
      return NextResponse.json({ error: 'Dati stage non validi' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('INSERT OR IGNORE INTO daily_progress (user_id, date_key) VALUES (?, ?)').run(user.id, dateKey);
    const existing = db
      .prepare('SELECT * FROM daily_progress WHERE user_id = ? AND date_key = ?')
      .get(user.id, dateKey) as unknown as DailyRow;

    const col =
      stage === 'borderlink'
        ? 'stage_borderlink_json'
        : stage === 'detective'
          ? 'stage_detective_json'
          : 'stage_lab_json';

    // Stage can only be completed once per date
    if (existing[col]) {
      return NextResponse.json({ error: 'Prova già completata per questa data' }, { status: 409 });
    }

    const stagePayload = {
      score: Math.max(0, Math.min(1000, Math.round(Number(result.score ?? 0)))),
      maxScore: 1000,
      accuracy: Math.max(0, Math.min(100, Math.round(Number(result.accuracy ?? 0)))),
      timeMs: Math.max(500, Math.round(Number(result.timeMs ?? 5000))),
      won: Boolean(result.won),
    };

    if (stagePayload.won && Array.isArray(result.guessedCodes)) {
      recordGuessedCountries(user.id, result.guessedCodes);
    }

    db.prepare(`UPDATE daily_progress SET ${col} = ? WHERE user_id = ? AND date_key = ?`).run(
      JSON.stringify(stagePayload),
      user.id,
      dateKey,
    );

    const updated = db
      .prepare('SELECT * FROM daily_progress WHERE user_id = ? AND date_key = ?')
      .get(user.id, dateKey) as unknown as DailyRow;

    const s1 = updated.stage_borderlink_json ? JSON.parse(updated.stage_borderlink_json) : null;
    const s2 = updated.stage_detective_json ? JSON.parse(updated.stage_detective_json) : null;
    const s3 = updated.stage_lab_json ? JSON.parse(updated.stage_lab_json) : null;

    const totalScore = (s1?.score ?? 0) + (s2?.score ?? 0) + (s3?.score ?? 0);
    const totalTimeMs = (s1?.timeMs ?? 0) + (s2?.timeMs ?? 0) + (s3?.timeMs ?? 0);
    const allDone = Boolean(s1 && s2 && s3);

    let xpEarned = 0;
    const newAchievements: string[] = [];
    let dailyRank: number | null = null;

    if (allDone && updated.completed === 0) {
      db.prepare(
        'UPDATE daily_progress SET total_score = ?, total_time_ms = ?, completed = 1, completed_at = ? WHERE user_id = ? AND date_key = ?',
      ).run(totalScore, totalTimeMs, new Date().toISOString(), user.id, dateKey);

      const isToday = dateKey === today;
      xpEarned = calculateGameXp({
        won: totalScore > 0,
        score: totalScore,
        maxScore: 3000,
        difficulty: 'hard',
        timeMs: totalTimeMs,
        hintsUsed: 0,
        isDaily: isToday,
        priorCompletions: isToday ? 0 : 1,
      });

      let newStreak = user.streak_current;
      let newBest = user.streak_best;
      if (isToday) {
        if (user.last_daily_date === yesterdayKey(today)) {
          newStreak += 1;
        } else if (user.last_daily_date !== today) {
          newStreak = 1;
        }
        newBest = Math.max(newBest, newStreak);
        db.prepare(
          'UPDATE users SET streak_current = ?, streak_best = ?, last_daily_date = ? WHERE id = ?',
        ).run(newStreak, newBest, today, user.id);
      }

      const u = db.prepare('SELECT xp FROM users WHERE id = ?').get(user.id) as { xp: number };
      const newXp = (u?.xp ?? 0) + xpEarned;
      db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(newXp, levelFromXp(newXp), user.id);

      if (grantAchievementIfMissing(user.id, 'daily_veteran')) newAchievements.push('daily_veteran');
      if (totalScore >= 2700 && grantAchievementIfMissing(user.id, 'perfect_day')) {
        newAchievements.push('perfect_day');
      }
      if (newStreak >= 7 && grantAchievementIfMissing(user.id, 'streak_7')) {
        newAchievements.push('streak_7');
      }

      const ahead = (
        db
          .prepare(
            `SELECT COUNT(*) as c FROM daily_progress
             WHERE date_key = ? AND completed = 1
             AND (total_score > ? OR (total_score = ? AND total_time_ms < ?))`,
          )
          .get(dateKey, totalScore, totalScore, totalTimeMs) as { c: number }
      ).c;
      dailyRank = ahead + 1;
    } else {
      db.prepare('UPDATE daily_progress SET total_score = ?, total_time_ms = ? WHERE user_id = ? AND date_key = ?').run(
        totalScore,
        totalTimeMs,
        user.id,
        dateKey,
      );
    }

    return NextResponse.json({
      progress: {
        borderlink: s1,
        detective: s2,
        lab: s3,
        totalScore,
        totalTimeMs,
        completed: allDone,
      },
      xpEarned,
      newAchievements,
      dailyRank,
    });
  } catch (err) {
    console.error('POST /api/daily error:', err);
    return NextResponse.json({ error: 'Errore salvataggio Sfida Giornaliera' }, { status: 500 });
  }
}
