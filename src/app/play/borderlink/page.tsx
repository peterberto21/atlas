'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BorderlinkGame, type BorderlinkPuzzleClient } from '@/components/games/BorderlinkGame';
import { DifficultySelector } from '@/components/DifficultySelector';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { Difficulty } from '@/lib/progression';

const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);

const DESCRIPTIONS_IT: Record<Difficulty, string> = {
  easy: '2-3 confini, rotte intuitive',
  medium: '4-5 confini regionali',
  hard: '6-8 passaggi interregionali',
  expert: '9-12 passaggi con scelte multiple',
  impossible: '13+ confini e colli di bottiglia',
};

const DESCRIPTIONS_EN: Record<Difficulty, string> = {
  easy: '2-3 borders, intuitive routes',
  medium: '4-5 regional borders',
  hard: '6-8 cross-regional steps',
  expert: '9-12 steps with many branches',
  impossible: '13+ borders & chokepoints',
};

function BorderlinkContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { lang, t, notifyAchievements } = useApp();

  const campaignChapter = params.get('campaign');
  const campaignLevel = params.get('level');
  const pairParam = params.get('pair');
  const autostartParam = params.get('autostart') === '1';
  const rawDiff = params.get('difficulty') as Difficulty | null;
  const diffParam: Difficulty = rawDiff && VALID_DIFFS.has(rawDiff) ? rawDiff : 'medium';

  const [difficulty, setDifficulty] = useState<Difficulty>(diffParam);
  const [puzzle, setPuzzle] = useState<BorderlinkPuzzleClient | null>(null);
  const [loading, setLoading] = useState(false);

  const startMatch = async (diff: Difficulty, pair?: string | null) => {
    setDifficulty(diff);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ difficulty: diff });
      if (pair) qs.set('pair', pair);
      const res = await fetch(`/api/game/borderlink?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      setPuzzle(data.puzzle);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pairParam) {
      startMatch(diffParam, pairParam);
    } else if (autostartParam) {
      startMatch(diffParam);
    }
  }, [pairParam, autostartParam, diffParam]);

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
        <div className="px-panel hot p-5 sm:p-8 space-y-6 anim-up">
          <div className="flex items-center gap-3">
            <PixelIcon name="link" size={40} />
            <div>
              <div className="eyebrow">MODALITÀ 01 · ROTTE TERRESTRI</div>
              <h1 className="h-title text-3xl sm:text-4xl text-[var(--sand)]">BORDERLINK</h1>
            </div>
          </div>

          <div className="px-inset p-4 border border-[var(--line)] space-y-2 text-sm text-[var(--ink)]">
            <div className="font-pixel text-base text-[var(--sky)]">{t.common.rules}</div>
            <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
              <li>Collega lo Stato di partenza e quello di destinazione attraversando solo confini terrestri reali.</li>
              <li>La mappa è muta (puoi esplorarla con zoom e trascinamento, ma non mostra nomi né si cliccano gli Stati): digita gli Stati nella barra di inserimento.</li>
              <li>Non puoi ripetere uno Stato già visitato; i collegamenti marittimi o ponti artificiali non sono validi.</li>
              <li>Tutte le soluzioni valide sono accettate: più sei vicino al percorso ottimale, più punti ottieni.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{t.common.selectDiff}</span>
              <span className="tag sand">{difficulty.toUpperCase()}</span>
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
              className="px-btn primary lg"
            >
              <PixelIcon name="play" size={18} />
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
              <span className="tag sand">BORDERLINK · {puzzle.difficulty.toUpperCase()}</span>
            )}
          </div>

          <BorderlinkGame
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

export default function BorderlinkPage() {
  return (
    <Suspense fallback={<div className="wrap py-12 text-center font-pixel">Caricamento...</div>}>
      <BorderlinkContent />
    </Suspense>
  );
}
