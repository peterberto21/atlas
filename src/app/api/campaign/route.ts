import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { getDb, grantAchievementIfMissing } from '@/server/db';
import { CAMPAIGN_CHAPTERS } from '@/data/campaign';

export async function GET() {
  try {
    const user = await getOrCreateSessionUser();
    const db = getDb();
    const rows = db
      .prepare('SELECT chapter_id, level_id, best_score, completed_at FROM campaign_progress WHERE user_id = ?')
      .all(user.id) as { chapter_id: string; level_id: string; best_score: number; completed_at: string }[];

    return NextResponse.json({
      chapters: CAMPAIGN_CHAPTERS,
      progress: rows,
    });
  } catch (err) {
    console.error('GET /api/campaign error:', err);
    return NextResponse.json({ error: 'Errore caricamento Campagna' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const chapterId = String(body.chapterId ?? '');
    const levelId = String(body.levelId ?? '');
    const score = Math.max(0, Math.round(Number(body.score ?? 0)));
    const won = Boolean(body.won);

    if (!chapterId || !levelId || !won) {
      return NextResponse.json({ ok: false });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO campaign_progress (user_id, chapter_id, level_id, best_score, completed_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, chapter_id, level_id)
       DO UPDATE SET best_score = MAX(best_score, excluded.best_score)`,
    ).run(user.id, chapterId, levelId, score, new Date().toISOString());

    const doneChapters = db
      .prepare('SELECT DISTINCT chapter_id FROM campaign_progress WHERE user_id = ?')
      .all(user.id) as { chapter_id: string }[];

    const newAchievements: string[] = [];
    if (doneChapters.length >= CAMPAIGN_CHAPTERS.length) {
      if (grantAchievementIfMissing(user.id, 'world_explorer')) {
        newAchievements.push('world_explorer');
      }
    }

    return NextResponse.json({ ok: true, newAchievements });
  } catch (err) {
    console.error('POST /api/campaign error:', err);
    return NextResponse.json({ error: 'Errore salvataggio Campagna' }, { status: 500 });
  }
}
