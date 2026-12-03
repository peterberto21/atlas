'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DICT, type Lang } from '@/lib/i18n';
import { ACHIEVEMENT_BY } from '@/lib/progression';
import { playAchievement, setAudioConfig } from '@/lib/audio';
import { PixelIcon } from './PixelIcon';
import { ParticleBurst } from './ParticleBurst';
import { AuthModal } from './AuthModal';
import { HowToPlayModal } from './HowToPlayModal';
import type { AvatarConfig, UserSettings } from '@/server/db';

export interface UserProfile {
  id: string;
  username: string;
  email: string | null;
  isGuest: boolean;
  authProvider?: string;
  hasFirebaseLinked?: boolean;
  countryCode: string | null;
  avatar: AvatarConfig;
  xp: number;
  level: number;
  streakCurrent: number;
  streakBest: number;
  lastDailyDate: string | null;
  activeTitle: string | null;
  settings: UserSettings;
  stats: {
    gamesPlayed: number;
    gamesWon: number;
    bestScore: number;
    avgAccuracy: number;
    avgTimeMs: number;
    favoriteMode: string | null;
    modeBests: Record<string, number>;
    guessedCountries: string[];
    achievements: { achievement_id: string; unlocked_at: string }[];
    campaignProgress: { chapter_id: string; level_id: string; best_score: number; completed_at: string }[];
  };
}

interface AppContextValue {
  user: UserProfile | null;
  loading: boolean;
  lang: Lang;
  t: (typeof DICT)['it'] | (typeof DICT)['en'];
  refreshUser: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  notifyAchievements: (ids: string[]) => void;
  triggerParticles: () => void;
  openAuthModal: () => void;
  openHowToPlay: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastIds, setToastIds] = useState<string[]>([]);
  const [particleTick, setParticleTick] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  const syncDomSettings = useCallback((s?: UserSettings) => {
    if (typeof document === 'undefined' || !s) return;
    const html = document.documentElement;
    if (s.theme && s.theme !== 'default') {
      html.setAttribute('data-theme', s.theme);
    } else {
      html.removeAttribute('data-theme');
    }
    html.setAttribute('data-cb', s.colorblind ? '1' : '0');
    html.setAttribute('data-anim', s.anim ? '1' : '0');
    html.setAttribute('data-fx', s.fx ? '1' : '0');
    setAudioConfig(s.sfxVolume ?? 0.6, Boolean(s.sfxMuted));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        syncDomSettings(data.user?.settings);
      }
    } finally {
      setLoading(false);
    }
  }, [syncDomSettings]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      if (!user) return;
      const merged = { ...user.settings, ...patch };
      setUser({ ...user, settings: merged });
      syncDomSettings(merged);
      await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: patch }),
      });
    },
    [user, syncDomSettings],
  );

  const triggerParticles = useCallback(() => {
    setParticleTick((n) => n + 1);
  }, []);

  const notifyAchievements = useCallback((ids: string[]) => {
    if (!ids?.length) return;
    playAchievement();
    setParticleTick((n) => n + 1);
    setToastIds((prev) => [...prev, ...ids]);
    setTimeout(() => {
      setToastIds((prev) => prev.slice(ids.length));
    }, 4500);
  }, []);

  const lang: Lang = user?.settings?.lang === 'en' ? 'en' : 'it';
  const t = DICT[lang];

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        lang,
        t,
        refreshUser,
        updateSettings,
        notifyAchievements,
        triggerParticles,
        openAuthModal: () => setAuthModalOpen(true),
        openHowToPlay: () => setHowToPlayOpen(true),
      }}
    >
      {children}
      <ParticleBurst trigger={particleTick} />
      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
      {howToPlayOpen && <HowToPlayModal onClose={() => setHowToPlayOpen(false)} />}

      {/* Achievement Toast Overlay */}
      {toastIds.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm">
          {toastIds.map((id, i) => {
            const def = ACHIEVEMENT_BY[id];
            if (!def) return null;
            return (
              <div key={`${id}-${i}`} className="px-panel hot p-3 flex items-center gap-3 anim-pop">
                <PixelIcon name={def.sprite} size={32} />
                <div className="min-w-0">
                  <div className="eyebrow">ACHIEVEMENT UNLOCKED · +{def.xpBonus} XP</div>
                  <div className="font-pixel font-bold text-sm text-[var(--sand)]">
                    {lang === 'it' ? def.nameIt : def.nameEn}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {lang === 'it' ? def.descIt : def.descEn}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
