import { NextRequest, NextResponse } from 'next/server';
import { createSessionForUser, verifyPassword } from '@/server/auth';
import { getDb, getUserProfileStats, type UserRow } from '@/server/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.username ?? body.identifier ?? '').trim();
    const password = String(body.password ?? '');

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Inserisci username e password' }, { status: 400 });
    }

    const db = getDb();
    const row = db
      .prepare('SELECT * FROM users WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)) AND is_guest = 0')
      .get(identifier, identifier) as unknown as UserRow | undefined;

    if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json({ error: 'Username o password non validi' }, { status: 401 });
    }

    await createSessionForUser(row.id);
    const profile = getUserProfileStats(row.id);
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    return NextResponse.json({ error: 'Errore durante il login' }, { status: 500 });
  }
}
