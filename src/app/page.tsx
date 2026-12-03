'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppProvider';
import { PixelEarth } from '@/components/PixelEarth';
import { PixelIcon } from '@/components/PixelIcon';
import { DifficultySelector } from '@/components/DifficultySelector';
import { levelProgress, type Difficulty } from '@/lib/progression';
import { playClick } from '@/lib/audio';
import type { LabType } from '@/data/labPuzzles';

interface DailyPreview {
  dateKey: string;
  challengeNumber: number;
  completedCount: number;
  progress: {
    borderlink: { won: boolean; score: number } | null;
    detective: { won: boolean; score: number } | null;
    lab: { won: boolean; score: number } | null;
    totalScore: number;
    completed: boolean;
  };
}

function useUtcCountdown() {
  const [label, setLabel] = useState('--:--:--');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      const diff = Math.max(0, Math.floor((next - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setLabel(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return label;
}

type ModeKey = 'borderlink' | 'detective' | 'lab';

export default function HomePage() {
  const router = useRouter();
  const { user, lang, t, openHowToPlay, openAuthModal } = useApp();
  const [daily, setDaily] = useState<DailyPreview | null>(null);
  const [diffs, setDiffs] = useState<Record<ModeKey, Difficulty>>({
    borderlink: 'medium',
    detective: 'medium',
    lab: 'medium',
  });
  const [labType, setLabType] = useState<LabType | 'all'>('all');
  const countdown = useUtcCountdown();

  useEffect(() => {
    fetch('/api/daily', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setDaily(d))
      .catch(() => {});
  }, []);

  const prog = levelProgress(user?.xp ?? 0);
  const guessedCount = user?.stats.guessedCountries.length ?? 0;
  const stagesDone = daily
    ? [daily.progress.borderlink, daily.progress.detective, daily.progress.lab].filter(Boolean).length
    : 0;

  const launchMode = (mode: ModeKey) => {
    playClick();
    const qs = new URLSearchParams({ difficulty: diffs[mode], autostart: '1' });
    if (mode === 'lab' && labType !== 'all') qs.set('type', labType);
    router.push(`/play/${mode}?${qs.toString()}`);
  };

  return (
    <div className="wrap pb-14 space-y-12 relative z-10">
      {/* 1. GIANT PIXEL EARTH HERO IN OUTER SPACE */}
        <section className="min-h-[calc(100dvh-76px)] flex flex-col items-center justify-center text-center py-2 sm:py-3 gap-2.5 sm:gap-3.5">
          <div className="w-[280px] h-[280px] sm:w-[390px] sm:h-[390px] lg:w-[445px] lg:h-[445px] xl:w-[465px] xl:h-[465px] aspect-square flex items-center justify-center drop-shadow-[0_0_48px_rgba(98,185,232,0.22)]">
            <PixelEarth size={465} className="w-full h-full" />
          </div>

        <div className="space-y-1.5 max-w-3xl px-2">
          <h1 className="h-title text-2xl sm:text-4xl lg:text-5xl text-[var(--ink)] leading-tight">
            HOW WELL DO YOU KNOW THE{' '}
            <span className="text-[var(--sand)] glow-sand">WORLD?</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted)] tracking-wide">
            Think beyond borders.
          </p>
        </div>

        {/* Hero Primary & Secondary CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <a
            href="#modes"
            onClick={() => playClick()}
            className="px-btn primary lg"
          >
            <PixelIcon name="play" size={18} />
            <span>{lang === 'it' ? 'SCEGLI MODALITÀ ↓' : 'PLAY NOW ↓'}</span>
          </a>
          <Link
            href="/daily"
            onClick={() => playClick()}
            className="px-btn sky lg"
          >
            <PixelIcon name="calendar" size={18} />
            <span>DAILY CHALLENGE</span>
          </Link>
        </div>

        {/* Compact Explorer Rank Pill */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Link
            href="/profile"
            onClick={() => playClick()}
            className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--sand)] transition-colors text-xs"
          >
            <PixelIcon name={prog.rank.sprite} size={18} />
            <span className="font-pixel font-bold text-[var(--sand)]">
              LV.{prog.level} {prog.rank.titleEn}
            </span>
            <span className="text-[var(--muted)]">·</span>
            <span className="font-pixel text-[var(--good)]">{guessedCount}/197 Paesi</span>
            <span className="text-[var(--muted)]">·</span>
            <span className="font-pixel text-[var(--sky)]">{prog.xp} XP</span>
          </Link>

          {user?.isGuest && (
            <button
              type="button"
              onClick={() => {
                playClick();
                openAuthModal();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--panel2)] border border-[var(--sky)] hover:brightness-110 text-xs font-pixel text-[var(--sky)] cursor-pointer"
            >
              <PixelIcon name="user" size={14} />
              <span>{lang === 'it' ? 'Crea Account / Accedi' : 'Create Account / Sign In'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 2. SPACIOUS 3-COLUMN GAME MODES GRID */}
      <section id="modes" className="space-y-6 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">MODALITÀ DI GIOCO · SCEGLI LA DIFFICOLTÀ E PARTI</div>
            <h2 className="h-title text-2xl sm:text-3xl text-[var(--ink)]">
              SCEGLI LA TUA MODALITÀ
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              openHowToPlay();
            }}
            className="px-3 py-1.5 border border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)] text-xs font-pixel text-[var(--sky)] hover:text-[var(--sand)] cursor-pointer transition-colors"
          >
            Guida rapida (?)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {/* CARD 1: BORDERLINK */}
          <article className="px-panel p-6 flex flex-col justify-between gap-5 min-w-0">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">
                    <PixelIcon name="link" size={36} />
                  </div>
                  <div className="min-w-0">
                    <div className="eyebrow">COLLEGA GLI STATI</div>
                    <h3 className="h-title text-xl text-[var(--sand)] leading-tight">BORDERLINK</h3>
                  </div>
                </div>
                <span className="tag sand shrink-0">
                  {user?.stats.modeBests.borderlink ?? 0} PTS
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                Parti da uno Stato e raggiungi la destinazione attraversando{' '}
                <strong className="text-[var(--ink)]">solo confini terrestri</strong> su mappa
                muta (solo tastiera).
              </p>

              <div className="px-inset p-3 border border-[var(--line)] space-y-1.5">
                <div className="font-micro text-[7px] text-[var(--good)]">ESEMPIO PERCORSO</div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-pixel">
                  <span>PT</span>
                  <span className="text-[var(--sand)]">→</span>
                  <span>ES</span>
                  <span className="text-[var(--sand)]">→</span>
                  <span>FR</span>
                  <span className="text-[var(--sand)]">→</span>
                  <span>DE</span>
                  <span className="text-[var(--sand)]">→</span>
                  <span className="text-[var(--good)] font-bold">PL</span>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[var(--line)]/60 space-y-3">
              <DifficultySelector
                value={diffs.borderlink}
                onChange={(d) => setDiffs((prev) => ({ ...prev, borderlink: d }))}
                variant="bar"
                compact
              />
              <button
                type="button"
                onClick={() => launchMode('borderlink')}
                className="px-btn primary md w-full"
              >
                <PixelIcon name="play" size={16} />
                <span>GIOCA · {diffs.borderlink.toUpperCase()}</span>
              </button>
            </div>
          </article>

          {/* CARD 2: COUNTRY DETECTIVE */}
          <article className="px-panel sky p-6 flex flex-col justify-between gap-5 min-w-0">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">
                    <PixelIcon name="detective" size={36} />
                  </div>
                  <div className="min-w-0">
                    <div className="eyebrow">INDOVINA DAGLI INDIZI</div>
                    <h3 className="h-title text-xl text-[var(--sky)] leading-tight">
                      COUNTRY DETECTIVE
                    </h3>
                  </div>
                </div>
                <span className="tag shrink-0">
                  {user?.stats.modeBests.detective ?? 0} PTS
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                Hai <strong className="text-[var(--ink)]">6 tentativi</strong>. Parti con 1
                indizio: ogni errore mostra distanza e rotta e sblocca un nuovo indizio fino alla
                cartina muta.
              </p>

              <div className="px-inset p-3 border border-[var(--line)] space-y-1.5">
                <div className="font-micro text-[7px] text-[var(--sky)]">PROGRESSIONE INDIZI</div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-pixel">
                  <span>#1</span>
                  <span className="text-[var(--sky)]">→</span>
                  <span className="text-[var(--bad)]">Errore (km + ↗)</span>
                  <span className="text-[var(--sky)]">→</span>
                  <span className="text-[var(--good)] font-bold">#2..#6</span>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[var(--line)]/60 space-y-3">
              <DifficultySelector
                value={diffs.detective}
                onChange={(d) => setDiffs((prev) => ({ ...prev, detective: d }))}
                variant="bar"
                compact
              />
              <button
                type="button"
                onClick={() => launchMode('detective')}
                className="px-btn sky md w-full"
              >
                <PixelIcon name="detective" size={16} />
                <span>GIOCA · {diffs.detective.toUpperCase()}</span>
              </button>
            </div>
          </article>

          {/* CARD 3: THE GEOGRAPHY LAB */}
          <article className="px-panel good p-6 flex flex-col justify-between gap-5 min-w-0">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">
                    <PixelIcon name="lab" size={36} />
                  </div>
                  <div className="min-w-0">
                    <div className="eyebrow">ENIGMI DI LOGICA</div>
                    <h3 className="h-title text-xl text-[var(--good)] leading-tight">
                      GEOGRAPHY LAB
                    </h3>
                  </div>
                </div>
                <span className="tag good shrink-0">
                  {user?.stats.modeBests.lab ?? 0} PTS
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                8 formati originali: logica, intrusi, connessioni, mappe mute, classifiche,
                crocevia confini, radar coordinate e dossier 4×4.
              </p>

              <div className="px-inset p-3 border border-[var(--line)] space-y-2">
                <div className="font-micro text-[7px] text-[var(--good)]">FORMATO ENIGMA</div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', 'Tutti gli 8'],
                      ['logic', 'Logica'],
                      ['odd', 'Intruso'],
                      ['connection', 'Connessioni'],
                      ['map', 'Map Logic'],
                      ['ranking', 'Classifica'],
                      ['border_sieve', 'Crocevia'],
                      ['coord_hunt', 'Radar'],
                      ['stat_match', 'Dossier 4×4'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setLabType(id);
                      }}
                      className={`px-2 py-1 border text-[11px] font-pixel cursor-pointer transition-colors ${
                        labType === id
                          ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_18%,var(--panel))] text-[var(--good)]'
                          : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {labType === id ? `✓ ${label}` : label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[var(--line)]/60 space-y-3">
              <DifficultySelector
                value={diffs.lab}
                onChange={(d) => setDiffs((prev) => ({ ...prev, lab: d }))}
                variant="bar"
                compact
              />
              <button
                type="button"
                onClick={() => launchMode('lab')}
                className="px-btn lime md w-full"
              >
                <PixelIcon name="lab" size={16} />
                <span>GIOCA · {diffs.lab.toUpperCase()}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 3. DAILY EXPEDITION CARD */}
      <section className="px-panel hot p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PixelIcon name="calendar" size={30} />
            <div>
              <div className="eyebrow">
                DAILY EXPEDITION #{daily?.challengeNumber ?? '—'} · {daily?.dateKey ?? 'UTC'}
              </div>
              <h2 className="h-title text-2xl text-[var(--sand)]">{t.daily.title}</h2>
            </div>
          </div>

          <div className="px-inset px-3.5 py-2 border border-[var(--line)] text-right">
            <div className="font-micro text-[7px] text-[var(--muted)]">{t.daily.resetIn}</div>
            <div className="font-pixel text-sm font-bold text-[var(--sky)]">{countdown}</div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[var(--muted)]">{t.daily.subtitle}</p>

        {/* 3-Stage Daily Track */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div
            className={`px-inset p-3 border text-center ${
              daily?.progress.borderlink ? 'border-[var(--good)]' : 'border-[var(--line)]'
            }`}
          >
            <div className="font-micro text-[7px] text-[var(--muted)]">TAPPA 1</div>
            <div className="font-pixel text-sm font-bold text-[var(--sand)] mt-0.5">Borderlink</div>
            <div className="font-micro text-[8px] text-[var(--good)] mt-1">
              {daily?.progress.borderlink ? `${daily.progress.borderlink.score} PTS` : 'APERTA'}
            </div>
          </div>

          <div
            className={`px-inset p-3 border text-center ${
              daily?.progress.detective ? 'border-[var(--good)]' : 'border-[var(--line)]'
            }`}
          >
            <div className="font-micro text-[7px] text-[var(--muted)]">TAPPA 2</div>
            <div className="font-pixel text-sm font-bold text-[var(--sky)] mt-0.5">Detective</div>
            <div className="font-micro text-[8px] text-[var(--good)] mt-1">
              {daily?.progress.detective ? `${daily.progress.detective.score} PTS` : 'APERTA'}
            </div>
          </div>

          <div
            className={`px-inset p-3 border text-center ${
              daily?.progress.lab ? 'border-[var(--good)]' : 'border-[var(--line)]'
            }`}
          >
            <div className="font-micro text-[7px] text-[var(--muted)]">TAPPA 3</div>
            <div className="font-pixel text-sm font-bold text-[var(--good)] mt-0.5">Geo Lab</div>
            <div className="font-micro text-[8px] text-[var(--good)] mt-1">
              {daily?.progress.lab ? `${daily.progress.lab.score} PTS` : 'APERTA'}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="text-xs font-pixel text-[var(--muted)]">
            {daily?.completedCount ?? 0} {t.daily.players} oggi · Tuo stato:{' '}
            <strong className="text-[var(--sand)]">{stagesDone}/3</strong>
            {daily?.progress.completed ? ` (${daily.progress.totalScore} PTS)` : ''}
          </div>
          <Link
            href="/daily"
            onClick={() => playClick()}
            className="px-btn primary lg w-full sm:w-auto"
          >
            <PixelIcon name="play" size={18} />
            <span>
              {daily?.progress.completed
                ? lang === 'it'
                  ? 'VEDI RISULTATO DAILY'
                  : 'VIEW DAILY RESULT'
                : lang === 'it'
                  ? 'GIOCA LA SFIDA DI OGGI'
                  : 'PLAY DAILY EXPEDITION'}
            </span>
          </Link>
        </div>
      </section>

      {/* 4. HOW ATLAS WORKS (3-STEP VISUAL GUIDE) + NAVIGATION DOCK */}
      <section className="px-panel flat p-5 space-y-4">
        <div className="eyebrow">COME SI GIOCA IN 3 PASSI</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="px-inset p-3.5 border border-[var(--line)]">
            <div className="font-pixel font-bold text-[var(--sand)] mb-1">1. Scegli la Sfida</div>
            <p className="text-[var(--muted)]">
              Gioca la Sfida Quotidiana uguale per tutti o scegli difficoltà libera in una delle 3
              modalità.
            </p>
          </div>
          <div className="px-inset p-3.5 border border-[var(--line)]">
            <div className="font-pixel font-bold text-[var(--sky)] mb-1">2. Esplora &amp; Deduci</div>
            <p className="text-[var(--muted)]">
              Usa la mappa interattiva, analizza confini, indizi e dati statistici 2024 per
              accumulare punti.
            </p>
          </div>
          <div className="px-inset p-3.5 border border-[var(--line)]">
            <div className="font-pixel font-bold text-[var(--good)] mb-1">3. Scala i Ranghi</div>
            <p className="text-[var(--muted)]">
              Sblocca 8 gradi (da Tourist a Ultimate Geographer), 14 badge e gli 8 capitoli della
              Campagna.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          href="/campaign"
          onClick={() => playClick()}
          className="px-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--sand)] transition-colors"
        >
          <PixelIcon name="map" size={28} />
          <div className="font-pixel text-sm font-bold text-[var(--ink)]">{t.nav.campaign}</div>
          <div className="font-micro text-[7px] text-[var(--sand)]">8 CAPITOLI</div>
        </Link>

        <Link
          href="/leaderboard"
          onClick={() => playClick()}
          className="px-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--sand)] transition-colors"
        >
          <PixelIcon name="trophy" size={28} />
          <div className="font-pixel text-sm font-bold text-[var(--ink)]">{t.nav.leaderboard}</div>
          <div className="font-micro text-[7px] text-[var(--sky)]">GLOBAL RANK</div>
        </Link>

        <Link
          href="/profile"
          onClick={() => playClick()}
          className="px-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--sand)] transition-colors"
        >
          <PixelIcon name="medal" size={28} />
          <div className="font-pixel text-sm font-bold text-[var(--ink)]">{t.nav.profile}</div>
          <div className="font-micro text-[7px] text-[var(--good)]">
            {user?.stats.achievements.length ?? 0}/14 BADGE
          </div>
        </Link>

        <button
          type="button"
          onClick={() => {
            playClick();
            openAuthModal();
          }}
          className="px-panel p-4 flex flex-col items-center text-center gap-2 hover:border-[var(--sky)] transition-colors cursor-pointer"
        >
          <PixelIcon name="user" size={28} />
          <div className="font-pixel text-sm font-bold text-[var(--ink)]">Account &amp; Avatar</div>
          <div className="font-micro text-[7px] text-[var(--muted)]">
            {user?.isGuest ? 'CREA / ACCEDI' : user?.username}
          </div>
        </button>
      </section>
    </div>
  );
}
