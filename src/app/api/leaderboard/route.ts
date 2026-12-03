import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/server/db';
import { todayUtcKey } from '@/engine/daily';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'all'; // daily | weekly | monthly | all
    const mode = searchParams.get('mode') || 'all'; // all | borderlink | detective | lab | daily
    const db = getDb();
    const today = todayUtcKey();

    let cutoffIso = '1970-01-01T00:00:00.000Z';
    const now = new Date();
    if (period === 'daily') {
      cutoffIso = `${today}T00:00:00.000Z`;
    } else if (period === 'weekly') {
      const d = new Date(now.getTime() - 7 * 86_400_000);
      cutoffIso = d.toISOString();
    } else if (period === 'monthly') {
      const d = new Date(now.getTime() - 30 * 86_400_000);
      cutoffIso = d.toISOString();
    }

    if (mode === 'daily') {
      const rows = db
        .prepare(
          `SELECT u.id, u.username, u.country_code, u.avatar_json, u.level, u.xp,
                  SUM(dp.total_score) as score, COUNT(*) as games_count
           FROM daily_progress dp
           JOIN users u ON u.id = dp.user_id
           WHERE dp.completed = 1 AND dp.date_key >= ?
           GROUP BY u.id
           ORDER BY score DESC, u.xp DESC
           LIMIT 50`,
        )
        .all(cutoffIso.slice(0, 10)) as {
        id: string;
        username: string;
        country_code: string | null;
        avatar_json: string;
        level: number;
        xp: number;
        score: number;
        games_count: number;
      }[];

      return NextResponse.json({
        entries: rows.map((r, idx) => ({
          rank: idx + 1,
          userId: r.id,
          username: r.username,
          countryCode: r.country_code,
          avatar: JSON.parse(r.avatar_json),
          level: r.level,
          xp: r.xp,
          score: r.score,
          gamesCount: r.games_count,
        })),
      });
    }

    const modeFilter = ['borderlink', 'detective', 'lab'].includes(mode) ? 'AND gr.mode = ?' : '';
    const args: (string | number)[] = [cutoffIso];
    if (modeFilter) args.push(mode);

    const rows = db
      .prepare(
        `SELECT u.id, u.username, u.country_code, u.avatar_json, u.level, u.xp,
                COALESCE(SUM(gr.score), 0) as total_score,
                COUNT(gr.id) as games_count
         FROM users u
         JOIN game_runs gr ON gr.user_id = u.id
         WHERE gr.won = 1 AND gr.created_at >= ? ${modeFilter}
         GROUP BY u.id
         ORDER BY total_score DESC, u.xp DESC
         LIMIT 50`,
      )
      .all(...args) as {
      id: string;
      username: string;
      country_code: string | null;
      avatar_json: string;
      level: number;
      xp: number;
      total_score: number;
      games_count: number;
    }[];

    return NextResponse.json({
      entries: rows.map((r, idx) => ({
        rank: idx + 1,
        userId: r.id,
        username: r.username,
        countryCode: r.country_code,
        avatar: JSON.parse(r.avatar_json),
        level: r.level,
        xp: r.xp,
        score: r.total_score,
        gamesCount: r.games_count,
      })),
    });
  } catch (err) {
    console.error('GET /api/leaderboard error:', err);
    return NextResponse.json({ error: 'Errore caricamento classifica' }, { status: 500 });
  }
}
