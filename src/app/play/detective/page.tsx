'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DetectiveGame, type DetectivePuzzleClient } from '@/components/games/DetectiveGame';
import { DifficultySelector } from '@/components/DifficultySelector';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { Difficulty } from '@/lib/progression';

const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);

const DESCRIPTIONS_IT: Record<Difficulty, string> = {
  easy: 'Stati molto noti e riconoscibili',
  medium: 'Geografia intermedia',
  hard: 'Caratteristiche geopolitiche mirate',
  expert: 'Paesi meno intuitivi',
  impossible: 'Microstati e sfide estreme',
};

const DESCRIPTIONS_EN: Record<Difficulty, string> = {
  easy: 'Well-known nations',
  medium: 'Intermediate geography',
  hard: 'Specific geopolitical traits',
  expert: 'Lesser-known states',
  impossible: 'Microstates & extreme cases',
};

function DetectiveContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { lang, t, notifyAchievements } = useApp();

  const campaignChapter = params.get('campaign');
  const campaignLevel = params.get('level');
  const codeParam = params.get('code');
  const autostartParam = params.get('autostart') === '1';
  const rawDiff = params.get('difficulty') as Difficulty | null;
  const diffParam: Difficulty = rawDiff && VALID_DIFFS.has(rawDiff) ? rawDiff : 'medium';

  const [difficulty, setDifficulty] = useState<Difficulty>(diffParam);
  const [puzzle, setPuzzle] = useState<DetectivePuzzleClient | null>(null);
  const [loading, setLoading] = useState(false);

  const startMatch = async (diff: Difficulty, specificCode?: string | null) => {
    setDifficulty(diff);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ difficulty: diff });
      if (specificCode) qs.set('code', specificCode);
      const res = await fetch(`/api/game/detective?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      setPuzzle(data.puzzle);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeParam) {
      startMatch(diffParam, codeParam);
    } else if (autostartParam) {
      startMatch(diffParam);
    }
  }, [codeParam, autostartParam, diffParam]);

  const handleComplete = async (res: { won: boolean; score: number }) => {
    if (campaignChapter && campaignLevel && res.won) {
      const resp = await fetch('/api/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterId: campaignChapter,
          levelId: campaignLevel,
          score: res.score,
          won: res.won,
        }),
      });
      const data = await resp.json();
      if (data.newAchievements?.length) notifyAchievements(data.newAchievements);
    }
  };

  return (
    <div className="wrap py-6 sm:py-8 max-w-5xl">
      {!puzzle ? (
        <div className="px-panel sky p-5 sm:p-8 space-y-6 anim-up">
          <div className="flex items-center gap-3">
            <PixelIcon name="detective" size={40} />
            <div>
              <div className="eyebrow">MODALITÀ 02 · DEDUZIONE</div>
              <h1 className="h-title text-3xl sm:text-4xl text-[var(--sky)]">COUNTRY DETECTIVE</h1>
            </div>
          </div>

          <div className="px-inset p-4 border border-[var(--line)] space-y-2 text-sm">
            <div className="font-pixel text-base text-[var(--sand)]">{t.common.rules}</div>
            <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
              <li>Parti con 1 solo indizio geografico su posizione, mari e numero di confini.</li>
              <li>Hai 6 tentativi: ogni risposta errata mostra distanza e direzione e sblocca automaticamente un nuovo indizio (fino a sagoma, colori bandiera e mappa muta).</li>
              <li>Meno tentativi usi, più punti ottieni (da 1000 PTS al 1° tentativo fino a 250 PTS al 6°).</li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{t.common.selectDiff}</span>
              <span className="tag">{difficulty.toUpperCase()}</span>
            </div>
            <DifficultySelector
              value={difficulty}
              onChange={setDifficulty}
              variant="cards"
              descriptions={lang === 'it' ? DESCRIPTIONS_IT : DESCRIPTIONS_EN}
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                playClick();
                startMatch(difficulty);
              }}
              className="px-btn sky lg"
            >
              <PixelIcon name="detective" size={18} />
              <span>{loading ? t.common.loading : `${t.common.startGame} (${difficulty.toUpperCase()})`}</span>
            </button>
            <button type="button" onClick={() => router.push('/')} className="px-btn lg">
              {t.common.backHome}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                if (campaignChapter) router.push(`/campaign/${campaignChapter}`);
                else setPuzzle(null);
              }}
              className="px-btn sm"
            >
              ← {campaignChapter ? 'Capitolo' : 'Regole & Difficoltà'}
            </button>

            {!campaignChapter ? (
              <DifficultySelector
                value={puzzle.difficulty}
                onChange={(d) => startMatch(d)}
                variant="bar"
                disabled={loading}
              />
            ) : (
              <span className="tag">DETECTIVE · {puzzle.difficulty.toUpperCase()}</span>
            )}
          </div>

          <DetectiveGame
            puzzle={puzzle}
            onComplete={handleComplete}
            onPlayAgain={() => startMatch(difficulty)}
            onBack={() => router.push(campaignChapter ? `/campaign/${campaignChapter}` : '/')}
          />
        </div>
      )}
    </div>
  );
}

export default function DetectivePage() {
  return (
    <Suspense fallback={<div className="wrap py-12 text-center font-pixel">Caricamento...</div>}>
      <DetectiveContent />
    </Suspense>
  );
}
