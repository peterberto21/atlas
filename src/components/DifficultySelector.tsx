'use client';

import React from 'react';
import { playClick } from '@/lib/audio';
import type { Difficulty } from '@/lib/progression';

export const DIFFICULTY_META: {
  id: Difficulty;
  label: string;
  color: string;
  bgTint: string;
  mult: string;
}[] = [
  { id: 'easy', label: 'EASY', color: 'var(--good)', bgTint: 'color-mix(in srgb, var(--good) 18%, var(--panel))', mult: '1.0x XP' },
  { id: 'medium', label: 'MEDIUM', color: 'var(--sky)', bgTint: 'color-mix(in srgb, var(--sky) 18%, var(--panel))', mult: '1.35x XP' },
  { id: 'hard', label: 'HARD', color: 'var(--sand)', bgTint: 'color-mix(in srgb, var(--sand) 18%, var(--panel))', mult: '1.75x XP' },
  { id: 'expert', label: 'EXPERT', color: '#f2a65a', bgTint: 'color-mix(in srgb, #f2a65a 18%, var(--panel))', mult: '2.25x XP' },
  { id: 'impossible', label: 'IMPOSSIBLE', color: 'var(--bad)', bgTint: 'color-mix(in srgb, var(--bad) 20%, var(--panel))', mult: '3.0x XP' },
];

interface DifficultySelectorProps {
  value: Difficulty | 'all';
  onChange: (diff: Difficulty) => void;
  variant?: 'bar' | 'cards';
  descriptions?: Partial<Record<Difficulty, string>>;
  allowAll?: boolean;
  onSelectAll?: () => void;
  disabled?: boolean;
  compact?: boolean;
}

export function DifficultySelector({
  value,
  onChange,
  variant = 'bar',
  descriptions,
  allowAll = false,
  onSelectAll,
  disabled = false,
  compact = false,
}: DifficultySelectorProps) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {DIFFICULTY_META.map((d) => {
          const active = value === d.id;
          return (
            <button
              key={d.id}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => {
                playClick();
                onChange(d.id);
              }}
              style={{
                borderColor: active ? d.color : 'var(--line)',
                background: active ? d.bgTint : 'var(--panel)',
                boxShadow: active ? `0 0 0 2px ${d.color}` : undefined,
              }}
              className="p-3.5 border-2 text-left cursor-pointer transition-all hover:brightness-110 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 inline-block shrink-0"
                    style={{ background: d.color }}
                  />
                  <span className="font-micro text-[9px]" style={{ color: d.color }}>
                    {d.label}
                  </span>
                </div>
                {active && (
                  <span
                    className="font-micro text-[8px] px-1.5 py-0.5 text-black"
                    style={{ background: d.color }}
                  >
                    ✓
                  </span>
                )}
              </div>
              {descriptions?.[d.id] && (
                <div className="text-xs text-[var(--muted)] mt-1.5 leading-snug">
                  {descriptions[d.id]}
                </div>
              )}
              <div className="font-micro text-[8px] text-[var(--muted)] mt-2">{d.mult}</div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-1.5'}`}
      role="group"
      aria-label="Difficulty selector"
    >
      {allowAll && onSelectAll && (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={value === 'all'}
          onClick={() => {
            playClick();
            onSelectAll();
          }}
          style={{
            borderColor: value === 'all' ? 'var(--ink)' : 'var(--line)',
            background: value === 'all' ? 'var(--panel2)' : 'var(--bg)',
          }}
          className={`${
            compact ? 'px-2 py-1.5 min-h-[30px] text-[7px]' : 'px-2.5 py-2 min-h-[38px] text-[8px]'
          } border-2 font-micro text-[var(--ink)] cursor-pointer transition-colors`}
        >
          {value === 'all' ? '✓ ' : ''}TUTTE
        </button>
      )}
      {DIFFICULTY_META.map((d) => {
        const active = value === d.id;
        return (
          <button
            key={d.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => {
              playClick();
              onChange(d.id);
            }}
            style={{
              borderColor: active ? d.color : 'var(--line)',
              background: active ? d.bgTint : 'var(--bg)',
              color: active ? d.color : 'var(--muted)',
            }}
            className={`${
              compact
                ? 'px-2 py-1.5 min-h-[30px] text-[7px] gap-1'
                : 'px-2.5 py-2 min-h-[38px] text-[8px] gap-1.5'
            } border-2 font-micro cursor-pointer transition-all hover:text-[var(--ink)] flex items-center`}
          >
            <span
              className={`${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} inline-block shrink-0`}
              style={{ background: d.color }}
            />
            <span>{active ? `✓ ${d.label}` : d.label}</span>
          </button>
        );
      })}
    </div>
  );
}
