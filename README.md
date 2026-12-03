# ATLAS — The Geography Challenge

Interactive retro-pixel cartography game built with Next.js 15, React 19, TypeScript, and Tailwind CSS v4, featuring real Natural Earth 50m geography (`public/data/world.json`), World Bank 2024 indicators (`src/data/generated/countries.json`), Web Audio 8-bit sound synthesis, and SQLite persistence via Node.js 22 `node:sqlite`.

## Features
- **Space & Pixel Earth Homepage**: Animated 128×128 orthographic pixel globe (`PixelEarth`) floating over a calm Bayer-dithered space backdrop with stars, passing pixel spacecraft/satellites, and comets (`SpaceBackdrop`).
- **Mode 1 — Borderlink**: Connect any start and target country exclusively via real land borders across 5 difficulty tiers (`easy` → `impossible`) on a silent map with keyboard-only input.
- **Mode 2 — Country Detective**: Deduce the mystery country across up to 6 progressive clues revealed on guesses/errors (geography, climate/biome, masked flag palette, silhouette, unlabelled map).
- **Mode 3 — The Geography Lab**: 8 original puzzle formats (*Logic*, *Odd One Out*, *Hidden Connections*, *Map Logic*, *Geographic Rankings*, *Border Hub*, *Coord Radar*, *4×4 Dossier Matrix*) verified against real 2024 indicators.
- **Daily Challenge, 8-Chapter Campaign, Global Leaderboards & 20×20 Pixel Avatar Studio**: Deterministic daily 3-stage expeditions, 14 achievements, 8 ranks, 5 unlockable UI themes, and persistent Username + Password accounts with full avatar customization.

## Requirements
- **Node.js 22.5+** (required for built-in `node:sqlite` — see `.nvmrc` and `package.json`).

## Local Setup & Commands
```bash
npm install
cp .env.example .env.local
npm test        # Verify geographic dataset, clues, and all Lab puzzles
npm run typecheck
npm run dev     # Start development server at http://localhost:3000
```

### Production Build & Start
```bash
npm run build
npm run start
```

## Environment Variables (`.env.example`)
- `ATLAS_SECRET`: Long random string used for HMAC session cookies (generate with `openssl rand -hex 32`).
- `ATLAS_DB_PATH`: SQLite database path (default `./data/atlas.db`; point to a persistent volume in production, e.g. `/data/atlas.db`).
- `ATLAS_COOKIE_SECURE`: Set to `1` in HTTPS production environments.

## Deployment Note
Because ATLAS persists accounts, XP, daily challenges, and leaderboards in SQLite (`data/atlas.db`), deploy to a Node.js host with a persistent volume (e.g. **Railway**, **Render**, or any Docker host using the included `Dockerfile`), or migrate persistence to PostgreSQL using `supabase/schema.sql` before deploying to serverless platforms such as Vercel or Netlify.
