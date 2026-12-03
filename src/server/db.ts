import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {
  ACHIEVEMENT_BY,
  calculateGameXp,
  levelFromXp,
  type Difficulty,
  type ThemeId,
} from '@/lib/progression';

export interface AvatarConfig {
  skin: string;
  hairStyle?: 'short' | 'spiky' | 'bob' | 'long' | 'curly' | 'mohawk' | 'bun' | 'bald';
  hat:
    | 'none'
    | 'spiky'
    | 'bob'
    | 'explorer'
    | 'crown'
    | 'cap'
    | 'visor'
    | 'beret'
    | 'beanie'
    | 'astronaut'
    | 'headphones'
    | 'pirate'
    | 'wizard'
    | 'bandana';
  hairColor?: string;
  outfit: string;
  outfitStyle?: 'explorer' | 'spacesuit' | 'hoodie' | 'suit' | 'captain' | 'labcoat' | 'armor';
  accentColor?: string;
  bg: string;
  bgPattern?: 'solid' | 'stars' | 'grid' | 'planet' | 'stripes' | 'horizon';
  eyes:
    | 'classic'
    | 'happy'
    | 'glasses'
    | 'sunglasses'
    | 'visor'
    | 'wink'
    | 'cool'
    | 'monocle'
    | 'eyepatch'
    | 'starry';
  mouth?: 'smile' | 'grin' | 'neutral' | 'smirk' | 'surprised' | 'cat' | 'mask';
  facialHair?: 'none' | 'stubble' | 'mustache' | 'beard' | 'goatee' | 'freckles' | 'scar';
  accessory?: 'none' | 'scarf' | 'medal' | 'compass' | 'cape' | 'bowtie' | 'backpack';
  frame?: 'default' | 'gold' | 'cyan' | 'emerald' | 'coral' | 'violet';
}

export interface UserSettings {
  lang: 'it' | 'en';
  theme: ThemeId;
  sfxVolume: number;
  sfxMuted: boolean;
  anim: boolean;
  fx: boolean;
  colorblind: boolean;
  showCoords: boolean;
  showOptimal: boolean;
}

export const DEFAULT_AVATAR: AvatarConfig = {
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
};

export const DEFAULT_SETTINGS: UserSettings = {
  lang: 'it',
  theme: 'default',
  sfxVolume: 0.6,
  sfxMuted: false,
  anim: true,
  fx: true,
  colorblind: false,
  showCoords: true,
  showOptimal: true,
};

export interface UserRow {
  id: string;
  username: string;
  email: string | null;
  password_hash: string | null;
  firebase_uid: string | null;
  auth_provider: string;
  is_guest: number;
  country_code: string | null;
  avatar_json: string;
  xp: number;
  level: number;
  streak_current: number;
  streak_best: number;
  last_daily_date: string | null;
  active_title: string | null;
  settings_json: string;
  created_at: string;
}

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const dbPath = path.resolve(process.cwd(), process.env.ATLAS_DB_PATH || './data/atlas.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      password_hash TEXT,
      is_guest INTEGER NOT NULL DEFAULT 1,
      country_code TEXT,
      avatar_json TEXT NOT NULL,
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      streak_current INTEGER NOT NULL DEFAULT 0,
      streak_best INTEGER NOT NULL DEFAULT 0,
      last_daily_date TEXT,
      active_title TEXT,
      settings_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS game_runs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      puzzle_id TEXT NOT NULL,
      score INTEGER NOT NULL,
      max_score INTEGER NOT NULL,
      accuracy REAL NOT NULL,
      time_ms INTEGER NOT NULL,
      hints_used INTEGER NOT NULL DEFAULT 0,
      won INTEGER NOT NULL,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      meta_json TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_game_runs_user ON game_runs(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_game_runs_mode ON game_runs(mode, created_at);

    CREATE TABLE IF NOT EXISTS daily_progress (
      user_id TEXT NOT NULL,
      date_key TEXT NOT NULL,
      stage_borderlink_json TEXT,
      stage_detective_json TEXT,
      stage_lab_json TEXT,
      total_score INTEGER NOT NULL DEFAULT 0,
      total_time_ms INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      PRIMARY KEY (user_id, date_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS guessed_countries (
      user_id TEXT NOT NULL,
      iso3 TEXT NOT NULL,
      first_guessed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, iso3),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaign_progress (
      user_id TEXT NOT NULL,
      chapter_id TEXT NOT NULL,
      level_id TEXT NOT NULL,
      best_score INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, chapter_id, level_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_achievements (
      user_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (user_id, achievement_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS completed_puzzles (
      user_id TEXT NOT NULL,
      puzzle_id TEXT NOT NULL,
      completions INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, puzzle_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Safe migration for Firebase Auth columns on existing SQLite DBs
  const cols = db.prepare('PRAGMA table_info(users)').all() as { name: string }[];
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('firebase_uid')) {
    db.exec('ALTER TABLE users ADD COLUMN firebase_uid TEXT');
  }
  if (!colNames.has('auth_provider')) {
    db.exec("ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'local'");
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid)');

  dbInstance = db;
  return db;
}

export function getUserProfileStats(userId: string) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow | undefined;
  if (!user) return null;

  const totals = db
    .prepare(
      `SELECT
        COUNT(*) as gamesPlayed,
        SUM(CASE WHEN won = 1 THEN 1 ELSE 0 END) as gamesWon,
        COALESCE(MAX(score), 0) as bestScore,
        COALESCE(AVG(accuracy), 0) as avgAccuracy,
        COALESCE(AVG(time_ms), 0) as avgTimeMs
      FROM game_runs WHERE user_id = ?`,
    )
    .get(userId) as {
    gamesPlayed: number;
    gamesWon: number;
    bestScore: number;
    avgAccuracy: number;
    avgTimeMs: number;
  };

  const modeRows = db
    .prepare(
      `SELECT mode, COUNT(*) as cnt, COALESCE(MAX(score), 0) as best
       FROM game_runs WHERE user_id = ? GROUP BY mode`,
    )
    .all(userId) as { mode: string; cnt: number; best: number }[];

  const modeBests: Record<string, number> = { borderlink: 0, detective: 0, lab: 0, daily: 0 };
  let favoriteMode: string | null = null;
  let maxCnt = 0;
  for (const r of modeRows) {
    modeBests[r.mode] = r.best;
    if (r.cnt > maxCnt) {
      maxCnt = r.cnt;
      favoriteMode = r.mode;
    }
  }

  const dailyBestRow = db
    .prepare('SELECT COALESCE(MAX(total_score), 0) as best FROM daily_progress WHERE user_id = ? AND completed = 1')
    .get(userId) as { best: number };
  modeBests.daily = dailyBestRow?.best ?? 0;

  const guessedRows = db
    .prepare('SELECT iso3 FROM guessed_countries WHERE user_id = ? ORDER BY first_guessed_at ASC')
    .all(userId) as { iso3: string }[];

  const achRows = db
    .prepare('SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_id = ? ORDER BY unlocked_at ASC')
    .all(userId) as { achievement_id: string; unlocked_at: string }[];

  const campRows = db
    .prepare('SELECT chapter_id, level_id, best_score, completed_at FROM campaign_progress WHERE user_id = ?')
    .all(userId) as { chapter_id: string; level_id: string; best_score: number; completed_at: string }[];

  let avatar: AvatarConfig = DEFAULT_AVATAR;
  let settings: UserSettings = DEFAULT_SETTINGS;
  try {
    avatar = { ...DEFAULT_AVATAR, ...JSON.parse(user.avatar_json) };
  } catch {}
  try {
    settings = { ...DEFAULT_SETTINGS, ...JSON.parse(user.settings_json) };
  } catch {}

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    isGuest: user.is_guest === 1,
    authProvider: user.auth_provider || 'local',
    hasFirebaseLinked: Boolean(user.firebase_uid),
    countryCode: user.country_code,
    avatar,
    xp: user.xp,
    level: user.level,
    streakCurrent: user.streak_current,
    streakBest: user.streak_best,
    lastDailyDate: user.last_daily_date,
    activeTitle: user.active_title,
    settings,
    stats: {
      gamesPlayed: totals.gamesPlayed ?? 0,
      gamesWon: totals.gamesWon ?? 0,
      bestScore: Math.max(totals.bestScore ?? 0, modeBests.daily),
      avgAccuracy: Math.round((totals.avgAccuracy ?? 0) * 100) / 100,
      avgTimeMs: Math.round(totals.avgTimeMs ?? 0),
      favoriteMode,
      modeBests,
      guessedCountries: guessedRows.map((g) => g.iso3),
      achievements: achRows,
      campaignProgress: campRows,
    },
  };
}

export function grantAchievementIfMissing(userId: string, achievementId: string): boolean {
  const db = getDb();
  const def = ACHIEVEMENT_BY[achievementId];
  if (!def) return false;
  const existing = db
    .prepare('SELECT 1 FROM user_achievements WHERE user_id = ? AND achievement_id = ?')
    .get(userId, achievementId);
  if (existing) return false;
  db.prepare('INSERT INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)').run(
    userId,
    achievementId,
    new Date().toISOString(),
  );
  // Add bonus XP from achievement
  const u = db.prepare('SELECT xp FROM users WHERE id = ?').get(userId) as { xp: number } | undefined;
  if (u) {
    const newXp = u.xp + def.xpBonus;
    db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(newXp, levelFromXp(newXp), userId);
  }
  return true;
}

export function recordGuessedCountries(userId: string, codes: string[]) {
  if (!codes.length) return;
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare('INSERT OR IGNORE INTO guessed_countries (user_id, iso3, first_guessed_at) VALUES (?, ?, ?)');
  for (const c of codes) {
    if (c && c.length === 3) stmt.run(userId, c, now);
  }
}

export function recordGameRun(params: {
  userId: string;
  mode: 'borderlink' | 'detective' | 'lab';
  difficulty: Difficulty;
  puzzleId: string;
  score: number;
  maxScore: number;
  accuracy: number;
  timeMs: number;
  hintsUsed: number;
  won: boolean;
  guessedCodes?: string[];
  isDaily?: boolean;
  optimalBorderlink?: boolean;
  detectiveFirstClue?: boolean;
  meta?: Record<string, unknown>;
}): { xpEarned: number; newAchievements: string[]; newLevel: number } {
  const db = getDb();
  const prevRow = db
    .prepare('SELECT completions FROM completed_puzzles WHERE user_id = ? AND puzzle_id = ?')
    .get(params.userId, params.puzzleId) as { completions: number } | undefined;
  const priorCompletions = prevRow?.completions ?? 0;

  const xpEarned = calculateGameXp({
    won: params.won,
    score: params.score,
    maxScore: params.maxScore,
    difficulty: params.difficulty,
    timeMs: params.timeMs,
    hintsUsed: params.hintsUsed,
    isDaily: params.isDaily,
    priorCompletions,
  });

  const runId = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO game_runs (id, user_id, mode, difficulty, puzzle_id, score, max_score, accuracy, time_ms, hints_used, won, xp_earned, meta_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    runId,
    params.userId,
    params.mode,
    params.difficulty,
    params.puzzleId,
    Math.round(params.score),
    Math.round(params.maxScore),
    params.accuracy,
    Math.round(params.timeMs),
    params.hintsUsed,
    params.won ? 1 : 0,
    xpEarned,
    params.meta ? JSON.stringify(params.meta) : null,
    now,
  );

  if (params.won) {
    db.prepare(
      `INSERT INTO completed_puzzles (user_id, puzzle_id, completions) VALUES (?, ?, 1)
       ON CONFLICT(user_id, puzzle_id) DO UPDATE SET completions = completions + 1`,
    ).run(params.userId, params.puzzleId);
  }

  if (params.won && params.guessedCodes?.length) {
    recordGuessedCountries(params.userId, params.guessedCodes);
  }

  const u = db.prepare('SELECT xp FROM users WHERE id = ?').get(params.userId) as { xp: number };
  const updatedXp = (u?.xp ?? 0) + xpEarned;
  const newLevel = levelFromXp(updatedXp);
  db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(updatedXp, newLevel, params.userId);

  // Evaluate achievements
  const newAchievements: string[] = [];
  const checkAndAdd = (id: string, cond: boolean) => {
    if (cond && grantAchievementIfMissing(params.userId, id)) {
      newAchievements.push(id);
    }
  };

  checkAndAdd('first_steps', true);
  if (params.won) {
    checkAndAdd('no_hints', params.hintsUsed === 0);
    checkAndAdd('impossible_victor', params.difficulty === 'impossible');
    checkAndAdd('speed_cartographer', params.timeMs > 0 && params.timeMs < 25_000);
    checkAndAdd('optimal_navigator', !!params.optimalBorderlink);
    checkAndAdd('detective_ace', !!params.detectiveFirstClue);
  }

  const borderWins = (
    db.prepare("SELECT COUNT(*) as c FROM game_runs WHERE user_id = ? AND mode = 'borderlink' AND won = 1").get(params.userId) as {
      c: number;
    }
  ).c;
  checkAndAdd('border_expert', borderWins >= 20);

  const labWins = (
    db.prepare("SELECT COUNT(*) as c FROM game_runs WHERE user_id = ? AND mode = 'lab' AND won = 1").get(params.userId) as {
      c: number;
    }
  ).c;
  checkAndAdd('lab_genius', labWins >= 10);

  const guessedCnt = (
    db.prepare('SELECT COUNT(*) as c FROM guessed_countries WHERE user_id = ?').get(params.userId) as { c: number }
  ).c;
  checkAndAdd('fifty_countries', guessedCnt >= 50);
  checkAndAdd('country_master', guessedCnt >= 100);

  const postUser = db.prepare('SELECT level FROM users WHERE id = ?').get(params.userId) as { level: number };
  return { xpEarned, newAchievements, newLevel: postUser?.level ?? newLevel };
}
