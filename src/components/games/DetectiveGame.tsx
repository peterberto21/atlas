'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CountrySearch } from '@/components/CountrySearch';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playHint, playVictory, playWrong } from '@/lib/audio';
import type { DetectiveClue, LatZone } from '@/engine/detective';
import type { FlagColorSwatch } from '@/server/flagColors';
import type { Difficulty } from '@/lib/progression';

export interface DetectivePuzzleClient {
  id: string;
  puzzleToken: string;
  difficulty: Difficulty;
  totalClues: number;
  latZone: LatZone;
  latBand: string;
  clues: DetectiveClue[];
}

interface GuessRecord {
  code?: string;
  name: string;
  flag?: string;
  distanceKm: number;
  bearing: { arrow: string; label: string };
  correct: boolean;
  skipped?: boolean;
}

interface DetectiveGameProps {
  puzzle: DetectivePuzzleClient;
  isDaily?: boolean;
  onComplete?: (result: {
    won: boolean;
    score: number;
    maxScore: number;
    accuracy: number;
    timeMs: number;
    xpEarned: number;
    guessedCodes: string[];
  }) => void;
  onPlayAgain?: () => void;
  onBack?: () => void;
}

const MAX_ATTEMPTS = 6;

const LAT_ZONES: { id: LatZone; labelIt: string; labelEn: string }[] = [
  { id: 'polar_n', labelIt: 'Artico N', labelEn: 'Arctic N' },
  { id: 'temperate_n', labelIt: 'Temperata N', labelEn: 'Temp N' },
  { id: 'tropical', labelIt: 'Tropicale', labelEn: 'Tropical' },
  { id: 'temperate_s', labelIt: 'Temperata S', labelEn: 'Temp S' },
  { id: 'polar_s', labelIt: 'Australe S', labelEn: 'South S' },
];

export function DetectiveGame({
  puzzle,
  isDaily = false,
  onComplete,
  onPlayAgain,
  onBack,
}: DetectiveGameProps) {
  const { lang, t, notifyAchievements, refreshUser, triggerParticles } = useApp();
  const [clues, setClues] = useState<DetectiveClue[]>(puzzle.clues);
  const [guesses, setGuesses] = useState<GuessRecord[]>([]);
  const [silhouette, setSilhouette] = useState<{ pathD: string; viewBox: string } | null>(null);
  const [flagColors, setFlagColors] = useState<FlagColorSwatch[] | null>(null);
  const [regionSlice, setRegionSlice] = useState<{
    targetD: string;
    neighborDs: string[];
    viewBox: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<{
    won: boolean;
    score: number;
    maxScore: number;
    accuracy: number;
    xpEarned: number;
    targetCountry: {
      code: string;
      nameIt: string;
      nameEn: string;
      capitalIt: string;
      capitalEn: string;
      flag: string;
      population: { value: number; year: number } | null;
      area: number;
    };
  } | null>(null);

  const startedAt = useRef<number>(Date.now());

  useEffect(() => {
    setClues(puzzle.clues);
    setGuesses([]);
    setSilhouette(null);
    setFlagColors(null);
    setRegionSlice(null);
    setSummary(null);
    startedAt.current = Date.now();
  }, [puzzle.puzzleToken, puzzle.clues]);

  const sendAction = async (action: 'guess' | 'skip', guessCode?: string) => {
    if (busy || summary) return;
    if (action === 'guess' && guessCode && guesses.some((g) => g.code === guessCode)) return;

    setBusy(true);
    const timeMs = Math.max(800, Date.now() - startedAt.current);
    const wrongGuesses = guesses.length;

    try {
      const res = await fetch('/api/game/detective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          puzzleToken: puzzle.puzzleToken,
          guessCode,
          wrongGuesses,
          timeMs,
          lang,
          isDaily,
        }),
      });
      const data = await res.json();

      if (action === 'skip') {
        playHint();
        setGuesses((prev) => [
          ...prev,
          {
            name: lang === 'it' ? 'Turno saltato' : 'Skipped turn',
            distanceKm: 0,
            bearing: { arrow: '·', label: '' },
            correct: false,
            skipped: true,
          },
        ]);
      } else {
        const rec: GuessRecord = {
          code: guessCode,
          name:
            lang === 'it'
              ? data.guessCountry?.nameIt ?? guessCode ?? '?'
              : data.guessCountry?.nameEn ?? guessCode ?? '?',
          flag: data.guessCountry?.flag,
          distanceKm: data.distanceKm ?? 0,
          bearing: data.bearing ?? { arrow: '·', label: '' },
          correct: Boolean(data.correct),
        };
        setGuesses((prev) => [...prev, rec]);
        if (data.correct) {
          playVictory();
          triggerParticles();
        } else {
          playWrong();
        }
      }

      if (data.unlockedClue) {
        setClues((prev) =>
          prev.some((c) => c.index === data.unlockedClue.index) ? prev : [...prev, data.unlockedClue],
        );
      }
      if (data.silhouette) setSilhouette(data.silhouette);
      if (data.flagColors) setFlagColors(data.flagColors);
      if (data.regionSlice) setRegionSlice(data.regionSlice);

      if (data.finished) {
        if (data.allClues) setClues(data.allClues);
        setSummary(data);
        if (data.newAchievements?.length) notifyAchievements(data.newAchievements);
        if (!isDaily) refreshUser();
        onComplete?.({
          won: data.won,
          score: data.score,
          maxScore: data.maxScore,
          accuracy: data.accuracy,
          timeMs,
          xpEarned: data.xpEarned ?? 0,
          guessedCodes: data.won ? [data.targetCountry.code] : [],
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const giveUp = async () => {
    if (busy || summary) return;
    setBusy(true);
    const timeMs = Math.max(800, Date.now() - startedAt.current);
    try {
      const res = await fetch('/api/game/detective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'giveup',
          puzzleToken: puzzle.puzzleToken,
          timeMs,
          isDaily,
        }),
      });
      const data = await res.json();
      playWrong();
      if (data.allClues) setClues(data.allClues);
      setSummary(data);
      if (!isDaily) refreshUser();
      onComplete?.({
        won: false,
        score: 0,
        maxScore: 1000,
        accuracy: 0,
        timeMs,
        xpEarned: data.xpEarned ?? 0,
        guessedCodes: [],
      });
    } finally {
      setBusy(false);
    }
  };

  const attemptNumber = Math.min(MAX_ATTEMPTS, guesses.length + 1);
  const potentialScore = Math.max(250, 1000 - guesses.length * 150);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Dossier Progress Bar */}
      <div className="px-panel sky p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <PixelIcon name="detective" size={28} />
            <div>
              <div className="font-micro text-[8px] text-[var(--sky)]">DOSSIER INVESTIGATIVO</div>
              <div className="font-pixel text-base font-bold text-[var(--ink)]">
                TENTATIVO {attemptNumber}/{MAX_ATTEMPTS} · VALORE ATTUALE: {potentialScore} PTS
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1" aria-label="Progresso indizi">
            {Array.from({ length: MAX_ATTEMPTS }, (_, i) => {
              const num = i + 1;
              const unlocked = num <= clues.length;
              return (
                <span
                  key={num}
                  className={`w-7 h-7 flex items-center justify-center font-micro text-[8px] border ${
                    unlocked
                      ? 'border-[var(--sand)] bg-[color-mix(in_srgb,var(--sand)_22%,var(--panel))] text-[var(--sand)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'
                  }`}
                >
                  #{num}
                </span>
              );
            })}
          </div>
        </div>

        {!summary && (
          <div className="text-xs text-[var(--muted)] border-t border-[var(--line)] pt-2">
            {lang === 'it'
              ? 'Parti da 1 solo indizio. Ogni risposta errata mostra distanza e direzione e sblocca automaticamente l’indizio successivo.'
              : 'You start with 1 clue. Each wrong guess shows distance & bearing and automatically unlocks the next clue.'}
          </div>
        )}
      </div>

      {/* Centered Investigative Clues Stack */}
      <div className="space-y-3">
        {clues.map((c) => (
          <div key={c.index} className="px-panel flat p-4 space-y-3 anim-up">
            <div className="flex items-center justify-between">
              <span className="font-micro text-[9px] text-[var(--sand)]">
                INDIZIO #{c.index} · {lang === 'it' ? c.categoryIt : c.categoryEn}
              </span>
              {c.index === clues.length && !summary && (
                <span className="tag">NUOVO</span>
              )}
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[var(--ink)]">
              {lang === 'it' ? c.textIt : c.textEn}
            </p>

            {/* Clue #1 Visual: Latitude Zone Radar */}
            {c.visualType === 'lat_radar' && (
              <div className="px-inset p-2.5 border border-[var(--line)]">
                <div className="font-micro text-[7px] text-[var(--muted)] mb-1.5">
                  FASCIA DI LATITUDINE
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {LAT_ZONES.map((z) => {
                    const active = z.id === puzzle.latZone;
                    return (
                      <div
                        key={z.id}
                        className={`py-1.5 px-1 text-center font-pixel text-[9px] sm:text-[11px] truncate border ${
                          active
                            ? 'border-[var(--sky)] bg-[color-mix(in_srgb,var(--sky)_22%,var(--panel))] text-[var(--sky)] font-bold'
                            : 'border-[var(--line)] text-[var(--muted)] opacity-55'
                        }`}
                      >
                        {lang === 'it' ? z.labelIt : z.labelEn}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Clue #4 Visual: Vector Silhouette */}
            {c.visualType === 'silhouette' && silhouette?.pathD && (
              <div className="px-inset p-3 border border-[var(--line)] flex flex-col items-center">
                <svg viewBox={silhouette.viewBox} className="w-full max-w-xs h-36">
                  <path
                    d={silhouette.pathD}
                    fill="var(--sand)"
                    stroke="#0b0e13"
                    strokeWidth={1.5}
                  />
                </svg>
                <div className="font-micro text-[8px] text-[var(--sand)] mt-1">
                  SAGOMA VETTORIALE DEL TERRITORIO
                </div>
              </div>
            )}

            {/* Clue #5 Visual: Unordered Flag Color Swatches (NO flag layout shown!) */}
            {c.visualType === 'flag_colors' && flagColors && (
              <div className="px-inset p-3 border border-[var(--line)] space-y-2">
                <div className="font-micro text-[8px] text-[var(--sky)]">
                  COLORI PRESENTI NELLA BANDIERA (ORDINE ALFABETICO)
                </div>
                <div className="flex flex-wrap gap-2">
                  {flagColors.map((sw) => (
                    <span
                      key={sw.nameIt}
                      className="inline-flex items-center gap-2 px-2.5 py-1 border border-[var(--line)] bg-[var(--panel)] text-xs font-pixel"
                    >
                      <span
                        className="w-4 h-4 border border-black/60 inline-block"
                        style={{ background: sw.hex }}
                      />
                      <span>{lang === 'it' ? sw.nameIt : sw.nameEn}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Clue #6 Visual: Unlabelled Regional Map Crop */}
            {c.visualType === 'region_map' && regionSlice?.targetD && (
              <div className="px-inset p-3 border border-[var(--line)] flex flex-col items-center">
                <div className="w-full max-w-sm h-40 bg-[var(--ocean)] border border-[var(--line)]">
                  <svg viewBox={regionSlice.viewBox} className="w-full h-full">
                    {regionSlice.neighborDs.map((d, i) => (
                      <path key={i} d={d} fill="var(--land)" stroke="#0d1b26" strokeWidth={0.8} />
                    ))}
                    <path d={regionSlice.targetD} fill="var(--sand)" stroke="#0b0e13" strokeWidth={1.2} />
                  </svg>
                </div>
                <div className="font-micro text-[8px] text-[var(--good)] mt-1.5">
                  CARTINA REGIONALE MUTA
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Guess Input & Actions OR Final Reveal Card */}
      {!summary ? (
        <div className="px-panel p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 min-w-0">
              <CountrySearch
                onSelect={(c) => sendAction('guess', c.code)}
                excludeCodes={guesses.map((g) => g.code).filter(Boolean) as string[]}
                lang={lang}
                disabled={busy}
                placeholder={lang === 'it' ? 'Scrivi il nome dello Stato...' : 'Type country name...'}
              />
            </div>
            <div className="flex gap-2">
              {clues.length < MAX_ATTEMPTS && (
                <button
                  type="button"
                  onClick={() => sendAction('skip')}
                  disabled={busy}
                  className="px-btn sky sm whitespace-nowrap"
                >
                  Salta (+1 indizio)
                </button>
              )}
              <button type="button" onClick={giveUp} disabled={busy} className="px-btn coral sm">
                {t.common.giveUp}
              </button>
            </div>
          </div>

          {guesses.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {guesses.map((g, i) => {
                const heat =
                  g.skipped
                    ? ''
                    : g.distanceKm < 1000
                      ? '🔥 Vicinissimo'
                      : g.distanceKm < 3500
                        ? '🌡️ Media distanza'
                        : '❄️ Lontano';
                return (
                  <div
                    key={`${g.code ?? 'skip'}-${i}`}
                    className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 border text-sm font-pixel ${
                      g.correct
                        ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_15%,var(--panel))]'
                        : 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,var(--panel))]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-micro text-[8px] text-[var(--muted)]">#{i + 1}</span>
                      {g.flag && <img src={g.flag} alt={g.code ?? ''} className="w-5 h-3.5 object-cover" />}
                      <span>{g.name}</span>
                    </div>
                    {!g.correct && !g.skipped && (
                      <span className="text-xs text-[var(--sand)]">
                        {g.bearing.arrow} {g.bearing.label} · ~{g.distanceKm.toLocaleString('it-IT')} km · {heat}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className={`px-panel p-6 space-y-4 anim-pop ${summary.won ? 'good' : 'bad'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={summary.targetCountry.flag}
                alt={summary.targetCountry.code}
                className="w-16 h-11 object-cover border-2 border-[var(--sand)] shrink-0"
              />
              <div>
                <div className="eyebrow">{summary.won ? t.common.victory : t.common.defeat}</div>
                <h3 className="h-title text-2xl text-[var(--ink)]">
                  {lang === 'it' ? summary.targetCountry.nameIt : summary.targetCountry.nameEn}
                </h3>
                <div className="text-xs text-[var(--muted)]">
                  Capitale: {lang === 'it' ? summary.targetCountry.capitalIt : summary.targetCountry.capitalEn} ·{' '}
                  {summary.targetCountry.area.toLocaleString('it-IT')} km²
                  {summary.targetCountry.population
                    ? ` · ${(summary.targetCountry.population.value / 1_000_000).toFixed(2)}M ab. (${summary.targetCountry.population.year})`
                    : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-inset px-4 py-2 border border-[var(--line)] text-center">
                <div className="font-micro text-[8px] text-[var(--muted)]">{t.common.score}</div>
                <div className="stat-n text-2xl text-[var(--good)]">{summary.score}</div>
              </div>
              {!isDaily && (
                <div className="px-inset px-4 py-2 border border-[var(--line)] text-center">
                  <div className="font-micro text-[8px] text-[var(--muted)]">XP</div>
                  <div className="stat-n text-2xl text-[var(--sand)]">+{summary.xpEarned}</div>
                </div>
              )}
            </div>
          </div>

          {!isDaily && (
            <div className="flex flex-wrap gap-3">
              {onPlayAgain && (
                <button type="button" onClick={onPlayAgain} className="px-btn sky">
                  {t.common.playAgain}
                </button>
              )}
              {onBack && (
                <button type="button" onClick={onBack} className="px-btn">
                  {t.common.backHome}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
