import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSessionForUser, getSessionUser, hashPassword } from '@/server/auth';
import { DEFAULT_AVATAR, DEFAULT_SETTINGS, getDb, getUserProfileStats } from '@/server/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username ?? '').trim();
    const emailRaw = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const email = emailRaw && emailRaw.includes('@') ? emailRaw : null;
    const password = String(body.password ?? '');
    const keepGuestProgress = body.keepGuestProgress !== false;
    const countryCode = body.countryCode ? String(body.countryCode).toUpperCase().slice(0, 3) : null;

    if (username.length < 3 || username.length > 24 || !/^[a-zA-Z0-9_-]+$/.test(username)) {
      return NextResponse.json(
        { error: 'Username non valido (3-24 caratteri: lettere, numeri, _ o -)' },
        { status: 400 },
      );
    }
    if (password.length < 4) {
      return NextResponse.json({ error: 'La password deve avere almeno 4 caratteri' }, { status: 400 });
    }

    const db = getDb();
    const current = await getSessionUser();

    const dupByName = db
      .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?')
      .get(username, current && current.is_guest === 1 && keepGuestProgress ? current.id : '');
    if (dupByName) {
      return NextResponse.json({ error: 'Username già in uso' }, { status: 409 });
    }

    if (email) {
      const dupByEmail = db
        .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?')
        .get(email, current && current.is_guest === 1 && keepGuestProgress ? current.id : '');
      if (dupByEmail) {
        return NextResponse.json({ error: 'Email già registrata' }, { status: 409 });
      }
    }

    const passwordHash = hashPassword(password);
    const avatarPayload =
      body.avatar && typeof body.avatar === 'object'
        ? JSON.stringify({ ...DEFAULT_AVATAR, ...body.avatar })
        : null;

    if (current && current.is_guest === 1 && keepGuestProgress) {
      db.prepare(
        `UPDATE users
         SET username = ?, email = COALESCE(?, email), password_hash = ?, is_guest = 0, auth_provider = 'local',
             country_code = COALESCE(?, country_code),
             avatar_json = COALESCE(?, avatar_json)
         WHERE id = ?`,
      ).run(username, email, passwordHash, countryCode, avatarPayload, current.id);
      await createSessionForUser(current.id);
      const profile = getUserProfileStats(current.id);
      return NextResponse.json({ user: profile });
    }

    const id = crypto.randomUUID();
    db.prepare(
      `INSERT INTO users (id, username, email, password_hash, auth_provider, is_guest, country_code, avatar_json, xp, level, streak_current, streak_best, last_daily_date, active_title, settings_json, created_at)
       VALUES (?, ?, ?, ?, 'local', 0, ?, ?, 0, 1, 0, 0, NULL, NULL, ?, ?)`,
    ).run(
      id,
      username,
      email,
      passwordHash,
      countryCode,
      avatarPayload ?? JSON.stringify(DEFAULT_AVATAR),
      JSON.stringify(DEFAULT_SETTINGS),
      new Date().toISOString(),
    );

    await createSessionForUser(id);
    const profile = getUserProfileStats(id);
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error('POST /api/auth/register error:', err);
    return NextResponse.json({ error: 'Errore durante la registrazione' }, { status: 500 });
  }
}
