'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LabGame } from '@/components/games/LabGame';
import { DifficultySelector } from '@/components/DifficultySelector';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { LabPuzzlePublic } from '@/engine/lab';
import type { LabType } from '@/data/labPuzzles';
import type { Difficulty } from '@/lib/progression';

const TYPES: { id: LabType | 'all'; labelIt: string; labelEn: string }[] = [
  { id: 'all', labelIt: 'TUTTI GLI ENIGMI', labelEn: 'ALL PUZZLES' },
  { id: 'logic', labelIt: 'A · LOGICA', labelEn: 'A · LOGIC' },
  { id: 'odd', labelIt: 'B · INTRUSO', labelEn: 'B · ODD ONE OUT' },
  { id: 'connection', labelIt: 'C · CONNESSIONI', labelEn: 'C · CONNECTIONS' },
  { id: 'map', labelIt: 'D · MAP LOGIC', labelEn: 'D · MAP LOGIC' },
  { id: 'ranking', labelIt: 'E · CLASSIFICHE', labelEn: 'E · RANKING' },
  { id: 'border_sieve', labelIt: 'F · CROCEVIA CONFINI', labelEn: 'F · BORDER HUB' },
  { id: 'coord_hunt', labelIt: 'G · RADAR COORDINATE', labelEn: 'G · COORD RADAR' },
  { id: 'stat_match', labelIt: 'H · DOSSIER 4×4', labelEn: 'H · DOSSIER 4×4' },
];

const VALID_DIFFS = new Set<Difficulty>(['easy', 'medium', 'hard', 'expert', 'impossible']);
const VALID_TYPES = new Set<LabType>([
  'logic',
  'odd',
  'connection',
  'map',
  'ranking',
  'border_sieve',
  'coord_hunt',
  'stat_match',
]);

const DESCRIPTIONS_IT: Record<Difficulty, string> = {
  easy: 'Deduzioni accessibili e mappe note',
  medium: 'Confronti demografici e regionali',
  hard: 'Vincoli incrociati e confini speciali',
  expert: 'Analisi avanzata e dati 2024',
  impossible: 'Microstati, densità e meridiani',
};

const DESCRIPTIONS_EN: Record<Difficulty, string> = {
  easy: 'Accessible deductions & maps',
  medium: 'Regional & demographic comparisons',
  hard: 'Crossed constraints & borders',
  expert: 'Advanced 2024 indicators',
  impossible: 'Microstates, density & meridians',
};

function LabContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { lang, t, notifyAchievements } = useApp();

  const campaignChapter = params.get('campaign');
  const campaignLevel = params.get('level');
  const labIdParam = params.get('labId');
  const autostartParam = params.get('autostart') === '1';

  const rawType = params.get('type') as LabType | null;
  const initialType: LabType | 'all' = rawType && VALID_TYPES.has(rawType) ? rawType : 'all';

  const rawDiff = params.get('difficulty') as Difficulty | null;
  const initialDiff: Difficulty | 'all' = rawDiff && VALID_DIFFS.has(rawDiff) ? rawDiff : 'all';

  const [selectedType, setSelectedType] = useState<LabType | 'all'>(initialType);
  const [selectedDiff, setSelectedDiff] = useState<Difficulty | 'all'>(initialDiff);
  const [puzzle, setPuzzle] = useState<LabPuzzlePublic | null>(null);
  const [loading, setLoading] = useState(false);

  const startMatch = async (type: LabType | 'all', diff: Difficulty | 'all', specificId?: string | null) => {
    setSelectedType(type);
    setSelectedDiff(diff);
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (specificId) qs.set('id', specificId);
      else {
        if (type !== 'all') qs.set('type', type);
        if (diff !== 'all') qs.set('difficulty', diff);
      }
      const res = await fetch(`/api/game/lab?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      setPuzzle(data.puzzle);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (labIdParam) {
      startMatch('all', 'all', labIdParam);
    } else if (autostartParam) {
      startMatch(initialType, initialDiff);
    }
  }, [labIdParam, autostartParam, initialType, initialDiff]);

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
        <div className="px-panel good p-5 sm:p-8 space-y-6 anim-up">
          <div className="flex items-center gap-3">
            <PixelIcon name="lab" size={40} />
            <div>
              <div className="eyebrow">MODALITÀ 03 · RAGIONAMENTO AVANZATO</div>
              <h1 className="h-title text-3xl sm:text-4xl text-[var(--good)]">THE GEOGRAPHY LAB</h1>
            </div>
          </div>

          <div className="px-inset p-4 border border-[var(--line)] space-y-2 text-sm">
            <div className="font-pixel text-base text-[var(--sand)]">{t.common.rules}</div>
            <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
              <li>8 formati di enigma: Logica Geografica, Intruso, Connessioni, Map Logic, Classifiche, Crocevia di Confini, Radar Astronomico e Dossier Incrociati 4×4.</li>
              <li>Ogni condizione è verificata direttamente sul database geografico (World Bank 2024 &amp; Natural Earth).</li>
              <li>Ogni livello termina con una spiegazione dettagliata per ampliare le tue conoscenze.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <div>
              <div className="eyebrow mb-2">TIPOLOGIA DI ENIGMA</div>
              <div className="flex flex-wrap gap-2">
                {TYPES.map((tp) => {
                  const active = selectedType === tp.id;
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        playClick();
                        setSelectedType(tp.id);
                      }}
                      className={`px-3 py-2 border-2 text-xs font-pixel cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_18%,var(--panel))] text-[var(--good)]'
                          : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {active ? '✓ ' : ''}
                      {lang === 'it' ? tp.labelIt : tp.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{t.common.selectDiff}</span>
                <span className="tag good">{selectedDiff.toUpperCase()}</span>
              </div>
              <DifficultySelector
                value={selectedDiff}
                onChange={(d) => setSelectedDiff(d)}
                variant="cards"
                descriptions={lang === 'it' ? DESCRIPTIONS_IT : DESCRIPTIONS_EN}
              />
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedDiff('all');
                }}
                className={`px-3 py-1.5 border text-xs font-pixel cursor-pointer ${
                  selectedDiff === 'all'
                    ? 'border-[var(--ink)] bg-[var(--panel2)] text-[var(--ink)]'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'
                }`}
              >
                {selectedDiff === 'all' ? '✓ Tutte le difficoltà (casuale)' : 'Oppure: tutte le difficoltà (casuale)'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                playClick();
                startMatch(selectedType, selectedDiff);
              }}
              className="px-btn lime lg"
            >
              <PixelIcon name="lab" size={18} />
              <span>{loading ? t.common.loading : `${t.common.startGame} (${selectedDiff.toUpperCase()})`}</span>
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
                value={selectedDiff}
                onChange={(d) => startMatch(selectedType, d)}
                allowAll
                onSelectAll={() => startMatch(selectedType, 'all')}
                variant="bar"
                disabled={loading}
              />
            ) : (
              <span className="tag good">GEO LAB</span>
            )}
          </div>

          <LabGame
            puzzle={puzzle}
            onComplete={handleComplete}
            onPlayAgain={() => startMatch(selectedType, selectedDiff)}
            onBack={() => router.push(campaignChapter ? `/campaign/${campaignChapter}` : '/')}
          />
        </div>
      )}
    </div>
  );
}

export default function LabPage() {
  return (
    <Suspense fallback={<div className="wrap py-12 text-center font-pixel">Caricamento...</div>}>
      <LabContent />
    </Suspense>
  );
}
