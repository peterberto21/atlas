'use client';

import React, { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { PixelIcon } from '@/components/PixelIcon';
import { CountrySearch } from '@/components/CountrySearch';
import { THEMES } from '@/lib/progression';
import { playClick, playCorrect } from '@/lib/audio';

export default function SettingsPage() {
  const { user, lang, updateSettings, refreshUser } = useApp();
  const [newName, setNewName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  if (!user) return <div className="wrap py-12 text-center font-pixel">Caricamento impostazioni...</div>;
  const s = user.settings;

  const updateUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: newName }),
    });
    const d = await res.json();
    if (!res.ok) setMsg(d.error);
    else {
      playCorrect();
      setNewName('');
      setMsg('Username aggiornato!');
      refreshUser();
    }
  };

  const setNationality = async (code: string | null) => {
    playClick();
    await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ countryCode: code }),
    });
    refreshUser();
  };

  const logout = async () => {
    playClick();
    await fetch('/api/auth/logout', { method: 'POST' });
    await refreshUser();
    setMsg('Sessione ripristinata.');
  };

  return (
    <div className="wrap py-8 max-w-4xl space-y-6">
      <div className="px-panel hot p-6 flex items-center gap-3">
        <PixelIcon name="gear" size={38} />
        <div>
          <div className="eyebrow">PREFERENZE &amp; ACCESSIBILITÀ</div>
          <h1 className="h-title text-3xl text-[var(--sand)]">IMPOSTAZIONI</h1>
        </div>
      </div>

      {/* Language & Accessibility */}
      <div className="px-panel p-5 space-y-4">
        <h2 className="h-title text-xl text-[var(--sky)]">LINGUA &amp; VISUALIZZAZIONE</h2>

        <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-[var(--line)]">
          <div>
            <div className="font-pixel font-bold">Lingua interfaccia</div>
            <div className="text-xs text-[var(--muted)]">Italiano predefinito · Inglese completo pronto</div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                updateSettings({ lang: 'it' });
              }}
              className={`px-btn sm ${s.lang === 'it' ? 'primary' : ''}`}
            >
              Italiano
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                updateSettings({ lang: 'en' });
              }}
              className={`px-btn sm ${s.lang === 'en' ? 'primary' : ''}`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-[var(--line)]">
          <div>
            <div className="font-pixel font-bold">Modalità Daltonismo</div>
            <div className="text-xs text-[var(--muted)]">Adatta gli accenti di successo/errore ad alto contrasto (blu/arancio)</div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              updateSettings({ colorblind: !s.colorblind });
            }}
            className={`px-btn sm ${s.colorblind ? 'lime' : ''}`}
          >
            {s.colorblind ? 'ATTIVA' : 'DISATTIVA'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-[var(--line)]">
          <div>
            <div className="font-pixel font-bold">Animazioni &amp; Particelle</div>
            <div className="text-xs text-[var(--muted)]">Disattiva per movimento ridotto istantaneo</div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              updateSettings({ anim: !s.anim });
            }}
            className={`px-btn sm ${s.anim ? 'lime' : ''}`}
          >
            {s.anim ? 'ATTIVE' : 'RIDOTTE'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-2">
          <div>
            <div className="font-pixel font-bold">Effetto Scanlines CRT</div>
            <div className="text-xs text-[var(--muted)]">Texture retro sullo sfondo</div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              updateSettings({ fx: !s.fx });
            }}
            className={`px-btn sm ${s.fx ? 'lime' : ''}`}
          >
            {s.fx ? 'ATTIVO' : 'DISATTIVO'}
          </button>
        </div>
      </div>

      {/* Audio */}
      <div className="px-panel p-5 space-y-4">
        <h2 className="h-title text-xl text-[var(--sand)]">AUDIO &amp; EFFETTI SONORI</h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PixelIcon name={s.sfxMuted ? 'mute' : 'sound'} size={24} />
            <div>
              <div className="font-pixel font-bold">Sintetizzatore 8-bit</div>
              <div className="text-xs text-[var(--muted)]">Volume attuale: {Math.round(s.sfxVolume * 100)}%</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={s.sfxVolume}
              onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
              className="accent-[var(--sand)]"
            />
            <button
              type="button"
              onClick={() => {
                playClick();
                updateSettings({ sfxMuted: !s.sfxMuted });
              }}
              className={`px-btn sm ${s.sfxMuted ? 'coral' : 'lime'}`}
            >
              {s.sfxMuted ? 'MUTO' : 'ATTIVO'}
            </button>
          </div>
        </div>
      </div>

      {/* Unlockable Themes */}
      <div className="px-panel p-5 space-y-4">
        <h2 className="h-title text-xl text-[var(--good)]">TEMI GRAFICI SBLOCCABILI</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {THEMES.map((th) => {
            const unlocked = user.level >= th.unlockLevel;
            const active = s.theme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  playClick();
                  updateSettings({ theme: th.id });
                }}
                className={`px-panel flat p-3 text-left cursor-pointer ${
                  active ? 'hot bg-[var(--panel2)]' : ''
                } ${!unlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  {th.swatch.map((col, idx) => (
                    <span key={idx} className="w-5 h-5 border border-[var(--line)]" style={{ background: col }} />
                  ))}
                </div>
                <div className="font-pixel font-bold text-sm">
                  {lang === 'it' ? th.nameIt : th.nameEn}
                </div>
                <div className="font-micro text-[8px] text-[var(--muted)] mt-1">
                  {unlocked ? (active ? 'ATTIVO' : 'SBLOCCATO') : `SBLOCCO LV.${th.unlockLevel}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Account Management */}
      <div className="px-panel p-5 space-y-4">
        <h2 className="h-title text-xl text-[var(--ink)]">GESTIONE ACCOUNT</h2>

        <form onSubmit={updateUsername} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={`Cambia username (attuale: ${user.username})`}
            className="px-input flex-1"
          />
          <button type="submit" className="px-btn primary">Aggiorna Nome</button>
        </form>

        <div className="space-y-2">
          <div className="font-pixel text-sm">Bandiera visibile in classifica (opzionale)</div>
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="flex-1 w-full">
              <CountrySearch
                onSelect={(c) => setNationality(c.code)}
                lang={lang}
                placeholder="Seleziona il tuo Paese (opzionale)..."
              />
            </div>
            {user.countryCode && (
              <button type="button" onClick={() => setNationality(null)} className="px-btn sm coral">
                Rimuovi ({user.countryCode})
              </button>
            )}
          </div>
        </div>

        {!user.isGuest && (
          <div className="pt-2 border-t border-[var(--line)]">
            <button type="button" onClick={logout} className="px-btn coral sm">
              Esci dall&apos;account
            </button>
          </div>
        )}

        {msg && <div className="text-sm font-pixel text-[var(--sand)]">{msg}</div>}
      </div>
    </div>
  );
}
