import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { DEFAULT_AVATAR, DEFAULT_SETTINGS, getDb, type UserRow } from './db';

const COOKIE_NAME = 'atlas_sid';
const SECRET = process.env.ATLAS_SECRET || 'atlas-dev-secret-change-in-production';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(token: string): string {
  const sig = crypto.createHmac('sha256', SECRET).update(token).digest('hex');
  return `${token}.${sig}`;
}

function unsignToken(signed: string): string | null {
  const idx = signed.lastIndexOf('.');
  if (idx <= 0) return null;
  const token = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = crypto.createHmac('sha256', SECRET).update(token).digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return token;
}

export async function getSessionUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const token = unsignToken(raw);
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`,
    )
    .get(token, Date.now()) as UserRow | undefined;
  return row ?? null;
}

export async function createSessionForUser(userId: string) {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 60; // 60 days
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  const jar = await cookies();
  jar.set(COOKIE_NAME, signToken(token), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.ATLAS_COOKIE_SECURE === '1',
    path: '/',
    maxAge: 60 * 60 * 24 * 60,
  });
}

export async function getOrCreateSessionUser(): Promise<UserRow> {
  const existing = await getSessionUser();
  if (existing) return existing;

  const db = getDb();
  const id = crypto.randomUUID();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const username = `Explorer_${suffix}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, username, email, password_hash, is_guest, country_code, avatar_json, xp, level, streak_current, streak_best, last_daily_date, active_title, settings_json, created_at)
     VALUES (?, ?, NULL, NULL, 1, NULL, ?, 0, 1, 0, 0, NULL, NULL, ?, ?)`,
  ).run(id, username, JSON.stringify(DEFAULT_AVATAR), JSON.stringify(DEFAULT_SETTINGS), now);

  await createSessionForUser(id);
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRow;
}

export async function clearSessionCookie() {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (raw) {
    const token = unsignToken(raw);
    if (token) {
      getDb().prepare('DELETE FROM sessions WHERE token = ?').run(token);
    }
  }
  jar.delete(COOKIE_NAME);
}
