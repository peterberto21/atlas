'use client';

import React from 'react';
import Link from 'next/link';
import { PixelIcon } from './PixelIcon';

export function Footer() {
  return (
    <footer className="border-t-2 border-[var(--line)] bg-[var(--panel)]/80 mt-12 relative z-10">
      <div className="wrap py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
        <div className="flex items-center gap-3">
          <PixelIcon name="logo" size={24} />
          <div>
            <div className="font-pixel text-sm text-[var(--sand)] font-bold">
              ATLAS — KNOW THE WORLD. MASTER THE MAP.
            </div>
            <div>
              Dataset cartografico Natural Earth 50m · Indicatori demografici ed economici World Bank (2024).
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-pixel uppercase text-xs">
          <Link href="/play/borderlink" className="hover:text-[var(--sand)]">Borderlink</Link>
          <Link href="/play/detective" className="hover:text-[var(--sand)]">Country Detective</Link>
          <Link href="/play/lab" className="hover:text-[var(--sand)]">Geography Lab</Link>
          <Link href="/campaign" className="hover:text-[var(--sand)]">Campagna</Link>
          <Link href="/daily" className="hover:text-[var(--sand)]">Daily</Link>
          <Link href="/leaderboard" className="hover:text-[var(--sand)]">Classifiche</Link>
        </div>
      </div>
    </footer>
  );
}
