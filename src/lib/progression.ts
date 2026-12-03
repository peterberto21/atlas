export type ThemeId = 'default' | 'forest' | 'sunset' | 'paper' | 'gameboy';

export interface RankDef {
  minLevel: number;
  titleIt: string;
  titleEn: string;
  sprite: string;
}

export const RANKS: RankDef[] = [
  { minLevel: 1, titleIt: 'Tourist', titleEn: 'Tourist', sprite: 'backpack' },
  { minLevel: 5, titleIt: 'Explorer', titleEn: 'Explorer', sprite: 'boots' },
  { minLevel: 10, titleIt: 'Cartographer', titleEn: 'Cartographer', sprite: 'map' },
  { minLevel: 20, titleIt: 'Geographer', titleEn: 'Geographer', sprite: 'compass' },
  { minLevel: 35, titleIt: 'Navigator', titleEn: 'Navigator', sprite: 'wheel' },
  { minLevel: 50, titleIt: 'World Master', titleEn: 'World Master', sprite: 'atlas' },
  { minLevel: 75, titleIt: 'Atlas Legend', titleEn: 'Atlas Legend', sprite: 'legend' },
  { minLevel: 100, titleIt: 'Ultimate Geographer', titleEn: 'Ultimate Geographer', sprite: 'ultimate' },
];

export const THEMES: { id: ThemeId; nameIt: string; nameEn: string; unlockLevel: number; swatch: [string, string, string] }[] = [
  { id: 'default', nameIt: 'Atlante Notturno', nameEn: 'Night Atlas', unlockLevel: 1, swatch: ['#0e1116', '#111c2e', '#e6c47a'] },
  { id: 'forest', nameIt: 'Foresta Boreale', nameEn: 'Boreal Forest', unlockLevel: 3, swatch: ['#0b130f', '#10201a', '#8ee08e'] },
  { id: 'sunset', nameIt: 'Meridiano Tramonto', nameEn: 'Sunset Meridian', unlockLevel: 6, swatch: ['#170f14', '#26151f', '#f2a65a'] },
  { id: 'paper', nameIt: 'Pergamena Antica', nameEn: 'Cartographer Paper', unlockLevel: 10, swatch: ['#1b1a17', '#2a2822', '#e6c47a'] },
  { id: 'gameboy', nameIt: 'Terminale 1989', nameEn: '1989 Handheld', unlockLevel: 15, swatch: ['#0f1f0f', '#1b3a1b', '#d6f08b'] },
];

export interface AchievementDef {
  id: string;
  nameIt: string;
  nameEn: string;
  descIt: string;
  descEn: string;
  sprite: string;
  xpBonus: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_steps', nameIt: 'First Steps', nameEn: 'First Steps', descIt: 'Completa la tua prima partita su ATLAS.', descEn: 'Complete your first game on ATLAS.', sprite: 'boots', xpBonus: 50 },
  { id: 'border_expert', nameIt: 'Border Expert', nameEn: 'Border Expert', descIt: 'Completa 20 percorsi in Borderlink.', descEn: 'Complete 20 Borderlink routes.', sprite: 'link', xpBonus: 200 },
  { id: 'optimal_navigator', nameIt: 'Optimal Navigator', nameEn: 'Optimal Navigator', descIt: 'Completa un percorso Borderlink con passaggi ottimali e 0 errori.', descEn: 'Finish a Borderlink route in optimal steps with 0 errors.', sprite: 'compass', xpBonus: 120 },
  { id: 'fifty_countries', nameIt: 'Globe Trotter', nameEn: 'Globe Trotter', descIt: 'Indovina 50 Paesi unici.', descEn: 'Guess 50 unique countries.', sprite: 'plane', xpBonus: 180 },
  { id: 'country_master', nameIt: 'Country Master', nameEn: 'Country Master', descIt: 'Indovina 100 Paesi unici.', descEn: 'Guess 100 unique countries.', sprite: 'crown', xpBonus: 400 },
  { id: 'no_hints', nameIt: 'No Hints', nameEn: 'No Hints', descIt: 'Vinci una partita senza usare alcun suggerimento.', descEn: 'Win a challenge without using any hints.', sprite: 'eye', xpBonus: 80 },
  { id: 'detective_ace', nameIt: 'Detective Ace', nameEn: 'Detective Ace', descIt: 'Indovina un Paese in Country Detective al primo indizio.', descEn: 'Solve a Country Detective round on clue #1.', sprite: 'detective', xpBonus: 160 },
  { id: 'lab_genius', nameIt: 'Lab Genius', nameEn: 'Lab Genius', descIt: 'Risolvi 10 enigmi in The Geography Lab.', descEn: 'Solve 10 puzzles in The Geography Lab.', sprite: 'lab', xpBonus: 200 },
  { id: 'perfect_day', nameIt: 'Perfect Day', nameEn: 'Perfect Day', descIt: 'Ottieni almeno 2.700/3.000 punti nella Sfida Giornaliera.', descEn: 'Score at least 2,700/3,000 in the Daily Challenge.', sprite: 'sun', xpBonus: 350 },
  { id: 'daily_veteran', nameIt: 'Daily Explorer', nameEn: 'Daily Explorer', descIt: 'Completa la Sfida Giornaliera.', descEn: 'Complete a Daily Challenge.', sprite: 'calendar', xpBonus: 100 },
  { id: 'streak_7', nameIt: 'Streak 7', nameEn: 'Streak 7', descIt: 'Raggiungi 7 giorni consecutivi di Sfida Giornaliera.', descEn: 'Reach a 7-day Daily Challenge streak.', sprite: 'fire', xpBonus: 300 },
  { id: 'world_explorer', nameIt: 'World Explorer', nameEn: 'World Explorer', descIt: 'Completa almeno un livello in tutti gli 8 capitoli della Campagna.', descEn: 'Complete at least one level in all 8 Campaign chapters.', sprite: 'atlas', xpBonus: 500 },
  { id: 'impossible_victor', nameIt: 'Impossible Victor', nameEn: 'Impossible Victor', descIt: 'Vinci una partita a difficoltà Impossible.', descEn: 'Win a match on Impossible difficulty.', sprite: 'skull', xpBonus: 250 },
  { id: 'speed_cartographer', nameIt: 'Speed Cartographer', nameEn: 'Speed Cartographer', descIt: 'Completa una partita vincente in meno di 25 secondi.', descEn: 'Win a game in under 25 seconds.', sprite: 'bolt', xpBonus: 120 },
];

export const ACHIEVEMENT_BY: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  // Smooth RPG curve: Lv 2 = 100, Lv 5 = 700, Lv 10 = 2600, Lv 20 = 9500, Lv 50 = 55k, Lv 100 = 220k
  return Math.round(22 * Math.pow(level - 1, 2.05) + 78 * (level - 1));
}

export function levelFromXp(xp: number): number {
  let lvl = 1;
  while (lvl < 100 && xp >= xpRequiredForLevel(lvl + 1)) {
    lvl++;
  }
  return lvl;
}

export function rankForLevel(level: number): RankDef {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (level >= r.minLevel) current = r;
  }
  return current;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const currentFloor = xpRequiredForLevel(level);
  const nextFloor = level >= 100 ? currentFloor : xpRequiredForLevel(level + 1);
  const span = Math.max(1, nextFloor - currentFloor);
  const pct = level >= 100 ? 100 : Math.min(100, Math.max(0, Math.round(((xp - currentFloor) / span) * 100)));
  return {
    level,
    xp,
    currentFloor,
    nextFloor,
    pct,
    rank: rankForLevel(level),
  };
}

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'impossible';

export const DIFFICULTY_MULT: Record<Difficulty, number> = {
  easy: 1.0,
  medium: 1.35,
  hard: 1.75,
  expert: 2.25,
  impossible: 3.0,
};

export function calculateGameXp(params: {
  won: boolean;
  score: number;
  maxScore: number;
  difficulty: Difficulty;
  timeMs: number;
  hintsUsed: number;
  isDaily?: boolean;
  priorCompletions: number;
}): number {
  if (!params.won) return Math.min(15, Math.max(5, Math.round((params.score / Math.max(1, params.maxScore)) * 20)));
  const ratio = Math.max(0.2, Math.min(1, params.score / Math.max(1, params.maxScore)));
  const base = 45 * DIFFICULTY_MULT[params.difficulty] * ratio;
  const speedBonus = params.timeMs < 30_000 ? 20 : params.timeMs < 60_000 ? 10 : 0;
  const noHintBonus = params.hintsUsed === 0 ? 15 : 0;
  const dailyBonus = params.isDaily ? 45 : 0;
  // Anti-farming: full XP first time, 15% on 2nd completion of identical puzzle, 0% thereafter
  const repeatMult = params.priorCompletions === 0 ? 1 : params.priorCompletions === 1 ? 0.15 : 0;
  return Math.round((base + speedBonus + noHintBonus + dailyBonus) * repeatMult);
}
