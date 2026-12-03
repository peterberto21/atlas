'use client';

import React, { useState } from 'react';
import { PixelIcon } from './PixelIcon';
import { AvatarCustomizer } from './AvatarCustomizer';
import { useApp } from './AppProvider';
import { playClick, playCorrect, playWrong } from '@/lib/audio';
import type { AvatarConfig } from '@/server/db';

const FALLBACK_AVATAR: AvatarConfig = {
  skin: '#f3c69f',
  hat: 'explorer',
  hairColor: '#4a2e1b',
  outfit: '#2c7fb0',
  bg: '#172640',
  eyes: 'classic',
};

export function AuthModal({ onClose }: { onClose: () => void }) {
  const { user, lang, refreshUser } = useApp();
  const [tab, setTab] = useState<'login' | 'register' | 'avatar'>(
    user && !user.isGuest ? 'avatar' : user?.isGuest ? 'register' : 'login',
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatarDraft, setAvatarDraft] = useState<AvatarConfig>(user?.avatar ?? FALLBACK_AVATAR);
  const [keepGuestProgress, setKeepGuestProgress] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSavedNotice(null);
    try {
      const url = tab === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        tab === 'register'
          ? { username, password, keepGuestProgress, avatar: avatarDraft }
          : { username, password };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore autenticazione');
      playCorrect();
      await refreshUser();
      onClose();
    } catch (err) {
      playWrong();
      setError(err instanceof Error ? err.message : 'Errore autenticazione');
    } finally {
      setBusy(false);
    }
  };

  const saveAvatarOnly = async () => {
    setBusy(true);
    setError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: avatarDraft }),
      });
      if (!res.ok) throw new Error('Errore salvataggio avatar');
      playCorrect();
      await refreshUser();
      setSavedNotice(lang === 'it' ? 'Avatar aggiornato!' : 'Avatar updated!');
    } catch (err) {
      playWrong();
      setError(err instanceof Error ? err.message : 'Errore avatar');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setError(null);
    setSavedNotice(null);
    try {
      playClick();
      await fetch('/api/auth/logout', { method: 'POST' });
      await refreshUser();
      setTab('login');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account ATLAS"
    >
      <div className="px-panel hot max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[92dvh] overflow-y-auto anim-pop">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <PixelIcon name="user" size={24} />
            <div>
              <div className="eyebrow">ACCOUNT &amp; AVATAR ATLAS</div>
              <h2 className="h-title text-xl text-[var(--sand)]">
                {lang === 'it' ? 'ACCEDI O CREA ACCOUNT' : 'SIGN IN OR CREATE ACCOUNT'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-2 border border-[var(--line)] hover:border-[var(--sand)] cursor-pointer"
            aria-label="Chiudi"
          >
            <PixelIcon name="close" size={16} />
          </button>
        </div>

        {user && !user.isGuest && (
          <div className="px-inset p-3 border border-[var(--good)] flex items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-[var(--muted)]">
                {lang === 'it' ? 'Connesso come ' : 'Signed in as '}
              </span>
              <strong className="text-[var(--good)] font-pixel">{user.username}</strong>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleLogout}
              className="px-2.5 py-1 border border-[var(--bad)] text-[var(--bad)] font-pixel hover:bg-[color-mix(in_srgb,var(--bad)_15%,transparent)] cursor-pointer"
            >
              {lang === 'it' ? 'ESCI' : 'LOGOUT'}
            </button>
          </div>
        )}

        {/* Mode Tabs */}
        <div className={`grid gap-2 ${user && !user.isGuest ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {user && !user.isGuest && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setTab('avatar');
                setError(null);
              }}
              className={`px-btn sm ${tab === 'avatar' ? 'sky' : ''}`}
            >
              Avatar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('login');
              setError(null);
            }}
            className={`px-btn sm ${tab === 'login' ? 'primary' : ''}`}
          >
            {lang === 'it' ? 'Accedi' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('register');
              setError(null);
            }}
            className={`px-btn sm ${tab === 'register' ? 'primary' : ''}`}
          >
            {lang === 'it' ? 'Crea Account' : 'Create Account'}
          </button>
        </div>

        {tab === 'avatar' ? (
          <div className="space-y-4">
            <AvatarCustomizer value={avatarDraft} onChange={setAvatarDraft} compact />
            <button type="button" disabled={busy} onClick={saveAvatarOnly} className="px-btn sky w-full">
              {busy ? '...' : lang === 'it' ? 'SALVA AVATAR' : 'SAVE AVATAR'}
            </button>
            {savedNotice && (
              <div className="px-3 py-2 border border-[var(--good)] text-xs font-pixel text-[var(--good)]">
                {savedNotice}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block font-micro text-[8px] text-[var(--muted)] mb-1">
                USERNAME
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  tab === 'register'
                    ? lang === 'it'
                      ? 'Scegli un username (3-24 caratteri)'
                      : 'Choose username (3-24 chars)'
                    : lang === 'it'
                      ? 'Il tuo username'
                      : 'Your username'
                }
                className="px-input"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block font-micro text-[8px] text-[var(--muted)] mb-1">
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'it' ? 'Password (min. 4 caratteri)' : 'Password (min. 4 chars)'}
                className="px-input"
                required
              />
            </div>

            {tab === 'register' && (
              <div className="pt-1 border-t border-[var(--line)]">
                <AvatarCustomizer value={avatarDraft} onChange={setAvatarDraft} compact />
              </div>
            )}

            {tab === 'register' && user?.isGuest && user.xp > 0 && (
              <label className="flex items-start gap-2.5 px-inset p-3 border border-[var(--sky)] text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepGuestProgress}
                  onChange={(e) => setKeepGuestProgress(e.target.checked)}
                  className="mt-0.5 accent-[var(--sky)]"
                />
                <span className="text-[var(--ink)]">
                  {lang === 'it'
                    ? `Trasferisci i progressi attuali (${user.xp} XP, LV.${user.level}) su questo nuovo account.`
                    : `Transfer current guest progress (${user.xp} XP, LV.${user.level}) to this account.`}
                </span>
              </label>
            )}

            <button type="submit" disabled={busy} className="px-btn primary w-full">
              {busy
                ? '...'
                : tab === 'register'
                  ? lang === 'it'
                    ? 'CREA ACCOUNT E SALVA AVATAR'
                    : 'CREATE ACCOUNT & AVATAR'
                  : lang === 'it'
                    ? 'ACCEDI CON USERNAME'
                    : 'SIGN IN'}
            </button>
          </form>
        )}

        {error && (
          <div className="px-3 py-2 border border-[var(--bad)] text-xs font-pixel text-[var(--bad)]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
