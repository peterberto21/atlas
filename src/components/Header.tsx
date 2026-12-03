'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';
import { PixelIcon } from './PixelIcon';
import { PixelAvatar } from './PixelAvatar';
import { playClick } from '@/lib/audio';
import { rankForLevel } from '@/lib/progression';

export function Header() {
  const { user, lang, t, updateSettings, openAuthModal, openHowToPlay } = useApp();
  const pathname = usePathname();
  const rank = rankForLevel(user?.level ?? 1);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_94%,transparent)] backdrop-blur-md">
      <div className="wrap flex items-center justify-between h-14 sm:h-16 gap-2">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => playClick()}
          className="flex items-center gap-2 group shrink-0"
        >
          <PixelIcon name="logo" size={28} className="group-hover:scale-105 transition-transform" />
          <div className="leading-none">
            <span className="font-pixel text-lg sm:text-xl font-bold tracking-wider text-[var(--sand)]">
              ATLAS
            </span>
            <span className="hidden sm:block font-micro text-[7px] text-[var(--sky)] tracking-widest whitespace-nowrap">
              GEO CHALLENGE
            </span>
          </div>
        </Link>

        {/* Minimalist Uniform-Height Top-Right Controls */}
        <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="Primary controls">
          {/* Daily Streak */}
          <Link
            href="/daily"
            onClick={() => playClick()}
            className={`h-8 sm:h-9 px-2 sm:px-2.5 inline-flex items-center justify-center gap-1.5 border text-xs font-pixel leading-none shrink-0 transition-colors ${
              pathname === '/daily'
                ? 'border-[var(--sand)] bg-[var(--panel2)] text-[var(--sand)]'
                : 'border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)]'
            }`}
            title={t.nav.daily}
          >
            <PixelIcon name="fire" size={16} />
            <span className="text-[var(--sand)] font-bold leading-none">{user?.streakCurrent ?? 0}</span>
          </Link>

          {/* Campaign */}
          <Link
            href="/campaign"
            onClick={() => playClick()}
            className={`hidden sm:inline-flex h-9 px-2.5 items-center justify-center gap-1.5 border text-xs font-pixel leading-none shrink-0 transition-colors ${
              pathname.startsWith('/campaign')
                ? 'border-[var(--sand)] bg-[var(--panel2)] text-[var(--sand)]'
                : 'border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)]'
            }`}
            title={t.nav.campaign}
            aria-label={t.nav.campaign}
          >
            <PixelIcon name="map" size={16} />
            <span className="hidden md:inline uppercase leading-none">{t.nav.campaign}</span>
          </Link>

          {/* Leaderboard */}
          <Link
            href="/leaderboard"
            onClick={() => playClick()}
            className={`hidden sm:inline-flex h-9 px-2.5 items-center justify-center gap-1.5 border text-xs font-pixel leading-none shrink-0 transition-colors ${
              pathname === '/leaderboard'
                ? 'border-[var(--sand)] bg-[var(--panel2)] text-[var(--sand)]'
                : 'border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)]'
            }`}
            title={t.nav.leaderboard}
            aria-label={t.nav.leaderboard}
          >
            <PixelIcon name="trophy" size={16} />
            <span className="hidden md:inline uppercase leading-none">{t.nav.leaderboard}</span>
          </Link>

          {/* How to Play */}
          <button
            type="button"
            onClick={() => {
              playClick();
              openHowToPlay();
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 p-0 inline-flex items-center justify-center border border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sky)] leading-none shrink-0 cursor-pointer transition-colors"
            title={lang === 'it' ? 'Come si gioca' : 'How to play'}
            aria-label="How to play"
          >
            <PixelIcon name="question" size={16} />
          </button>

          {/* Sound Toggle */}
          {user && (
            <button
              type="button"
              onClick={() => {
                playClick();
                updateSettings({ sfxMuted: !user.settings.sfxMuted });
              }}
              className="hidden sm:inline-flex w-9 h-9 p-0 items-center justify-center border border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)] leading-none shrink-0 cursor-pointer transition-colors"
              title={user.settings.sfxMuted ? 'Attiva audio' : 'Disattiva audio'}
              aria-label="Toggle Sound"
            >
              <PixelIcon name={user.settings.sfxMuted ? 'mute' : 'sound'} size={16} />
            </button>
          )}

          {/* Settings */}
          <Link
            href="/settings"
            onClick={() => playClick()}
            className={`w-8 h-8 sm:w-9 sm:h-9 p-0 inline-flex items-center justify-center border leading-none shrink-0 transition-colors ${
              pathname === '/settings'
                ? 'border-[var(--sand)] bg-[var(--panel2)]'
                : 'border-[var(--line)] bg-[var(--panel)] hover:border-[var(--sand)]'
            }`}
            title={t.nav.settings}
            aria-label={t.nav.settings}
          >
            <PixelIcon name="gear" size={16} />
          </Link>

          {/* Auth / Account */}
          {user && (
            <>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  openAuthModal();
                }}
                className={`h-8 sm:h-9 px-2.5 sm:px-3 inline-flex items-center justify-center font-pixel font-bold text-xs uppercase border leading-none cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  user.isGuest
                    ? 'bg-[var(--sand)] text-[#1a1405] border-[#6e5524] hover:brightness-110'
                    : 'bg-[var(--panel)] text-[var(--sky)] border-[var(--line)] hover:border-[var(--sky)]'
                }`}
              >
                {user.isGuest
                  ? lang === 'it'
                    ? 'ACCEDI'
                    : 'SIGN IN'
                  : 'ACCOUNT'}
              </button>

              <Link
                href="/profile"
                onClick={() => playClick()}
                className="h-8 sm:h-9 px-1.5 sm:px-2 inline-flex items-center justify-center gap-1.5 bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--sand)] leading-none shrink-0 transition-colors"
                title={t.nav.profile}
              >
                <PixelAvatar avatar={user.avatar} size={22} className="!border" />
                <div className="hidden lg:flex flex-col justify-center text-left leading-none pr-0.5">
                  <div className="font-pixel text-[11px] leading-none font-bold text-[var(--ink)] max-w-[92px] truncate">
                    {user.username}
                  </div>
                  <div className="font-micro text-[6px] leading-none text-[var(--sand)] mt-1">
                    LV.{user.level} · {rank.titleEn}
                  </div>
                </div>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
