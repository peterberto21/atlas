'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BorderlinkGame, type BorderlinkPuzzleClient } from '@/components/games/BorderlinkGame';
import { DetectiveGame, type DetectivePuzzleClient } from '@/components/games/DetectiveGame';
import { LabGame } from '@/components/games/LabGame';
import { ShareCardModal } from '@/components/ShareCardModal';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick, playVictory } from '@/lib/audio';
import type { LabPuzzlePublic } from '@/engine/lab';

interface StageResult {
  score: number;
  maxScore: number;
  accuracy: number;
  timeMs: number;
  won: boolean;
}

interface DailyApiResponse {
  dateKey: string;
  isToday: boolean;
  challengeNumber: number;
  completedCount: number;
  dailyRank: number | null;
  challenge: {
    borderlink: BorderlinkPuzzleClient;
    detective: DetectivePuzzleClient;
    lab: LabPuzzlePublic;
  };
  progress: {
    borderlink: StageResult | null;
    detective: StageResult | null;
    lab: StageResult | null;
    totalScore: number;
    totalTimeMs: number;
    completed: boolean;
  };
  archive: { dateKey: string; completed: boolean; totalScore: number }[];
}

export default function DailyPage() {
  const { user, notifyAchievements, refreshUser, triggerParticles } = useApp();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [data, setData] = useState<DailyApiResponse | null>(null);
  const [activeStage, setActiveStage] = useState<'borderlink' | 'detective' | 'lab' | 'summary'>('borderlink');
  const [lastXp, setLastXp] = useState(0);
  const [showShare, setShowShare] = useState(false);

  const loadDaily = useCallback(async (date?: string) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await fetch(`/api/daily${qs}`, { cache: 'no-store' });
    if (!res.ok) return;
    const json: DailyApiResponse = await res.json();
    setData(json);
    setSelectedDate(json.dateKey);
    if (json.progress.completed) {
      setActiveStage('summary');
    } else if (!json.progress.borderlink) {
      setActiveStage('borderlink');
    } else if (!json.progress.detective) {
      setActiveStage('detective');
    } else {
      setActiveStage('lab');
    }
  }, []);

  useEffect(() => {
    loadDaily();
  }, [loadDaily]);

  const recordStage = async (
    stage: 'borderlink' | 'detective' | 'lab',
    res: { won: boolean; score: number; maxScore: number; accuracy: number; timeMs: number; guessedCodes: string[] },
  ) => {
    if (!data) return;
    const resp = await fetch('/api/daily', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateKey: data.dateKey,
        stage,
        result: res,
      }),
    });
    const out = await resp.json();
    if (resp.ok) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              progress: out.progress,
              dailyRank: out.dailyRank ?? prev.dailyRank,
            }
          : prev,
      );
      if (out.xpEarned) setLastXp(out.xpEarned);
      if (out.newAchievements?.length) notifyAchievements(out.newAchievements);
      if (out.progress?.completed) {
        playVictory();
        triggerParticles();
      }
      refreshUser();
    }
  };

  if (!data) {
    return (
      <div className="wrap py-12 text-center font-pixel text-[var(--muted)]">
        Caricamento Sfida Giornaliera...
      </div>
    );
  }

  const p = data.progress;
  const avgAccuracy = Math.round(
    ([p.borderlink?.accuracy ?? 0, p.detective?.accuracy ?? 0, p.lab?.accuracy ?? 0].reduce((a, b) => a + b, 0)) / 3,
  );

  return (
    <div className="wrap py-8 max-w-5xl space-y-6">
      {/* Daily Header */}
      <div className="px-panel hot p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PixelIcon name="calendar" size={38} />
            <div>
              <div className="eyebrow">
                SFIDA QUOTIDIANA #{data.challengeNumber} · {data.dateKey} {!data.isToday && '(ARCHIVIO)'}
              </div>
              <h1 className="h-title text-2xl sm:text-3xl text-[var(--sand)]">
                DAILY CHALLENGE
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="tag sand">DIFFICOLTÀ GIORNALIERA FISSA</span>
            <Link href="/#modes" onClick={() => playClick()} className="px-btn sm">
              Scegli difficoltà in Gioco Libero →
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveStage('borderlink');
            }}
            className={`px-btn sm ${activeStage === 'borderlink' ? 'primary' : p.borderlink ? 'lime' : ''}`}
          >
            1. Borderlink {p.borderlink ? `(${p.borderlink.score})` : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveStage('detective');
            }}
            className={`px-btn sm ${activeStage === 'detective' ? 'sky' : p.detective ? 'lime' : ''}`}
          >
            2. Detective {p.detective ? `(${p.detective.score})` : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveStage('lab');
            }}
            className={`px-btn sm ${activeStage === 'lab' ? 'lime' : p.lab ? 'lime' : ''}`}
          >
            3. Geo Lab {p.lab ? `(${p.lab.score})` : ''}
          </button>
          {p.completed && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveStage('summary');
              }}
              className={`px-btn sm ${activeStage === 'summary' ? 'primary' : ''}`}
            >
              Riepilogo
            </button>
          )}
        </div>
      </div>

      {/* Stage Area */}
      {activeStage === 'borderlink' && (
        <div className="space-y-4">
          {p.borderlink ? (
            <div className="px-panel good p-6 text-center space-y-3">
              <div className="eyebrow">PROVA 1 COMPLETATA</div>
              <div className="h-title text-3xl text-[var(--good)]">{p.borderlink.score} / 1000 PTS</div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveStage(p.detective ? (p.lab ? 'summary' : 'lab') : 'detective');
                }}
                className="px-btn primary"
              >
                Vai alla Prova Successiva →
              </button>
            </div>
          ) : (
            <BorderlinkGame
              puzzle={data.challenge.borderlink}
              isDaily
              onComplete={(res) => recordStage('borderlink', res)}
            />
          )}
        </div>
      )}

      {activeStage === 'detective' && (
        <div className="space-y-4">
          {p.detective ? (
            <div className="px-panel good p-6 text-center space-y-3">
              <div className="eyebrow">PROVA 2 COMPLETATA</div>
              <div className="h-title text-3xl text-[var(--sky)]">{p.detective.score} / 1000 PTS</div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveStage(p.lab ? 'summary' : 'lab');
                }}
                className="px-btn sky"
              >
                Vai alla Prova 3 →
              </button>
            </div>
          ) : (
            <DetectiveGame
              puzzle={data.challenge.detective}
              isDaily
              onComplete={(res) => recordStage('detective', res)}
            />
          )}
        </div>
      )}

      {activeStage === 'lab' && (
        <div className="space-y-4">
          {p.lab ? (
            <div className="px-panel good p-6 text-center space-y-3">
              <div className="eyebrow">PROVA 3 COMPLETATA</div>
              <div className="h-title text-3xl text-[var(--good)]">{p.lab.score} / 1000 PTS</div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveStage('summary');
                }}
                className="px-btn primary"
              >
                Vedi Riepilogo Finale →
              </button>
            </div>
          ) : (
            <LabGame
              puzzle={data.challenge.lab}
              isDaily
              onComplete={(res) => recordStage('lab', res)}
            />
          )}
        </div>
      )}

      {activeStage === 'summary' && p.completed && (
        <div className="px-panel hot p-6 sm:p-8 space-y-6 anim-pop">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <PixelIcon name="trophy" size={44} />
              <div>
                <div className="eyebrow">SFIDA COMPLETATA · #{data.challengeNumber}</div>
                <h2 className="h-title text-3xl text-[var(--sand)]">RISULTATO GIORNALIERO</h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                setShowShare(true);
              }}
              className="px-btn primary"
            >
              <PixelIcon name="share" size={16} />
              <span>CONDIVIDI SCHEDA PIXEL</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[8px] text-[var(--muted)]">PUNTEGGIO</div>
              <div className="stat-n text-2xl text-[var(--good)]">{p.totalScore}/3000</div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[8px] text-[var(--muted)]">TEMPO TOTALE</div>
              <div className="stat-n text-2xl text-[var(--sky)]">{Math.round(p.totalTimeMs / 1000)}s</div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[8px] text-[var(--muted)]">PRECISIONE</div>
              <div className="stat-n text-2xl text-[var(--ink)]">{avgAccuracy}%</div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[8px] text-[var(--muted)]">CLASSIFICA</div>
              <div className="stat-n text-2xl text-[var(--sand)]">#{data.dailyRank ?? 1}</div>
            </div>
            <div className="px-inset p-3 border border-[var(--line)]">
              <div className="font-micro text-[8px] text-[var(--muted)]">STREAK / XP</div>
              <div className="stat-n text-2xl text-[var(--bad)]">
                {user?.streakCurrent ?? 1}d {lastXp > 0 ? `· +${lastXp}` : ''}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="px-panel flat p-4">
              <div className="font-micro text-[8px] text-[var(--sand)]">1. BORDERLINK</div>
              <div className="stat-n text-2xl mt-1">{p.borderlink?.score ?? 0} PTS</div>
              <div className="text-xs text-[var(--muted)]">Precisione: {p.borderlink?.accuracy ?? 0}%</div>
            </div>
            <div className="px-panel flat p-4">
              <div className="font-micro text-[8px] text-[var(--sky)]">2. COUNTRY DETECTIVE</div>
              <div className="stat-n text-2xl mt-1">{p.detective?.score ?? 0} PTS</div>
              <div className="text-xs text-[var(--muted)]">Precisione: {p.detective?.accuracy ?? 0}%</div>
            </div>
            <div className="px-panel flat p-4">
              <div className="font-micro text-[8px] text-[var(--good)]">3. GEOGRAPHY LAB</div>
              <div className="stat-n text-2xl mt-1">{p.lab?.score ?? 0} PTS</div>
              <div className="text-xs text-[var(--muted)]">Precisione: {p.lab?.accuracy ?? 0}%</div>
            </div>
          </div>
        </div>
      )}

      {/* 7-Day Archive */}
      <div className="px-panel p-5 space-y-3">
        <div className="eyebrow">ARCHIVIO ULTIME 7 SFIDE</div>
        <div className="flex flex-wrap gap-2">
          {data.archive.map((a) => (
            <button
              key={a.dateKey}
              type="button"
              onClick={() => {
                playClick();
                loadDaily(a.dateKey);
              }}
              className={`px-btn sm ${selectedDate === a.dateKey ? 'primary' : a.completed ? 'lime' : ''}`}
            >
              <span>{a.dateKey}</span>
              {a.completed && <span>({a.totalScore})</span>}
            </button>
          ))}
        </div>
      </div>

      {showShare && (
        <ShareCardModal
          dateKey={data.dateKey}
          challengeNumber={data.challengeNumber}
          totalScore={p.totalScore}
          totalTimeMs={p.totalTimeMs}
          dailyRank={data.dailyRank}
          streak={user?.streakCurrent ?? 1}
          stages={{
            borderlink: p.borderlink,
            detective: p.detective,
            lab: p.lab,
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
