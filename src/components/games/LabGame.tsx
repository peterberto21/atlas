'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CountrySearch } from '@/components/CountrySearch';
import { WorldMap, type CountryMapState } from '@/components/WorldMap';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick, playHint, playVictory, playWrong } from '@/lib/audio';
import { LITE_BY } from '@/engine/lite';
import type { LabPuzzlePublic } from '@/engine/lab';

interface LabGameProps {
  puzzle: LabPuzzlePublic;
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

export function LabGame({
  puzzle,
  isDaily = false,
  onComplete,
  onPlayAgain,
  onBack,
}: LabGameProps) {
  const { lang, t, notifyAchievements, refreshUser, triggerParticles } = useApp();
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);

  // Type A (Logic) state: live condition verification feedback
  const [logicFeedback, setLogicFeedback] = useState<{
    guessCode: string;
    results: Record<string, boolean>;
  } | null>(null);

  // Type E (Ranking) order state
  const [rankOrder, setRankOrder] = useState<{ code: string; nameIt: string; nameEn: string; flag: string }[]>(
    puzzle.countries ?? [],
  );

  // Type F (Border Sieve) live border check state
  const [borderFeedback, setBorderFeedback] = useState<{
    guessCode: string;
    checks: { code: string; nameIt: string; nameEn: string; passed: boolean }[];
  } | null>(null);

  // Type G (Coord Hunt) blind radar history
  const [coordHistory, setCoordHistory] = useState<
    {
      guessCode: string;
      nameIt: string;
      nameEn: string;
      lat: number;
      lng: number;
      distanceKm: number;
      arrow: string;
      dirIt: string;
      dirEn: string;
    }[]
  >([]);

  // Type H (Stat Match) 4x4 assignment state
  const [matchSlots, setMatchSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [armedCountry, setArmedCountry] = useState<string | null>(null);

  // Type B / C / D / F / G selection
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);

  const [summary, setSummary] = useState<{
    won: boolean;
    score: number;
    maxScore: number;
    accuracy: number;
    xpEarned: number;
    correctAnswer: string | string[];
    explanationIt: string;
    explanationEn: string;
  } | null>(null);

  const startedAt = useRef<number>(Date.now());

  useEffect(() => {
    setAttempts(0);
    setShowHint(false);
    setLogicFeedback(null);
    setRankOrder(puzzle.countries ?? []);
    setBorderFeedback(null);
    setCoordHistory([]);
    setMatchSlots([null, null, null, null]);
    setArmedCountry(null);
    setWrongPicks([]);
    setSummary(null);
    startedAt.current = Date.now();
  }, [puzzle]);

  const submitAnswer = async (answer: string | string[], finalSubmit = false) => {
    if (busy || summary) return;
    setBusy(true);
    const timeMs = Math.max(800, Date.now() - startedAt.current);
    try {
      const res = await fetch('/api/game/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          puzzleId: puzzle.id,
          answer,
          attemptsUsed: attempts,
          hintsUsed: showHint ? 1 : 0,
          timeMs,
          finalSubmit,
          isDaily,
        }),
      });
      const data = await res.json();

      if (puzzle.type === 'logic' && data.conditionResults && typeof answer === 'string') {
        const map: Record<string, boolean> = {};
        for (const r of data.conditionResults) map[r.id] = r.passed;
        setLogicFeedback({ guessCode: answer, results: map });
      }

      if (puzzle.type === 'border_sieve' && data.borderChecks && typeof answer === 'string') {
        setBorderFeedback({ guessCode: answer, checks: data.borderChecks });
      }

      if (puzzle.type === 'coord_hunt' && data.coordFeedback) {
        setCoordHistory((prev) => [...prev, data.coordFeedback]);
      }

      if (!data.finished) {
        playWrong();
        setAttempts((a) => a + 1);
        if (typeof answer === 'string') {
          setWrongPicks((prev) => (prev.includes(answer) ? prev : [...prev, answer]));
        }
        if (attempts + 1 >= 4) {
          // Auto-finalize on 4th failed attempt
          await submitAnswer(answer, true);
        }
        return;
      }

      setSummary(data);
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
        guessedCodes: data.guessedCodes ?? [],
      });
    } finally {
      setBusy(false);
    }
  };

  const moveRankItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= rankOrder.length) return;
    playClick();
    const copy = [...rankOrder];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setRankOrder(copy);
  };

  const assignCountryToSlot = (slotIdx: number, code: string | null) => {
    playClick();
    setMatchSlots((prev) =>
      prev.map((curr, idx) => {
        if (idx === slotIdx) return code;
        if (code && curr === code) return null;
        return curr;
      }),
    );
    setArmedCountry(null);
  };

  const mapStates = useMemo(() => {
    const s: Record<string, CountryMapState> = {};
    if (puzzle.type === 'map') {
      for (const c of puzzle.focusCodes ?? []) s[c] = 'dim';
      for (const w of wrongPicks) s[w] = 'bad';
      if (puzzle.hiddenTargetCode) {
        s[puzzle.hiddenTargetCode] = summary?.won ? 'good' : 'reveal';
      }
    }
    return s;
  }, [puzzle, wrongPicks, summary]);

  const typeBadge = {
    logic: 'TIPO A · LOGICA GEOGRAFICA',
    odd: 'TIPO B · INTRUSO (ODD ONE OUT)',
    connection: 'TIPO C · CONNESSIONI NASCOSTE',
    map: 'TIPO D · MAP LOGIC',
    ranking: 'TIPO E · CLASSIFICA GEOGRAFICA',
    border_sieve: 'TIPO F · CROCEVIA DI CONFINI',
    coord_hunt: 'TIPO G · RADAR ASTRONOMICO',
    stat_match: 'TIPO H · DOSSIER INCROCIATI',
  }[puzzle.type];

  const countryByCode = useMemo(
    () => Object.fromEntries((puzzle.countries ?? []).map((c) => [c.code, c])),
    [puzzle.countries],
  );

  const filledMatchCount = matchSlots.filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="px-panel good p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="tag good">{typeBadge}</span>
          <span className="tag sand">{puzzle.difficulty.toUpperCase()} · TENTATIVI: {attempts}</span>
        </div>
        <h2 className="h-title text-2xl sm:text-3xl text-[var(--ink)]">
          {lang === 'it' ? puzzle.titleIt : puzzle.titleEn}
        </h2>
        <p className="text-base text-[var(--muted)]">
          {lang === 'it' ? puzzle.promptIt : puzzle.promptEn}
        </p>

        {!summary && (
          <div className="pt-1">
            {!showHint ? (
              <button
                type="button"
                onClick={() => {
                  playHint();
                  setShowHint(true);
                }}
                className="px-btn sky sm"
              >
                <PixelIcon name="bulb" size={14} />
                <span>{t.common.hint} (-150 PTS)</span>
              </button>
            ) : (
              <div className="px-inset p-3 border border-[var(--sky)] text-sm text-[var(--sky)]">
                <strong>Suggerimento:</strong> {lang === 'it' ? puzzle.hintIt : puzzle.hintEn}
              </div>
            )}
          </div>
        )}
      </div>

      {/* TYPE A: LOGIC */}
      {puzzle.type === 'logic' && (
        <div className="px-panel p-5 space-y-4">
          <div className="space-y-2">
            {puzzle.conditions?.map((cond) => {
              const status = logicFeedback?.results[cond.id];
              return (
                <div
                  key={cond.id}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 border text-sm ${
                    status === true
                      ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,var(--panel))]'
                      : status === false
                        ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,var(--panel))]'
                        : 'border-[var(--line)] bg-[var(--panel2)]'
                  }`}
                >
                  <span>{lang === 'it' ? cond.labelIt : cond.labelEn}</span>
                  {status !== undefined && (
                    <PixelIcon name={status ? 'check' : 'cross'} size={16} />
                  )}
                </div>
              );
            })}
          </div>

          {logicFeedback && !summary && (
            <div className="text-xs font-pixel text-[var(--sand)]">
              Ultimo tentativo: {LITE_BY[logicFeedback.guessCode]?.it ?? logicFeedback.guessCode} — verifica i vincoli in rosso sopra!
            </div>
          )}

          {!summary && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <CountrySearch
                  onSelect={(c) => submitAnswer(c.code)}
                  excludeCodes={wrongPicks}
                  lang={lang}
                  disabled={busy}
                  placeholder={lang === 'it' ? 'Cerca lo Stato soluzione...' : 'Search matching country...'}
                />
              </div>
              <button
                type="button"
                onClick={() => submitAnswer('', true)}
                className="px-btn coral sm"
                disabled={busy}
              >
                {t.common.giveUp}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TYPE B: ODD ONE OUT */}
      {puzzle.type === 'odd' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {puzzle.options?.map((opt) => {
            const isWrong = wrongPicks.includes(opt.code);
            const isCorrect = summary?.correctAnswer === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                disabled={busy || Boolean(summary) || isWrong}
                onClick={() => submitAnswer(opt.code)}
                className={`px-panel p-4 flex items-center gap-3 text-left transition-transform hover:-translate-y-0.5 cursor-pointer ${
                  isCorrect ? 'good' : isWrong ? 'bad opacity-60' : ''
                }`}
              >
                <img src={opt.flag} alt={opt.code} className="w-10 h-7 object-cover border border-[var(--line)]" />
                <div>
                  <div className="font-pixel text-base font-bold">
                    {lang === 'it' ? opt.nameIt : opt.nameEn}
                  </div>
                  <div className="font-micro text-[8px] text-[var(--muted)]">{opt.code}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TYPE C: HIDDEN CONNECTIONS */}
      {puzzle.type === 'connection' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {puzzle.countries?.map((c) => (
              <div key={c.code} className="px-panel flat p-3 flex items-center gap-2.5">
                <img src={c.flag} alt={c.code} className="w-8 h-5 object-cover border border-[var(--line)]" />
                <span className="font-pixel text-sm font-bold">{lang === 'it' ? c.nameIt : c.nameEn}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {puzzle.choices?.map((ch) => {
              const isCorrect = summary?.correctAnswer === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={busy || Boolean(summary)}
                  onClick={() => submitAnswer(ch.id, true)}
                  className={`px-panel w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:border-[var(--sand)] ${
                    isCorrect ? 'good' : ''
                  }`}
                >
                  <span className="text-sm sm:text-base">{lang === 'it' ? ch.labelIt : ch.labelEn}</span>
                  <span className="font-micro text-[9px] text-[var(--sand)] uppercase">{ch.id}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TYPE D: MAP LOGIC */}
      {puzzle.type === 'map' && (
        <div className="space-y-4">
          <WorldMap
            countryStates={mapStates}
            focusCodes={puzzle.focusCodes}
            pulseCodes={puzzle.hiddenTargetCode ? [puzzle.hiddenTargetCode] : []}
            showLabels={Boolean(summary)}
            onCountryClick={(code) => {
              if (!summary) submitAnswer(code);
            }}
            lang={lang}
            height={380}
          />
          {!summary && (
            <div className="px-panel p-4 flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <CountrySearch
                  onSelect={(c) => submitAnswer(c.code)}
                  excludeCodes={wrongPicks}
                  lang={lang}
                  disabled={busy}
                  placeholder={lang === 'it' ? 'Clicca sulla mappa o digita lo Stato evidenziato...' : 'Click on map or type highlighted country...'}
                />
              </div>
              <button type="button" onClick={() => submitAnswer('', true)} className="px-btn coral sm">
                {t.common.giveUp}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TYPE E: GEOGRAPHIC RANKING */}
      {puzzle.type === 'ranking' && (
        <div className="px-panel p-5 space-y-3">
          <div className="font-micro text-[8px] text-[var(--muted)]">
            POSIZIONA DAL #1 (ALTO) AL #{rankOrder.length} (BASSO) CON LE FRECCE
          </div>
          <div className="space-y-2">
            {rankOrder.map((c, idx) => {
              const expectedList = Array.isArray(summary?.correctAnswer) ? summary.correctAnswer : [];
              const exactOk = summary ? expectedList[idx] === c.code : null;
              return (
                <div
                  key={c.code}
                  className={`px-inset p-3 border flex items-center justify-between gap-3 ${
                    exactOk === true
                      ? 'border-[var(--good)]'
                      : exactOk === false
                        ? 'border-[var(--bad)]'
                        : 'border-[var(--line)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="tag sand">#{idx + 1}</span>
                    <img src={c.flag} alt={c.code} className="w-8 h-5 object-cover border border-[var(--line)]" />
                    <span className="font-pixel text-base font-bold">
                      {lang === 'it' ? c.nameIt : c.nameEn}
                    </span>
                  </div>

                  {!summary && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveRankItem(idx, -1)}
                        className="px-2.5 py-1 border border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)] disabled:opacity-30 cursor-pointer font-pixel"
                        aria-label="Move up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={idx === rankOrder.length - 1}
                        onClick={() => moveRankItem(idx, 1)}
                        className="px-2.5 py-1 border border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)] disabled:opacity-30 cursor-pointer font-pixel"
                        aria-label="Move down"
                      >
                        ▼
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!summary && (
            <button
              type="button"
              disabled={busy}
              onClick={() => submitAnswer(rankOrder.map((r) => r.code), true)}
              className="px-btn lime w-full"
            >
              {t.common.submit}
            </button>
          )}
        </div>
      )}

      {/* TYPE F: BORDER SIEVE (Crocevia di Confini) */}
      {puzzle.type === 'border_sieve' && (
        <div className="px-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-micro text-[8px] text-[var(--sky)]">
              {lang === 'it'
                ? 'TRIANGOLAZIONE TERRESTRE · CONFINA CON TUTTI E 3'
                : 'LAND BORDER TRIANGULATION · MUST BORDER ALL 3'}
            </span>
            <span className="tag sand">
              {summary && typeof summary.correctAnswer === 'string'
                ? `✓ ${lang === 'it' ? LITE_BY[summary.correctAnswer]?.it ?? summary.correctAnswer : LITE_BY[summary.correctAnswer]?.en ?? summary.correctAnswer}`
                : '? SNODO MISTERIOSO'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {puzzle.countries?.map((c) => {
              const check = borderFeedback?.checks.find((b) => b.code === c.code);
              return (
                <div
                  key={c.code}
                  className={`px-inset p-3.5 border flex items-center justify-between gap-2 ${
                    check?.passed === true
                      ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,var(--panel))]'
                      : check?.passed === false
                        ? 'border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_12%,var(--panel))]'
                        : 'border-[var(--line)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={c.flag} alt={c.code} className="w-9 h-6 object-cover border border-[var(--line)] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-pixel text-sm font-bold truncate">
                        {lang === 'it' ? c.nameIt : c.nameEn}
                      </div>
                      <div className="font-micro text-[7px] text-[var(--muted)]">
                        {check === undefined
                          ? lang === 'it'
                            ? 'CONFINE RICHIESTO'
                            : 'REQUIRED BORDER'
                          : check.passed
                            ? 'CONFINA'
                            : 'NON CONFINA'}
                      </div>
                    </div>
                  </div>
                  {check !== undefined && (
                    <PixelIcon name={check.passed ? 'check' : 'cross'} size={16} />
                  )}
                </div>
              );
            })}
          </div>

          {borderFeedback && !summary && (
            <div className="text-xs font-pixel text-[var(--sand)]">
              Ultimo tentativo: {LITE_BY[borderFeedback.guessCode]?.it ?? borderFeedback.guessCode} — controlla quali confini corrispondono!
            </div>
          )}

          {!summary && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <CountrySearch
                  onSelect={(c) => submitAnswer(c.code)}
                  excludeCodes={wrongPicks}
                  lang={lang}
                  disabled={busy}
                  placeholder={
                    lang === 'it'
                      ? 'Digita lo Stato che collega tutti e 3...'
                      : 'Type the country bordering all 3...'
                  }
                />
              </div>
              <button
                type="button"
                onClick={() => submitAnswer('', true)}
                className="px-btn coral sm"
                disabled={busy}
              >
                {t.common.giveUp}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TYPE G: COORD HUNT (Radar Astronomico) */}
      {puzzle.type === 'coord_hunt' && puzzle.coordClue && (
        <div className="px-panel p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="px-inset p-3 border border-[var(--sand)]">
              <div className="font-micro text-[7px] text-[var(--muted)]">LATITUDINE</div>
              <div className="font-pixel text-base font-bold text-[var(--sand)] mt-0.5">
                {puzzle.coordClue.latLabel}
              </div>
            </div>
            <div className="px-inset p-3 border border-[var(--sky)]">
              <div className="font-micro text-[7px] text-[var(--muted)]">LONGITUDINE</div>
              <div className="font-pixel text-base font-bold text-[var(--sky)] mt-0.5">
                {puzzle.coordClue.lngLabel}
              </div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[7px] text-[var(--muted)]">FUSO SOLARE</div>
              <div className="font-pixel text-sm font-bold text-[var(--good)] mt-0.5">
                {puzzle.coordClue.solarUtc}
              </div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[7px] text-[var(--muted)]">EMISFERO</div>
              <div className="font-pixel text-xs font-bold text-[var(--ink)] mt-0.5">
                {lang === 'it' ? puzzle.coordClue.hemisphereIt : puzzle.coordClue.hemisphereEn}
              </div>
            </div>
          </div>

          <div className="px-inset p-3 border border-[var(--line)] text-xs sm:text-sm text-[var(--sky)] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>TELEMETRIA:</strong>{' '}
              {lang === 'it' ? puzzle.coordClue.telemetryIt : puzzle.coordClue.telemetryEn}
            </span>
            {(puzzle.coordClue.crossesIt.length > 0) && (
              <span className="tag good">
                {(lang === 'it' ? puzzle.coordClue.crossesIt : puzzle.coordClue.crossesEn).join(' · ')}
              </span>
            )}
          </div>

          {/* Blind Graticule Radar SVG (no continents shown) */}
          <div className="px-inset border-2 border-[var(--line)] bg-[var(--ocean)] relative overflow-hidden">
            <svg viewBox="0 0 360 180" className="block w-full h-[210px] sm:h-[260px]">
              {/* Longitude vertical grid lines every 30° */}
              {Array.from({ length: 11 }, (_, i) => (i + 1) * 30).map((gx) => (
                <line
                  key={`vx-${gx}`}
                  x1={gx}
                  y1={0}
                  x2={gx}
                  y2={180}
                  stroke={gx === 180 ? 'rgba(98,185,232,0.55)' : 'rgba(98,185,232,0.16)'}
                  strokeDasharray={gx === 180 ? '3 2' : '2 3'}
                  strokeWidth={gx === 180 ? 0.9 : 0.6}
                />
              ))}
              {/* Latitude horizontal grid lines every 30° */}
              {[30, 60, 90, 120, 150].map((gy) => (
                <line
                  key={`hy-${gy}`}
                  x1={0}
                  y1={gy}
                  x2={360}
                  y2={gy}
                  stroke={gy === 90 ? 'rgba(230,196,122,0.65)' : 'rgba(98,185,232,0.16)'}
                  strokeDasharray={gy === 90 ? '4 2' : '2 3'}
                  strokeWidth={gy === 90 ? 1 : 0.6}
                />
              ))}
              {/* Tropics */}
              <line x1={0} y1={66.6} x2={360} y2={66.6} stroke="rgba(230,196,122,0.22)" strokeDasharray="2 4" strokeWidth={0.6} />
              <line x1={0} y1={113.4} x2={360} y2={113.4} stroke="rgba(230,196,122,0.22)" strokeDasharray="2 4" strokeWidth={0.6} />

              {/* Subtle axis labels */}
              <text x={4} y={88} fill="rgba(230,196,122,0.75)" fontSize={5} fontFamily="monospace">EQUATORE 0°</text>
              <text x={182} y={8} fill="rgba(98,185,232,0.8)" fontSize={5} fontFamily="monospace">PM 0°</text>

              {/* Target Coordinate Reticle */}
              {(() => {
                const tx = puzzle.coordClue.lng + 180;
                const ty = 90 - puzzle.coordClue.lat;
                return (
                  <g>
                    <line x1={tx} y1={0} x2={tx} y2={180} stroke="rgba(230,196,122,0.35)" strokeWidth={0.7} />
                    <line x1={0} y1={ty} x2={360} y2={ty} stroke="rgba(230,196,122,0.35)" strokeWidth={0.7} />
                    <rect x={tx - 5} y={ty - 5} width={10} height={10} fill="none" stroke="var(--sand)" strokeWidth={1.2} />
                    <rect x={tx - 2} y={ty - 2} width={4} height={4} fill="var(--sand)" />
                  </g>
                );
              })()}

              {/* Previous Guess Pins + Vector Lines */}
              {coordHistory.map((h) => {
                const gx = h.lng + 180;
                const gy = 90 - h.lat;
                const tx = puzzle.coordClue!.lng + 180;
                const ty = 90 - puzzle.coordClue!.lat;
                return (
                  <g key={h.guessCode}>
                    <line
                      x1={gx}
                      y1={gy}
                      x2={tx}
                      y2={ty}
                      stroke="var(--bad)"
                      strokeDasharray="2 2"
                      strokeWidth={0.9}
                      opacity={0.75}
                    />
                    <rect x={gx - 2.5} y={gy - 2.5} width={5} height={5} fill="var(--bad)" stroke="#0b0e13" strokeWidth={0.7} />
                  </g>
                );
              })}
            </svg>
          </div>

          {coordHistory.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {coordHistory.map((h) => (
                <span key={h.guessCode} className="tag">
                  {lang === 'it' ? h.nameIt : h.nameEn}: {h.distanceKm.toLocaleString('it-IT')} km {h.arrow}
                </span>
              ))}
            </div>
          )}

          {!summary && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <CountrySearch
                  onSelect={(c) => submitAnswer(c.code)}
                  excludeCodes={wrongPicks}
                  lang={lang}
                  disabled={busy}
                  placeholder={
                    lang === 'it'
                      ? 'Digita lo Stato alle coordinate indicate...'
                      : 'Type the country matching these coordinates...'
                  }
                />
              </div>
              <button
                type="button"
                onClick={() => submitAnswer('', true)}
                className="px-btn coral sm"
                disabled={busy}
              >
                {t.common.giveUp}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TYPE H: STAT MATCH (Dossier Incrociati 4x4) */}
      {puzzle.type === 'stat_match' && puzzle.dossiers && puzzle.countries && (
        <div className="px-panel p-5 space-y-4">
          {!summary && (
            <>
              <div className="font-micro text-[8px] text-[var(--muted)]">
                SELEZIONA UN PAESE E TOCCHA IL DOSSIER CORRISPONDENTE (OPPURE USA I PULSANTI NELLA SCHEDA)
              </div>
              <div className="flex flex-wrap gap-2">
                {puzzle.countries.map((c) => {
                  const placedAt = matchSlots.indexOf(c.code);
                  const isArmed = armedCountry === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        playClick();
                        setArmedCountry(isArmed ? null : c.code);
                      }}
                      className={`px-3 py-2 border-2 flex items-center gap-2 font-pixel text-sm cursor-pointer transition-all ${
                        isArmed
                          ? 'border-[var(--sand)] bg-[color-mix(in_srgb,var(--sand)_22%,var(--panel))] text-[var(--sand)]'
                          : placedAt !== -1
                            ? 'border-[var(--good)] bg-[var(--panel2)] text-[var(--good)] opacity-80'
                            : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]'
                      }`}
                    >
                      <img src={c.flag} alt={c.code} className="w-6 h-4 object-cover border border-[var(--line)]" />
                      <span>{lang === 'it' ? c.nameIt : c.nameEn}</span>
                      {placedAt !== -1 && (
                        <span className="font-micro text-[7px] text-[var(--good)]">#{placedAt + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {puzzle.dossiers.map((dos, idx) => {
              const assignedCode = matchSlots[idx];
              const assignedCountry = assignedCode ? countryByCode[assignedCode] : null;
              const expectedList = Array.isArray(summary?.correctAnswer) ? summary.correctAnswer : [];
              const expectedCode = summary ? expectedList[idx] : undefined;
              const expectedCountry = expectedCode ? countryByCode[expectedCode] : null;
              const isMatchOk = summary ? assignedCode === expectedCode : null;

              return (
                <div
                  key={dos.slotIndex}
                  onClick={() => {
                    if (summary || !armedCountry) return;
                    assignCountryToSlot(idx, armedCountry);
                  }}
                  className={`px-inset p-3.5 border-2 space-y-2.5 transition-colors ${
                    isMatchOk === true
                      ? 'border-[var(--good)]'
                      : isMatchOk === false
                        ? 'border-[var(--bad)]'
                        : armedCountry
                          ? 'border-[var(--sky)] cursor-pointer hover:border-[var(--sand)]'
                          : 'border-[var(--line)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tag sand">DOSSIER #{idx + 1}</span>
                    {assignedCountry ? (
                      <div className="flex items-center gap-1.5">
                        <img src={assignedCountry.flag} alt={assignedCountry.code} className="w-6 h-4 object-cover border border-[var(--line)]" />
                        <span className="font-pixel text-sm font-bold text-[var(--ink)]">
                          {lang === 'it' ? assignedCountry.nameIt : assignedCountry.nameEn}
                        </span>
                        {!summary && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              assignCountryToSlot(idx, null);
                            }}
                            className="ml-1 px-1.5 py-0.5 border border-[var(--line)] text-[10px] font-micro text-[var(--bad)] cursor-pointer"
                            aria-label="Clear"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="font-micro text-[7px] text-[var(--muted)]">NON ASSEGNATO</span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--ink)] leading-snug">
                    {lang === 'it' ? dos.clueIt : dos.clueEn}
                  </p>

                  {!summary && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {puzzle.countries!.map((c) => {
                        const selectedHere = assignedCode === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              assignCountryToSlot(idx, selectedHere ? null : c.code);
                            }}
                            className={`px-2 py-1 border text-[11px] font-pixel flex items-center gap-1 cursor-pointer ${
                              selectedHere
                                ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_18%,var(--panel))] text-[var(--good)]'
                                : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <img src={c.flag} alt={c.code} className="w-4 h-3 object-cover" />
                            <span>{lang === 'it' ? c.nameIt : c.nameEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {summary && !isMatchOk && expectedCountry && (
                    <div className="text-xs font-pixel text-[var(--good)]">
                      Soluzione: {lang === 'it' ? expectedCountry.nameIt : expectedCountry.nameEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!summary && (
            <button
              type="button"
              disabled={busy || filledMatchCount < puzzle.dossiers.length}
              onClick={() =>
                submitAnswer(
                  matchSlots.map((c) => c ?? ''),
                  true,
                )
              }
              className="px-btn lime w-full disabled:opacity-50"
            >
              {lang === 'it'
                ? `CONFERMA ABBINAMENTI (${filledMatchCount}/${puzzle.dossiers.length})`
                : `CONFIRM PAIRINGS (${filledMatchCount}/${puzzle.dossiers.length})`}
            </button>
          )}
        </div>
      )}

      {/* FINAL EXPLANATION & SUMMARY */}
      {summary && (
        <div className={`px-panel p-6 space-y-4 anim-pop ${summary.won ? 'good' : 'bad'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <PixelIcon name={summary.won ? 'trophy' : 'cross'} size={34} />
              <div>
                <h3 className="h-title text-2xl text-[var(--sand)]">
                  {summary.won ? t.common.victory : 'SOLUZIONE SVELATA'}
                </h3>
                <div className="text-xs text-[var(--muted)]">Precisione: {summary.accuracy}%</div>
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

          <div className="px-inset p-4 border border-[var(--line)] text-sm leading-relaxed">
            <div className="font-micro text-[8px] text-[var(--sky)] mb-1">SPIEGAZIONE GEOGRAFICA</div>
            <p>{lang === 'it' ? summary.explanationIt : summary.explanationEn}</p>
          </div>

          {!isDaily && (
            <div className="flex flex-wrap gap-3">
              {onPlayAgain && (
                <button type="button" onClick={onPlayAgain} className="px-btn lime">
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
