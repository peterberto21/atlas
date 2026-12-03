'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PixelIcon } from '@/components/PixelIcon';
import { useApp } from '@/components/AppProvider';
import { playClick } from '@/lib/audio';
import type { CampaignChapter } from '@/data/campaign';

interface ProgressRow {
  chapter_id: string;
  level_id: string;
  best_score: number;
}

export default function CampaignPage() {
  const { lang } = useApp();
  const [chapters, setChapters] = useState<CampaignChapter[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);

  useEffect(() => {
    fetch('/api/campaign', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setChapters(d.chapters ?? []);
        setProgress(d.progress ?? []);
      })
      .catch(() => {});
  }, []);

  const doneSet = new Set(progress.map((p) => `${p.chapter_id}:${p.level_id}`));

  return (
    <div className="wrap py-8 space-y-6">
      <div className="px-panel hot p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <PixelIcon name="map" size={40} />
          <div>
            <div className="eyebrow">8 CAPITOLI CONTINENTALI · MODALITÀ STORIA</div>
            <h1 className="h-title text-3xl sm:text-4xl text-[var(--sand)]">CAMPAGNA ATLANTICA</h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Sblocca i livelli progressivi di ogni continente fino alla sfida finale mondiale.
            </p>
          </div>
        </div>

        <Link
          href={`/play/${['borderlink', 'detective', 'lab'][Math.floor(Math.random() * 3)]}?difficulty=hard`}
          onClick={() => playClick()}
          className="px-btn sky shrink-0"
        >
          <PixelIcon name="plane" size={18} />
          <span>WORLD TOUR CASUALE</span>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {chapters.map((ch) => {
          const completedCount = ch.levels.filter((l) => doneSet.has(`${ch.id}:${l.id}`)).length;
          const pct = Math.round((completedCount / ch.levels.length) * 100);
          return (
            <Link
              key={ch.id}
              href={`/campaign/${ch.id}`}
              onClick={() => playClick()}
              className="px-panel p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 hover:border-[var(--sand)] transition-transform"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="tag sand">CAPITOLO 0{ch.order}</span>
                  <span className="font-micro text-[9px] text-[var(--good)]">
                    {completedCount}/{ch.levels.length} LIVELLI
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <PixelIcon name={ch.badgeSprite} size={34} />
                  <div>
                    <h2 className="h-title text-2xl text-[var(--ink)]">
                      {lang === 'it' ? ch.nameIt : ch.nameEn}
                    </h2>
                    <div className="text-xs text-[var(--sky)] font-pixel">
                      {lang === 'it' ? ch.subtitleIt : ch.subtitleEn}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-[var(--muted)]">
                  {lang === 'it' ? ch.descIt : ch.descEn}
                </p>
              </div>

              <div>
                <div className="pbar">
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
