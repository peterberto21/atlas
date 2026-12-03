import { NextResponse } from 'next/server';
import { clearSessionCookie, getOrCreateSessionUser } from '@/server/auth';
import { getUserProfileStats } from '@/server/db';

export async function POST() {
  try {
    await clearSessionCookie();
    const guest = await getOrCreateSessionUser();
    const profile = getUserProfileStats(guest.id);
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error('POST /api/auth/logout error:', err);
    return NextResponse.json({ error: 'Errore logout' }, { status: 500 });
  }
}
