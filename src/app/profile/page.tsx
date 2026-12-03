'use client';

import React, { useMemo, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { PixelAvatar } from '@/components/PixelAvatar';
import { AvatarCustomizer } from '@/components/AvatarCustomizer';
import { PixelIcon } from '@/components/PixelIcon';
import { WorldMap, type CountryMapState } from '@/components/WorldMap';
import { ACHIEVEMENTS, levelProgress } from '@/lib/progression';
import { playClick, playCorrect } from '@/lib/audio';
import type { AvatarConfig } from '@/server/db';

export default function ProfilePage() {
  const { user, lang, refreshUser } = useApp();
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const prog = levelProgress(user?.xp ?? 0);

  const guessedMapStates = useMemo(() => {
    const m: Record<string, CountryMapState> = {};
    for (const c of user?.stats.guessedCountries ?? []) m[c] = 'good';
    return m;
  }, [user?.stats.guessedCountries]);

  if (!user) {
    return <div className="wrap py-12 text-center font-pixel">Caricamento profilo...</div>;
  }

  const unlockedSet = new Set(user.stats.achievements.map((a) => a.achievement_id));

  const saveAvatar = async (patch: Partial<AvatarConfig>) => {
    playClick();
    setSavingAvatar(true);
    try {
      await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: patch }),
      });
      await refreshUser();
    } finally {
      setSavingAvatar(false);
    }
  };

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg(null);
    const url = authTab === 'register' ? '/api/auth/register' : '/api/auth/login';
    const payload = { username, password };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthMsg(data.error || 'Errore autenticazione');
    } else {
      playCorrect();
      setUsername('');
      setPassword('');
      setAuthMsg(authTab === 'register' ? 'Account creato con successo!' : 'Accesso effettuato!');
      await refreshUser();
    }
  };

  return (
    <div className="wrap py-8 max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="px-panel hot p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
          <PixelAvatar avatar={user.avatar} size={80} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag sand">LV.{prog.level} · {prog.rank.titleEn}</span>
              {user.isGuest ? (
                <span className="tag">OSPITE LOCALE</span>
              ) : (
                <span className="tag good">ACCOUNT REGISTRATO</span>
              )}
              {user.countryCode && (
                <img src={`/flags/${user.countryCode}.svg`} alt={user.countryCode} className="w-6 h-4 border border-[var(--line)]" />
              )}
            </div>
            <h1 className="h-title text-2xl sm:text-3xl text-[var(--ink)] mt-1 truncate">{user.username}</h1>
            <div className="w-full max-w-xs mt-2">
              <div className="flex justify-between text-xs font-pixel mb-1">
                <span className="text-[var(--sand)]">{prog.xp} XP</span>
                <span className="text-[var(--muted)]">{prog.nextFloor} XP</span>
              </div>
              <div className="pbar sand">
                <i style={{ width: `${prog.pct}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-3">
          <div className="px-inset p-3 border border-[var(--line)]">
            <div className="font-micro text-[8px] text-[var(--muted)]">PARTITE / VINTE</div>
            <div className="stat-n text-xl text-[var(--ink)] mt-1">
              {user.stats.gamesPlayed} / {user.stats.gamesWon}
            </div>
          </div>
          <div className="px-inset p-3 border border-[var(--line)]">
            <div className="font-micro text-[8px] text-[var(--muted)]">PRECISIONE MEDIA</div>
            <div className="stat-n text-xl text-[var(--sky)] mt-1">{Math.round(user.stats.avgAccuracy)}%</div>
          </div>
          <div className="px-inset p-3 border border-[var(--line)]">
            <div className="font-micro text-[8px] text-[var(--muted)]">TEMPO MEDIO</div>
            <div className="stat-n text-xl text-[var(--ink)] mt-1">
              {Math.round(user.stats.avgTimeMs / 1000)}s
            </div>
          </div>
          <div className="px-inset p-3 border border-[var(--line)]">
            <div className="font-micro text-[8px] text-[var(--muted)]">MODO PREFERITO</div>
            <div className="stat-n text-xl text-[var(--sand)] mt-1 uppercase">
              {user.stats.favoriteMode ?? '—'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Avatar Studio */}
        <div className="lg:col-span-7 px-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="h-title text-xl text-[var(--sand)]">STUDIO AVATAR PIXEL</h2>
            {savingAvatar && <span className="font-micro text-[8px] text-[var(--sky)]">SALVATAGGIO...</span>}
          </div>
          <AvatarCustomizer
            value={user.avatar}
            onChange={(next) => saveAvatar(next)}
          />
        </div>

        {/* Account Upgrade / Login */}
        <div className="lg:col-span-5 px-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="h-title text-xl text-[var(--sky)]">
              {user.isGuest ? 'CREA ACCOUNT PERSONALE' : 'CAMBIA O GESTISCI ACCOUNT'}
            </h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`px-btn sm ${authTab === 'register' ? 'primary' : ''}`}
              >
                Registrati
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`px-btn sm ${authTab === 'login' ? 'sky' : ''}`}
              >
                Accedi
              </button>
            </div>
          </div>

          {user.isGuest && authTab === 'register' && (
            <p className="text-xs text-[var(--muted)]">
              Stai giocando come ospite: creando un account ora manterrai tutti i tuoi XP, badge e record attuali.
            </p>
          )}

          <form onSubmit={submitAuth} className="space-y-3">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={authTab === 'register' ? 'Nuovo username (3-24 caratteri)' : 'Username'}
              className="px-input"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 4 caratteri)"
              className="px-input"
              required
            />
            <button type="submit" className="px-btn primary w-full">
              {authTab === 'register' ? 'Crea Account' : 'Accedi con Username'}
            </button>
          </form>

          {!user.isGuest && (
            <button
              type="button"
              onClick={async () => {
                playClick();
                await fetch('/api/auth/logout', { method: 'POST' });
                await refreshUser();
              }}
              className="px-btn coral sm"
            >
              Esci da {user.username}
            </button>
          )}

          {authMsg && <div className="text-sm font-pixel text-[var(--sand)]">{authMsg}</div>}
        </div>
      </div>

      {/* Countries Guessed World Map */}
      <div className="px-panel p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow">ATLANTE PERSONALE</div>
            <h2 className="h-title text-2xl text-[var(--good)]">
              PAESI INDOVINATI ({user.stats.guessedCountries.length} / 197)
            </h2>
          </div>
          <span className="tag good">
            {Math.round((user.stats.guessedCountries.length / 197) * 100)}% DEL MONDO
          </span>
        </div>
        <WorldMap countryStates={guessedMapStates} lang={lang} height={340} />
      </div>

      {/* Achievements Grid */}
      <div className="px-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="h-title text-2xl text-[var(--sand)]">
            ACHIEVEMENTS ({user.stats.achievements.length}/{ACHIEVEMENTS.length})
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedSet.has(a.id);
            return (
              <div
                key={a.id}
                className={`px-inset p-3.5 border flex items-center gap-3 ${
                  unlocked ? 'border-[var(--sand)]' : 'border-[var(--line)] opacity-50 grayscale'
                }`}
              >
                <PixelIcon name={unlocked ? a.sprite : 'lock'} size={32} />
                <div className="min-w-0">
                  <div className="font-pixel font-bold text-sm text-[var(--sand)]">
                    {lang === 'it' ? a.nameIt : a.nameEn}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {lang === 'it' ? a.descIt : a.descEn}
                  </div>
                  <div className="font-micro text-[8px] text-[var(--good)] mt-1">+{a.xpBonus} XP</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
