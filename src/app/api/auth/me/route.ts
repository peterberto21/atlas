import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSessionUser } from '@/server/auth';
import { DEFAULT_AVATAR, DEFAULT_SETTINGS, getDb, getUserProfileStats } from '@/server/db';

export async function GET() {
  try {
    const user = await getOrCreateSessionUser();
    const profile = getUserProfileStats(user.id);
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    return NextResponse.json({ error: 'Errore caricamento profilo' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getOrCreateSessionUser();
    const body = await req.json();
    const db = getDb();

    if (typeof body.username === 'string') {
      const clean = body.username.trim().slice(0, 24);
      if (clean.length < 3 || !/^[a-zA-Z0-9_-]+$/.test(clean)) {
        return NextResponse.json(
          { error: 'Username non valido (3-24 caratteri alfanumerici, _ o -)' },
          { status: 400 },
        );
      }
      const dup = db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(clean, user.id);
      if (dup) {
        return NextResponse.json({ error: 'Username già in uso' }, { status: 409 });
      }
      db.prepare('UPDATE users SET username = ? WHERE id = ?').run(clean, user.id);
    }

    if (body.countryCode !== undefined) {
      const cc = body.countryCode === null || body.countryCode === '' ? null : String(body.countryCode).toUpperCase().slice(0, 3);
      db.prepare('UPDATE users SET country_code = ? WHERE id = ?').run(cc, user.id);
    }

    if (body.avatar && typeof body.avatar === 'object') {
      let cur = DEFAULT_AVATAR;
      try { cur = { ...DEFAULT_AVATAR, ...JSON.parse(user.avatar_json) }; } catch {}
      const next = { ...cur, ...body.avatar };
      db.prepare('UPDATE users SET avatar_json = ? WHERE id = ?').run(JSON.stringify(next), user.id);
    }

    if (body.settings && typeof body.settings === 'object') {
      let cur = DEFAULT_SETTINGS;
      try { cur = { ...DEFAULT_SETTINGS, ...JSON.parse(user.settings_json) }; } catch {}
      const next = { ...cur, ...body.settings };
      db.prepare('UPDATE users SET settings_json = ? WHERE id = ?').run(JSON.stringify(next), user.id);
    }

    if (body.activeTitle !== undefined) {
      db.prepare('UPDATE users SET active_title = ? WHERE id = ?').run(body.activeTitle ? String(body.activeTitle) : null, user.id);
    }

    const profile = getUserProfileStats(user.id);
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error('PATCH /api/auth/me error:', err);
    return NextResponse.json({ error: 'Errore aggiornamento profilo' }, { status: 500 });
  }
}
