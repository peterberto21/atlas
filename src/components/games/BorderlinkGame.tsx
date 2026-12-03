'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WorldMap, type CountryMapState } from '@/components/WorldMap';
import { CountrySearch } from '@/components/CountrySearch';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick, playCorrect, playHint, playVictory, playWrong } from '@/lib/audio';
import { LITE_BY } from '@/engine/lite';
import type { Difficulty } from '@/lib/progression';

export interface BorderlinkPuzzleClient {
  id: string;
  start: string;
  end: string;
  startCountry: { code: string; nameIt: string; nameEn: string; flag: string };
  endCountry: { code: string; nameIt: string; nameEn: string; flag: string };
  optimalSteps: number;
  shortestPathCount: number;
  difficulty: Difficulty;
}

interface BorderlinkGameProps {
  puzzle: BorderlinkPuzzleClient;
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

export function BorderlinkGame({
  puzzle,
  isDaily = false,
  onComplete,
  onPlayAgain,
  onBack,
}: BorderlinkGameProps) {
  const { user, lang, t, notifyAchievements, refreshUser, triggerParticles } = useApp();
  const [path, setPath] = useState<string[]>([puzzle.start]);
  const [wrongCodes, setWrongCodes] = useState<string[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCode, setHintCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<{
    won: boolean;
    score: number;
    maxScore: number;
    accuracy: number;
    optimalSteps: number;
    usedSteps: number;
    isOptimal: boolean;
    sampleOptimalPath: { code: string; nameIt: string; nameEn: string }[];
    xpEarned: number;
    timeMs: number;
  } | null>(null);

  const startedAt = useRef<number>(Date.now());

  useEffect(() => {
    setPath([puzzle.start]);
    setWrongCodes([]);
    setWrongAttempts(0);
    setHintsUsed(0);
    setHintCode(null);
    setFeedback(null);
    setSummary(null);
    startedAt.current = Date.now();
  }, [puzzle.id, puzzle.start, puzzle.end]);

  const finishGame = async (finalPath: string[], gaveUp = false, nextWrong = wrongAttempts) => {
    setBusy(true);
    const timeMs = Math.max(800, Date.now() - startedAt.current);
    try {
      const res = await fetch('/api/game/borderlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'finish',
          puzzleId: puzzle.id,
          start: puzzle.start,
          end: puzzle.end,
          finalPath,
          difficulty: puzzle.difficulty,
          wrongAttempts: nextWrong,
          hintsUsed,
          timeMs,
          gaveUp,
          isDaily,
        }),
      });
      const data = await res.json();
      setSummary({ ...data, timeMs });
      if (data.won) {
        playVictory();
        triggerParticles();
      } else {
        playWrong();
      }
      if (data.newAchievements?.length) notifyAchievements(data.newAchievements);
      if (!isDaily) refreshUser();
      onComplete?.({
        won: data.won,
        score: data.score,
        maxScore: data.maxScore,
        accuracy: data.accuracy,
        timeMs,
        xpEarned: data.xpEarned ?? 0,
        guessedCodes: data.won ? finalPath : [],
      });
    } finally {
      setBusy(false);
    }
  };

  const tryStep = async (candidateCode: string) => {
    if (busy || summary) return;
    if (candidateCode === puzzle.start) return;

    setBusy(true);
    try {
      const res = await fetch('/api/game/borderlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'step',
          currentPath: path,
          candidateCode,
          targetCode: puzzle.end,
        }),
      });
      const data = await res.json();
      const label = lang === 'it' ? data.country?.nameIt ?? candidateCode : data.country?.nameEn ?? candidateCode;

      if (data.ok) {
        playCorrect();
        const nextPath = [...path, candidateCode];
        setPath(nextPath);
        setHintCode(null);
        setFeedback({
          ok: true,
          text: data.reachedTarget
            ? `${label} raggiunta!`
            : data.onShortestPath
              ? `${label} — confine valido e sulla rotta ottimale!`
              : `${label} — confine valido!`,
        });
        if (data.reachedTarget) {
          await finishGame(nextPath, false, wrongAttempts);
        }
      } else {
        playWrong();
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        setWrongCodes((prev) => (prev.includes(candidateCode) ? prev : [...prev, candidateCode]));
        const reason =
          data.reason === 'duplicate'
            ? `${label} è già presente nel percorso.`
            : `${label} non confina via terra con ${lang === 'it' ? LITE_BY[path[path.length - 1]]?.it : LITE_BY[path[path.length - 1]]?.en}.`;
        setFeedback({ ok: false, text: reason });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleHint = async () => {
    if (busy || summary) return;
    setBusy(true);
    try {
      const res = await fetch('/api/game/borderlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'hint',
          currentPath: path,
          targetCode: puzzle.end,
        }),
      });
      const data = await res.json();
      if (data.hintCode) {
        playHint();
        setHintsUsed((h) => h + 1);
        setHintCode(data.hintCode);
        const nm = lang === 'it' ? data.country?.nameIt : data.country?.nameEn;
        setFeedback({ ok: true, text: `Suggerimento: prova ${nm}!` });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUndo = () => {
    if (path.length <= 1 || summary) return;
    playClick();
    setPath((p) => p.slice(0, -1));
    setFeedback(null);
  };

  const countryStates = useMemo(() => {
    const map: Record<string, CountryMapState> = {};
    for (const w of wrongCodes) map[w] = 'bad';
    for (const step of path) map[step] = 'path';
    if (hintCode) map[hintCode] = 'sel';
    map[puzzle.start] = 'start';
    map[puzzle.end] = 'goal';
    if (summary && !summary.won) {
      for (const s of summary.sampleOptimalPath) {
        if (s.code !== puzzle.start && s.code !== puzzle.end) map[s.code] = 'reveal';
      }
    }
    return map;
  }, [path, wrongCodes, hintCode, puzzle.start, puzzle.end, summary]);

  const focusCodes = useMemo(() => [puzzle.start, puzzle.end, ...path], [puzzle.start, puzzle.end, path]);

  return (
    <div className="space-y-4">
      {/* Top Route Banner */}
      <div className="px-panel p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
        <div className="sm:col-span-4 flex items-center gap-3 min-w-0">
          <img src={puzzle.startCountry.flag} alt={puzzle.start} className="w-10 h-7 object-cover border border-[var(--line)] shrink-0" />
          <div className="min-w-0">
            <div className="font-micro text-[8px] text-[var(--good)]">PARTENZA</div>
            <div className="font-pixel text-lg font-bold truncate">
              {lang === 'it' ? puzzle.startCountry.nameIt : puzzle.startCountry.nameEn}
            </div>
          </div>
        </div>

        <div className="sm:col-span-4 flex flex-col items-center justify-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 font-pixel text-sm">
            <span className="tag">PASSAGGI: {path.length - 1}</span>
            {(user?.settings.showOptimal ?? true) && (
              <span className="tag sand">OTTIMALE: {puzzle.optimalSteps}</span>
            )}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1">
            {puzzle.shortestPathCount > 1
              ? lang === 'it'
                ? `${puzzle.shortestPathCount} rotte ottimali possibili · mappa muta (solo tastiera)`
                : `${puzzle.shortestPathCount} optimal routes · silent map (keyboard only)`
              : lang === 'it'
                ? 'Confini terrestri reali · mappa muta (solo tastiera)'
                : 'Real land borders · silent map (keyboard only)'}
          </div>
        </div>

        <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-3 min-w-0">
          <div className="sm:text-right min-w-0">
            <div className="font-micro text-[8px] text-[var(--bad)]">DESTINAZIONE</div>
            <div className="font-pixel text-lg font-bold truncate">
              {lang === 'it' ? puzzle.endCountry.nameIt : puzzle.endCountry.nameEn}
            </div>
          </div>
          <img src={puzzle.endCountry.flag} alt={puzzle.end} className="w-10 h-7 object-cover border border-[var(--line)] shrink-0" />
        </div>
      </div>

      {/* Silent Explorative Map (zoom/pan only — no hover labels, no country clicks) */}
      <WorldMap
        countryStates={countryStates}
        focusCodes={focusCodes}
        pulseCodes={[path[path.length - 1], puzzle.end]}
        routeCodes={summary && !summary.won ? summary.sampleOptimalPath.map((s) => s.code) : path}
        showLabels={false}
        lang={lang}
        height={400}
      />

      {/* Sequence Chain */}
      <div className="px-panel flat p-3">
        <div className="font-micro text-[8px] text-[var(--muted)] mb-2">SEQUENZA ATTUALE</div>
        <div className="flex flex-wrap items-center gap-1.5">
          {path.map((code, idx) => (
            <React.Fragment key={`${code}-${idx}`}>
              {idx > 0 && <span className="text-[var(--sand)] font-pixel">→</span>}
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-pixel border ${
                  idx === 0
                    ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_18%,var(--panel))]'
                    : code === puzzle.end
                      ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_18%,var(--panel))]'
                      : 'border-[var(--sand)] bg-[var(--panel2)]'
                }`}
              >
                <img src={`/flags/${code}.svg`} alt={code} className="w-4 h-3 object-cover" />
                <span>{lang === 'it' ? LITE_BY[code]?.it ?? code : LITE_BY[code]?.en ?? code}</span>
              </span>
            </React.Fragment>
          ))}
          {!summary && (
            <>
              <span className="text-[var(--muted)] font-pixel">→</span>
              <span className="tag">?</span>
            </>
          )}
        </div>
      </div>

      {/* Controls or Victory Summary */}
      {!summary ? (
        <div className="px-panel p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-7 min-w-0">
              <CountrySearch
                onSelect={(c) => tryStep(c.code)}
                excludeCodes={path}
                lang={lang}
                disabled={busy}
                placeholder={
                  lang === 'it'
                    ? 'Digita il nome di uno Stato confinante...'
                    : 'Type the name of a bordering country...'
                }
              />
            </div>
            <div className="md:col-span-5 min-w-0 flex flex-wrap gap-2 justify-start md:justify-end">
              <button
                type="button"
                onClick={handleUndo}
                disabled={path.length <= 1 || busy}
                className="px-btn sm"
              >
                <PixelIcon name="undo" size={14} />
                <span>{t.common.undo}</span>
              </button>
              <button type="button" onClick={handleHint} disabled={busy} className="px-btn sky sm">
                <PixelIcon name="bulb" size={14} />
                <span>{t.common.hint}</span>
              </button>
              <button
                type="button"
                onClick={() => finishGame(path, true)}
                disabled={busy}
                className="px-btn coral sm"
              >
                <span>{t.common.giveUp}</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`px-3 py-2 border text-sm font-pixel flex items-center gap-2 ${
                feedback.ok
                  ? 'border-[var(--good)] text-[var(--good)] bg-[color-mix(in_srgb,var(--good)_10%,var(--bg))]'
                  : 'border-[var(--bad)] text-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,var(--bg))] anim-shake'
              }`}
            >
              <PixelIcon name={feedback.ok ? 'check' : 'cross'} size={16} />
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      ) : (
        <div className={`px-panel p-6 space-y-4 anim-pop ${summary.won ? 'good' : 'bad'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <PixelIcon name={summary.won ? 'trophy' : 'cross'} size={36} />
              <div>
                <h3 className="h-title text-2xl text-[var(--sand)]">
                  {summary.won ? t.common.victory : t.common.defeat}
                </h3>
                <div className="text-sm text-[var(--muted)]">
                  {summary.isOptimal
                    ? 'Percorso ottimale con 0 errori!'
                    : `Passaggi usati: ${summary.usedSteps} (Ottimale: ${summary.optimalSteps})`}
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

          <div className="px-inset p-3 border border-[var(--line)]">
            <div className="font-micro text-[8px] text-[var(--sky)] mb-1.5">ROTTA OTTIMALE DI RIFERIMENTO</div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-pixel">
              {summary.sampleOptimalPath.map((s, i) => (
                <React.Fragment key={s.code}>
                  {i > 0 && <span className="text-[var(--sand)]">→</span>}
                  <span className="tag">{lang === 'it' ? s.nameIt : s.nameEn}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {!isDaily && (
            <div className="flex flex-wrap gap-3">
              {onPlayAgain && (
                <button type="button" onClick={onPlayAgain} className="px-btn primary">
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
