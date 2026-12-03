'use client';

import React, { useRef, useState } from 'react';
import { PixelAvatar } from './PixelAvatar';
import { playClick } from '@/lib/audio';
import type { AvatarConfig } from '@/server/db';

const HAIR_STYLES: { id: NonNullable<AvatarConfig['hairStyle']>; label: string }[] = [
  { id: 'short', label: 'Corti' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'bob', label: 'Caschetto' },
  { id: 'long', label: 'Lunghi' },
  { id: 'curly', label: 'Ricci' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'bun', label: 'Chignon' },
  { id: 'bald', label: 'Rasato' },
];

const HATS: { id: AvatarConfig['hat']; label: string }[] = [
  { id: 'none', label: 'Nessuno' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'astronaut', label: 'Astronauta' },
  { id: 'headphones', label: 'Cuffie' },
  { id: 'cap', label: 'Cappellino' },
  { id: 'beret', label: 'Berretto' },
  { id: 'beanie', label: 'Zuccotto' },
  { id: 'bandana', label: 'Bandana' },
  { id: 'visor', label: 'Visiera' },
  { id: 'pirate', label: 'Pirata' },
  { id: 'wizard', label: 'Mago' },
  { id: 'crown', label: 'Corona' },
];

const EYES: { id: AvatarConfig['eyes']; label: string }[] = [
  { id: 'classic', label: 'Classici' },
  { id: 'happy', label: 'Felici' },
  { id: 'wink', label: 'Occhiolino' },
  { id: 'cool', label: 'Cool' },
  { id: 'starry', label: 'Stellati' },
  { id: 'glasses', label: 'Occhiali' },
  { id: 'sunglasses', label: 'Sole' },
  { id: 'visor', label: 'Cyber Visor' },
  { id: 'monocle', label: 'Monocolo' },
  { id: 'eyepatch', label: 'Benda' },
];

const MOUTHS: { id: NonNullable<AvatarConfig['mouth']>; label: string }[] = [
  { id: 'smile', label: 'Sorriso' },
  { id: 'grin', label: 'Raggiante' },
  { id: 'neutral', label: 'Serio' },
  { id: 'smirk', label: 'Furbo' },
  { id: 'surprised', label: 'Sorpreso' },
  { id: 'cat', label: ':3' },
  { id: 'mask', label: 'Maschera' },
];

const FACIAL_HAIR: { id: NonNullable<AvatarConfig['facialHair']>; label: string }[] = [
  { id: 'none', label: 'Pulito' },
  { id: 'stubble', label: 'Barba corta' },
  { id: 'mustache', label: 'Baffi' },
  { id: 'beard', label: 'Barba lunga' },
  { id: 'goatee', label: 'Pizzetto' },
  { id: 'freckles', label: 'Lentiggini' },
  { id: 'scar', label: 'Cicatrice' },
];

const OUTFIT_STYLES: { id: NonNullable<AvatarConfig['outfitStyle']>; label: string }[] = [
  { id: 'explorer', label: 'Explorer' },
  { id: 'spacesuit', label: 'Tuta Spaziale' },
  { id: 'hoodie', label: 'Felpa' },
  { id: 'suit', label: 'Elegante' },
  { id: 'captain', label: 'Capitano' },
  { id: 'labcoat', label: 'Scienziato' },
  { id: 'armor', label: 'Armatura' },
];

const ACCESSORIES: { id: NonNullable<AvatarConfig['accessory']>; label: string }[] = [
  { id: 'none', label: 'Nessuno' },
  { id: 'compass', label: 'Bussola' },
  { id: 'scarf', label: 'Sciarpa' },
  { id: 'medal', label: 'Medaglia' },
  { id: 'bowtie', label: 'Papillon' },
  { id: 'cape', label: 'Mantello' },
  { id: 'backpack', label: 'Zaino' },
];

const BG_PATTERNS: { id: NonNullable<AvatarConfig['bgPattern']>; label: string }[] = [
  { id: 'stars', label: 'Stelle' },
  { id: 'planet', label: 'Pianeta' },
  { id: 'grid', label: 'Griglia' },
  { id: 'stripes', label: 'Righe' },
  { id: 'horizon', label: 'Orizzonte' },
  { id: 'solid', label: 'Tinta unita' },
];

const FRAMES: { id: NonNullable<AvatarConfig['frame']>; label: string; color: string }[] = [
  { id: 'default', label: 'Classica', color: 'var(--line)' },
  { id: 'gold', label: 'Oro', color: '#e6c47a' },
  { id: 'cyan', label: 'Ciano', color: '#62b9e8' },
  { id: 'emerald', label: 'Smeraldo', color: '#76bd52' },
  { id: 'coral', label: 'Corallo', color: '#ef6f61' },
  { id: 'violet', label: 'Viola', color: '#b48ede' },
];

const SKINS = ['#fff0dc', '#fce2c4', '#f3c69f', '#e0a979', '#d99b66', '#b57845', '#8d5524', '#5c3416', '#7ec8a0', '#8bbbe8'];
const HAIR_COLORS = ['#1e1b18', '#4a2e1b', '#7d4d2c', '#b86f2c', '#e6c47a', '#d9dfe6', '#a8453b', '#62b9e8', '#76bd52', '#b48ede'];
const OUTFITS = ['#2c7fb0', '#5c9a3c', '#a8453b', '#b8843a', '#6d4c9c', '#3a4655', '#1d2d44', '#c9563c', '#2a7f62', '#d9dfe6'];
const ACCENTS = ['#e6c47a', '#62b9e8', '#76bd52', '#ef6f61', '#b48ede', '#f6f2e9', '#f2a65a', '#4fb3ff'];
const BGS = ['#172640', '#0a1426', '#12343b', '#26151f', '#1b2b1a', '#1b1a17', '#262038', '#331c18'];

const PRESETS: { name: string; config: Partial<AvatarConfig> }[] = [
  {
    name: 'Astronauta',
    config: {
      hat: 'astronaut',
      outfitStyle: 'spacesuit',
      outfit: '#2c7fb0',
      accentColor: '#e6c47a',
      eyes: 'starry',
      bgPattern: 'planet',
      bg: '#0a1426',
      frame: 'cyan',
      accessory: 'none',
    },
  },
  {
    name: 'Esploratore',
    config: {
      hat: 'explorer',
      hairStyle: 'short',
      outfitStyle: 'explorer',
      outfit: '#5c9a3c',
      accentColor: '#e6c47a',
      eyes: 'classic',
      accessory: 'backpack',
      bgPattern: 'horizon',
      frame: 'emerald',
    },
  },
  {
    name: 'Capitano',
    config: {
      hat: 'pirate',
      facialHair: 'beard',
      eyes: 'eyepatch',
      outfitStyle: 'captain',
      outfit: '#1d2d44',
      accentColor: '#e6c47a',
      accessory: 'compass',
      frame: 'gold',
    },
  },
  {
    name: 'Scienziato',
    config: {
      hat: 'none',
      hairStyle: 'spiky',
      eyes: 'glasses',
      outfitStyle: 'labcoat',
      outfit: '#2c7fb0',
      accentColor: '#62b9e8',
      bgPattern: 'grid',
      accessory: 'bowtie',
      frame: 'cyan',
    },
  },
  {
    name: 'Detective',
    config: {
      hat: 'beret',
      eyes: 'monocle',
      facialHair: 'mustache',
      outfitStyle: 'suit',
      outfit: '#3a4655',
      accentColor: '#e6c47a',
      accessory: 'scarf',
      frame: 'gold',
    },
  },
  {
    name: 'Sovrano',
    config: {
      hat: 'crown',
      hairStyle: 'long',
      outfitStyle: 'armor',
      outfit: '#6d4c9c',
      accentColor: '#e6c47a',
      accessory: 'cape',
      bgPattern: 'stars',
      frame: 'violet',
    },
  },
];

type StudioTab = 'hair' | 'face' | 'outfit' | 'bg' | 'colors';

interface AvatarCustomizerProps {
  value: AvatarConfig;
  onChange: (next: AvatarConfig) => void;
  compact?: boolean;
}

export function AvatarCustomizer({ value, onChange, compact = false }: AvatarCustomizerProps) {
  const [tab, setTab] = useState<StudioTab>('hair');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const normalizedHair =
    value.hairStyle ?? (value.hat === 'spiky' || value.hat === 'bob' ? value.hat : 'short');
  const normalizedHat =
    !value.hairStyle && (value.hat === 'spiky' || value.hat === 'bob') ? 'none' : value.hat;

  const update = (patch: Partial<AvatarConfig>) => {
    playClick();
    onChange({
      ...value,
      hairStyle: normalizedHair,
      hat: normalizedHat,
      ...patch,
    });
  };

  const updateColorDebounced = (patch: Partial<AvatarConfig>) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onChange({
        ...value,
        hairStyle: normalizedHair,
        hat: normalizedHat,
        ...patch,
      });
    }, 180);
  };

  const resetAvatar = () => {
    playClick();
    onChange({
      skin: '#f3c69f',
      hairStyle: 'short',
      hat: 'explorer',
      hairColor: '#4a2e1b',
      outfit: '#2c7fb0',
      outfitStyle: 'explorer',
      accentColor: '#e6c47a',
      bg: '#172640',
      bgPattern: 'stars',
      eyes: 'classic',
      mouth: 'smile',
      facialHair: 'none',
      accessory: 'compass',
      frame: 'default',
    });
  };

  const randomize = () => {
    playClick();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    onChange({
      skin: pick(SKINS),
      hairStyle: pick(HAIR_STYLES).id,
      hat: pick(HATS).id,
      hairColor: pick(HAIR_COLORS),
      eyes: pick(EYES).id,
      mouth: pick(MOUTHS).id,
      facialHair: pick(FACIAL_HAIR).id,
      outfit: pick(OUTFITS),
      outfitStyle: pick(OUTFIT_STYLES).id,
      accentColor: pick(ACCENTS),
      accessory: pick(ACCESSORIES).id,
      bg: pick(BGS),
      bgPattern: pick(BG_PATTERNS).id,
      frame: pick(FRAMES).id,
    });
  };

  const TABS: { id: StudioTab; label: string }[] = [
    { id: 'hair', label: 'Capelli & Caschi' },
    { id: 'face', label: 'Viso & Occhi' },
    { id: 'outfit', label: 'Divisa & Gear' },
    { id: 'bg', label: 'Sfondo & Cornice' },
    { id: 'colors', label: 'Colori Liberi' },
  ];

  return (
    <div className="space-y-3.5">
      {/* Preview & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-inset p-3 border border-[var(--line)]">
        <div className="flex items-center gap-3">
          <PixelAvatar avatar={value} size={compact ? 64 : 88} />
          <div>
            <div className="font-micro text-[8px] text-[var(--sand)]">STUDIO AVATAR PIXEL</div>
            <div className="text-xs text-[var(--muted)] mt-0.5">
              Personalizzazione completa su griglia 20×20
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={resetAvatar} className="px-btn sm">
            ↺ Reset
          </button>
          <button type="button" onClick={randomize} className="px-btn sky sm">
            🎲 Casuale
          </button>
        </div>
      </div>

      {/* Quick Archetype Presets */}
      <div>
        <div className="font-micro text-[7px] text-[var(--muted)] mb-1">ARCHETIPI RAPIDI</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => update(p.config)}
              className="px-2 py-1 border border-[var(--line)] bg-[var(--panel2)] hover:border-[var(--sand)] text-xs font-pixel text-[var(--ink)] cursor-pointer transition-colors"
            >
              ★ {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--line)] pb-2.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              playClick();
              setTab(t.id);
            }}
            className={`px-2.5 py-1.5 border text-xs font-pixel cursor-pointer transition-colors ${
              tab === t.id
                ? 'border-[var(--sand)] bg-[var(--sand)] text-[#1a1405] font-bold'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HAIR & HEADGEAR */}
      {tab === 'hair' && (
        <div className="space-y-3">
          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">TAGLIO CAPELLI</div>
            <div className="flex flex-wrap gap-1.5">
              {HAIR_STYLES.map((h) => {
                const active = normalizedHair === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => update({ hairStyle: h.id })}
                    className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                      active
                        ? 'border-[var(--sand)] bg-[color-mix(in_srgb,var(--sand)_20%,var(--panel))] text-[var(--sand)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {h.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">COPRICAPO / CASCO</div>
            <div className="flex flex-wrap gap-1.5">
              {HATS.map((h) => {
                const active = normalizedHat === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => update({ hat: h.id })}
                    className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                      active
                        ? 'border-[var(--sky)] bg-[color-mix(in_srgb,var(--sky)_20%,var(--panel))] text-[var(--sky)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {h.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FACE, EYES, MOUTH, FACIAL HAIR */}
      {tab === 'face' && (
        <div className="space-y-3">
          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">OCCHI / OCCHIALI</div>
            <div className="flex flex-wrap gap-1.5">
              {EYES.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => update({ eyes: e.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    value.eyes === e.id
                      ? 'border-[var(--sky)] bg-[color-mix(in_srgb,var(--sky)_20%,var(--panel))] text-[var(--sky)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">ESPRESSIONE BOCCA</div>
            <div className="flex flex-wrap gap-1.5">
              {MOUTHS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update({ mouth: m.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    (value.mouth ?? 'smile') === m.id
                      ? 'border-[var(--sand)] bg-[color-mix(in_srgb,var(--sand)_20%,var(--panel))] text-[var(--sand)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">BARBA / SEGNI PARTICOLARI</div>
            <div className="flex flex-wrap gap-1.5">
              {FACIAL_HAIR.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => update({ facialHair: f.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    (value.facialHair ?? 'none') === f.id
                      ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_20%,var(--panel))] text-[var(--good)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: OUTFIT STYLE & ACCESSORIES */}
      {tab === 'outfit' && (
        <div className="space-y-3">
          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">STILE DIVISA</div>
            <div className="flex flex-wrap gap-1.5">
              {OUTFIT_STYLES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => update({ outfitStyle: o.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    (value.outfitStyle ?? 'explorer') === o.id
                      ? 'border-[var(--sand)] bg-[color-mix(in_srgb,var(--sand)_20%,var(--panel))] text-[var(--sand)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">ACCESSORIO / EQUIPAGGIAMENTO</div>
            <div className="flex flex-wrap gap-1.5">
              {ACCESSORIES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => update({ accessory: a.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    (value.accessory ?? 'compass') === a.id
                      ? 'border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_20%,var(--panel))] text-[var(--good)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BACKGROUND PATTERN & FRAME */}
      {tab === 'bg' && (
        <div className="space-y-3">
          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">PATTERN SFONDO</div>
            <div className="flex flex-wrap gap-1.5">
              {BG_PATTERNS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => update({ bgPattern: b.id })}
                  className={`px-2 py-1 border text-xs font-pixel cursor-pointer ${
                    (value.bgPattern ?? 'stars') === b.id
                      ? 'border-[var(--sky)] bg-[color-mix(in_srgb,var(--sky)_20%,var(--panel))] text-[var(--sky)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-micro text-[7px] text-[var(--muted)] mb-1">CORNICE RITRATTO</div>
            <div className="flex flex-wrap gap-1.5">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => update({ frame: f.id })}
                  className={`px-2.5 py-1 border-2 text-xs font-pixel flex items-center gap-1.5 cursor-pointer ${
                    (value.frame ?? 'default') === f.id
                      ? 'border-[var(--sand)] bg-[var(--panel2)] text-[var(--sand)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 inline-block" style={{ background: f.color }} />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FULL PALETTES & FREE COLOR PICKERS */}
      {tab === 'colors' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              ['CARNAGIONE', SKINS, value.skin, (c: string) => ({ skin: c })],
              ['CAPELLI & BARBA', HAIR_COLORS, value.hairColor ?? '#4a2e1b', (c: string) => ({ hairColor: c })],
              ['COLORE DIVISA', OUTFITS, value.outfit, (c: string) => ({ outfit: c })],
              ['COLORE ACCENTO', ACCENTS, value.accentColor ?? '#e6c47a', (c: string) => ({ accentColor: c })],
              ['COLORE SFONDO', BGS, value.bg, (c: string) => ({ bg: c })],
            ] as const
          ).map(([label, list, current, mkPatch]) => (
            <div key={label} className="px-inset p-2.5 border border-[var(--line)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-micro text-[7px] text-[var(--muted)]">{label}</span>
                <label className="inline-flex items-center gap-1 text-[10px] font-pixel text-[var(--sky)] cursor-pointer">
                  <span>Libero</span>
                  <input
                    type="color"
                    value={current}
                    onChange={(e) => updateColorDebounced(mkPatch(e.target.value))}
                    className="w-5 h-5 p-0 border border-[var(--line)] bg-transparent cursor-pointer"
                    aria-label={`${label} custom color`}
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-1">
                {list.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => update(mkPatch(c))}
                    className={`w-6 h-6 border-2 cursor-pointer ${
                      current.toLowerCase() === c.toLowerCase()
                        ? 'border-[var(--sand)] scale-105'
                        : 'border-[var(--line)]'
                    }`}
                    style={{ background: c }}
                    aria-label={`${label} ${c}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
