'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { WorldMap, type CountryMapState } from '@/components/WorldMap';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { CampaignChapter, CampaignLevel } from '@/data/campaign';

interface ProgressRow {
  chapter_id: string;
  level_id: string;
  best_score: number;
}

export default function ChapterDetailPage() {
  const params = useParams<{ chapterId: string }>();
  const { lang } = useApp();
  const [chapter, setChapter] = useState<CampaignChapter | null>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);

  useEffect(() => {
    fetch('/api/campaign', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const found = (d.chapters as CampaignChapter[]).find((c) => c.id === params.chapterId) ?? null;
        setChapter(found);
        setProgress(d.progress ?? []);
      })
      .catch(() => {});
  }, [params.chapterId]);

  const mapStates = useMemo(() => {
    const m: Record<string, CountryMapState> = {};
    if (!chapter) return m;
    for (const c of chapter.mapFocusCodes) m[c] = 'valid';
    return m;
  }, [chapter]);

  if (!chapter) {
    return <div className="wrap py-12 text-center font-pixel">Caricamento capitolo...</div>;
  }

  const chapterProgress = Object.fromEntries(
    progress.filter((p) => p.chapter_id === chapter.id).map((p) => [p.level_id, p.best_score]),
  );
  const doneCount = chapter.levels.filter((l) => chapterProgress[l.id] != null).length;
  const pct = Math.round((doneCount / chapter.levels.length) * 100);

  const hrefForLevel = (lvl: CampaignLevel) => {
    const qs = new URLSearchParams({
      campaign: chapter.id,
      level: lvl.id,
      difficulty: lvl.difficulty,
    });
    if (lvl.mode === 'borderlink' && lvl.targetSpec.start && lvl.targetSpec.end) {
      qs.set('pair', `${lvl.targetSpec.start}-${lvl.targetSpec.end}`);
    } else if (lvl.mode === 'detective' && lvl.targetSpec.countryCode) {
      qs.set('code', lvl.targetSpec.countryCode);
    } else if (lvl.mode === 'lab' && lvl.targetSpec.labId) {
      qs.set('labId', lvl.targetSpec.labId);
    }
    return `/play/${lvl.mode}?${qs.toString()}`;
  };

  return (
    <div className="wrap py-8 max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/campaign" onClick={() => playClick()} className="px-btn sm">
          ← Tutti i Capitoli
        </Link>
        <span className="tag sand">CAPITOLO 0{chapter.order}</span>
      </div>

      <div className="px-panel hot p-6 space-y-4">
        <div className="flex items-center gap-3">
          <PixelIcon name={chapter.badgeSprite} size={40} />
          <div>
            <h1 className="h-title text-3xl text-[var(--sand)]">
              {lang === 'it' ? chapter.nameIt : chapter.nameEn}
            </h1>
            <div className="text-sm text-[var(--sky)] font-pixel">
              {lang === 'it' ? chapter.subtitleIt : chapter.subtitleEn}
            </div>
          </div>
        </div>

        <p className="text-sm text-[var(--ink)]">{lang === 'it' ? chapter.descIt : chapter.descEn}</p>

        <div className="px-inset p-3 border border-[var(--line)] text-xs">
          <strong className="text-[var(--sand)]">OBIETTIVO SPECIALE:</strong>{' '}
          {lang === 'it' ? chapter.objectiveIt : chapter.objectiveEn}
        </div>

        <div>
          <div className="flex justify-between text-xs font-pixel mb-1">
            <span>Progresso Capitolo</span>
            <span>{doneCount}/{chapter.levels.length} ({pct}%)</span>
          </div>
          <div className="pbar">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <WorldMap
        countryStates={mapStates}
        focusCodes={chapter.mapFocusCodes}
        lang={lang}
        height={320}
      />

      <div className="space-y-3">
        {chapter.levels.map((lvl, idx) => {
          const isDone = chapterProgress[lvl.id] != null;
          const prevDone = idx === 0 || chapterProgress[chapter.levels[idx - 1].id] != null;
          const unlocked = prevDone || isDone;

          return (
            <div
              key={lvl.id}
              className={`px-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                lvl.isBoss ? 'hot' : isDone ? 'good' : ''
              } ${!unlocked ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-3">
                <PixelIcon
                  name={!unlocked ? 'lock' : isDone ? 'check' : lvl.isBoss ? 'crown' : 'star'}
                  size={28}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-micro text-[8px] text-[var(--muted)]">
                      LIVELLO {lvl.order}
                    </span>
                    <span className="tag">{lvl.mode.toUpperCase()}</span>
                    <span className="tag sand">{lvl.difficulty.toUpperCase()}</span>
                  </div>
                  <div className="font-pixel text-lg font-bold mt-0.5">
                    {lang === 'it' ? lvl.titleIt : lvl.titleEn}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {isDone && (
                  <span className="font-pixel text-sm text-[var(--good)]">
                    BEST: {chapterProgress[lvl.id]} PTS
                  </span>
                )}
                {unlocked ? (
                  <Link href={hrefForLevel(lvl)} onClick={() => playClick()} className="px-btn primary sm">
                    {isDone ? 'Rigioca' : 'Avvia'}
                  </Link>
                ) : (
                  <span className="tag">BLOCCATO</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
