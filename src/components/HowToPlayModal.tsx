'use client';

import React from 'react';
import { PixelIcon } from './PixelIcon';
import { useApp } from './AppProvider';
import { playClick } from '@/lib/audio';

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  const { lang } = useApp();

  const items = [
    {
      sprite: 'calendar',
      color: 'text-[var(--sand)]',
      title: 'DAILY CHALLENGE',
      descIt: 'Ogni giorno alle 00:00 UTC esce una nuova spedizione composta da 3 prove uguali per tutto il mondo: 1 Borderlink, 1 Country Detective e 1 Geography Lab.',
      descEn: 'Every day at 00:00 UTC a new 3-stage expedition unlocks for everyone worldwide: Borderlink, Country Detective, and Geography Lab.',
    },
    {
      sprite: 'link',
      color: 'text-[var(--sand)]',
      title: 'BORDERLINK',
      descIt: 'Collega due Stati passando solo attraverso confini terrestri reali nel minor numero di passaggi, digitando i nomi su mappa muta. Scegli tra 5 livelli di difficoltà (Easy → Impossible).',
      descEn: 'Connect two countries crossing only real land borders by typing names on a silent map across 5 difficulty tiers.',
    },
    {
      sprite: 'detective',
      color: 'text-[var(--sky)]',
      title: 'COUNTRY DETECTIVE',
      descIt: 'Deduci lo Stato misterioso partendo da 1 solo indizio. Puoi sbloccare fino a 6 indizi progressivi: bioma, bandiera mascherata, sagoma vettoriale e mappa muta.',
      descEn: 'Deduce the mystery country starting from 1 clue. Unlock up to 6 progressive clues: biome, masked flag, silhouette, and unlabelled map.',
    },
    {
      sprite: 'lab',
      color: 'text-[var(--good)]',
      title: 'THE GEOGRAPHY LAB',
      descIt: '8 tipologie di enigmi avanzati: Logica, Intruso, Connessioni, Map Logic, Classifiche, Crocevia di Confini, Radar Coordinate e Dossier Incrociati 4×4 (dati World Bank 2024).',
      descEn: '8 advanced puzzle formats: Logic, Odd One Out, Connections, Map Logic, Rankings, Border Hub, Coord Radar, and 4×4 Dossier Matrix.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
      <div className="px-panel sky max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto anim-pop">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <PixelIcon name="book" size={24} />
            <div>
              <div className="eyebrow">GUIDA RAPIDA</div>
              <h2 className="h-title text-xl text-[var(--sky)]">
                {lang === 'it' ? 'COME SI GIOCA AD ATLAS' : 'HOW TO PLAY ATLAS'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-2 border border-[var(--line)] hover:border-[var(--sand)] cursor-pointer"
            aria-label="Chiudi"
          >
            <PixelIcon name="close" size={16} />
          </button>
        </div>

        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.title} className="px-inset p-3.5 border border-[var(--line)] flex items-start gap-3">
              <PixelIcon name={it.sprite} size={28} />
              <div className="min-w-0">
                <div className={`font-pixel font-bold text-sm ${it.color}`}>{it.title}</div>
                <p className="text-xs text-[var(--muted)] leading-relaxed mt-0.5">
                  {lang === 'it' ? it.descIt : it.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onClose();
          }}
          className="px-btn primary w-full"
        >
          {lang === 'it' ? 'HO CAPITO, SI PARTE!' : 'GOT IT, LET’S PLAY!'}
        </button>
      </div>
    </div>
  );
}
