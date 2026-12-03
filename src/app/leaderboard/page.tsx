'use client';

import React, { useEffect, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { PixelAvatar } from '@/components/PixelAvatar';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { AvatarConfig } from '@/server/db';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  countryCode: string | null;
  avatar: AvatarConfig;
  level: number;
  xp: number;
  score: number;
  gamesCount: number;
}

const PERIODS = [
  { id: 'daily', labelIt: 'Oggi', labelEn: 'Daily' },
  { id: 'weekly', labelIt: 'Settimana', labelEn: 'Weekly' },
  { id: 'monthly', labelIt: 'Mese', labelEn: 'Monthly' },
  { id: 'all', labelIt: 'Sempre', labelEn: 'All Time' },
];

const MODES = [
  { id: 'all', label: 'Generale' },
  { id: 'borderlink', label: 'Borderlink' },
  { id: 'detective', label: 'Country Detective' },
  { id: 'lab', label: 'Geography Lab' },
  { id: 'daily', label: 'Daily Challenge' },
];

export default function LeaderboardPage() {
  const { user, lang } = useApp();
  const [period, setPeriod] = useState('all');
  const [mode, setMode] = useState('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}&mode=${mode}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setEntries(d.entries ?? []))
      .finally(() => setLoading(false));
  }, [period, mode]);

  return (
    <div className="wrap py-8 max-w-5xl space-y-6">
      <div className="px-panel hot p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <PixelIcon name="trophy" size={40} />
          <div>
            <div className="eyebrow">PUNTEGGI REALI VERIFICATI</div>
            <h1 className="h-title text-3xl text-[var(--sand)]">CLASSIFICHE</h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                playClick();
                setPeriod(p.id);
              }}
              className={`px-btn sm ${period === p.id ? 'primary' : ''}`}
            >
              {lang === 'it' ? p.labelIt : p.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Filters */}
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              playClick();
              setMode(m.id);
            }}
            className={`px-btn sm ${mode === m.id ? 'sky' : ''}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="px-panel p-4 overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center font-pixel text-[var(--muted)]">Caricamento classifica...</div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <PixelIcon name="compass" size={36} />
            <div className="font-pixel text-lg text-[var(--sand)]">
              Nessun punteggio registrato in questo periodo.
            </div>
            <div className="text-sm text-[var(--muted)]">
              Completa una partita per conquistare la prima posizione!
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[var(--line)] font-micro text-[9px] text-[var(--muted)]">
                <th className="py-3 px-2">#</th>
                <th className="py-3 px-2">CARTOGRAFO</th>
                <th className="py-3 px-2">LIVELLO</th>
                <th className="py-3 px-2">XP</th>
                <th className="py-3 px-2 text-right">PUNTEGGIO</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => {
                const isMe = user?.id === e.userId;
                return (
                  <tr
                    key={e.userId}
                    className={`border-b border-[var(--line)] last:border-b-0 ${
                      isMe ? 'bg-[color-mix(in_srgb,var(--sand)_12%,var(--panel))]' : ''
                    }`}
                  >
                    <td className="py-3 px-2 font-pixel font-bold text-lg">
                      {e.rank <= 3 ? (
                        <span className="tag sand">#{e.rank}</span>
                      ) : (
                        <span className="text-[var(--muted)]">#{e.rank}</span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <PixelAvatar avatar={e.avatar} size={32} />
                        <div>
                          <div className="font-pixel font-bold flex items-center gap-2">
                            <span>{e.username}</span>
                            {e.countryCode && (
                              <img
                                src={`/flags/${e.countryCode}.svg`}
                                alt={e.countryCode}
                                className="w-5 h-3.5 object-cover border border-[var(--line)]"
                              />
                            )}
                            {isMe && <span className="tag good">TU</span>}
                          </div>
                          <div className="text-xs text-[var(--muted)]">{e.gamesCount} partite</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 font-pixel">LV.{e.level}</td>
                    <td className="py-3 px-2 font-pixel text-[var(--sky)]">{e.xp}</td>
                    <td className="py-3 px-2 text-right font-pixel font-bold text-lg text-[var(--good)]">
                      {e.score.toLocaleString('it-IT')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
