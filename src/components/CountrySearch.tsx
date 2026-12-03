'use client';

import React, { useMemo, useState } from 'react';
import { suggest, type LiteCountry } from '@/engine/lite';
import { playClick } from '@/lib/audio';

interface CountrySearchProps {
  onSelect: (country: LiteCountry) => void;
  excludeCodes?: string[];
  placeholder?: string;
  lang?: 'it' | 'en';
  disabled?: boolean;
}

export function CountrySearch({
  onSelect,
  excludeCodes = [],
  placeholder = 'Scrivi il nome di uno Stato (IT / EN)...',
  lang = 'it',
  disabled = false,
}: CountrySearchProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [focused, setFocused] = useState(false);

  const excluded = useMemo(() => new Set(excludeCodes), [excludeCodes]);
  const results = useMemo(() => suggest(query, excluded, 7), [query, excluded]);

  const choose = (c: LiteCountry) => {
    playClick();
    setQuery('');
    setActiveIdx(0);
    onSelect(c);
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        value={query}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 160)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIdx(0);
        }}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIdx((i) => (i + 1) % results.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIdx((i) => (i - 1 + results.length) % results.length);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            choose(results[activeIdx] ?? results[0]);
          }
        }}
        placeholder={placeholder}
        className="px-input"
        aria-label={placeholder}
        autoComplete="off"
      />

      {focused && results.length > 0 && (
        <ul
          className="absolute left-0 right-0 top-full mt-1 z-30 bg-[var(--panel)] border-2 border-[var(--sky)] max-h-64 overflow-y-auto shadow-xl"
          role="listbox"
        >
          {results.map((c, idx) => (
            <li
              key={c.code}
              role="option"
              aria-selected={idx === activeIdx}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(c);
              }}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer text-sm border-b border-[var(--line)] last:border-b-0 ${
                idx === activeIdx ? 'bg-[var(--panel2)] text-[var(--sand)]' : 'hover:bg-[var(--panel2)]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={`/flags/${c.code}.svg`}
                  alt={c.code}
                  className="w-6 h-4 object-cover border border-[var(--line)] shrink-0"
                />
                <span className="font-semibold truncate">{lang === 'it' ? c.it : c.en}</span>
                {c.it !== c.en && (
                  <span className="text-xs text-[var(--muted)] truncate hidden sm:inline">
                    ({lang === 'it' ? c.en : c.it})
                  </span>
                )}
              </div>
              <span className="font-micro text-[9px] text-[var(--muted)]">{c.code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
