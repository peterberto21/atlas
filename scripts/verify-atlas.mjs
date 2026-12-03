import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const countries = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/countries.json'), 'utf8'));
const world = JSON.parse(fs.readFileSync(path.join(root, 'public/data/world.json'), 'utf8'));

const byCode = Object.fromEntries(countries.map((c) => [c.code, c]));
const worldIds = new Set(world.objects.countries.geometries.map((g) => g.id));

let errors = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    errors++;
  }
}

assert(countries.length >= 195, `Expected >=195 countries, got ${countries.length}`);

// 1. Check border symmetry & world geometry match
for (const c of countries) {
  assert(worldIds.has(c.code), `Missing geometry in world.json for ${c.code}`);
  assert(fs.existsSync(path.join(root, 'public/flags', `${c.code}.svg`)), `Missing flag SVG for ${c.code}`);
  for (const b of c.borders) {
    assert(byCode[b], `${c.code} has unknown border ${b}`);
    assert(byCode[b]?.borders.includes(c.code), `Asymmetric border: ${c.code} -> ${b} not reciprocated`);
  }
}

// BFS helper
function bfsDist(start, end) {
  if (start === end) return 0;
  const dist = { [start]: 0 };
  const q = [start];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of byCode[u]?.borders || []) {
      if (dist[v] != null) continue;
      dist[v] = dist[u] + 1;
      if (v === end) return dist[v];
      q.push(v);
    }
  }
  return -1;
}

// 2. Check Campaign levels
const campaignText = fs.readFileSync(path.join(root, 'src/data/campaign.ts'), 'utf8');
const blMatches = [...campaignText.matchAll(/start:\s*'([A-Z]{3})',\s*end:\s*'([A-Z]{3})'/g)];
for (const m of blMatches) {
  const d = bfsDist(m[1], m[2]);
  assert(d > 0, `Campaign Borderlink ${m[1]} -> ${m[2]} has no land path (dist=${d})`);
}
const ccMatches = [...campaignText.matchAll(/countryCode:\s*'([A-Z]{3})'/g)];
for (const m of ccMatches) {
  assert(byCode[m[1]], `Campaign countryCode ${m[1]} not in countries.json`);
}

// 3. Check Lab Logic puzzles uniqueness
const labText = fs.readFileSync(path.join(root, 'src/data/labPuzzles.ts'), 'utf8');
// Verify every referenced ISO3 code exists
const isoRefs = [...labText.matchAll(/'([A-Z]{3})'/g)].map((m) => m[1]);
for (const code of isoRefs) {
  if (code === 'USD' || code === 'UTC') continue;
  assert(byCode[code], `Unknown ISO code '${code}' in labPuzzles.ts`);
}

console.log(`Verified ${countries.length} countries, ${blMatches.length} campaign Borderlink routes, ${ccMatches.length} campaign detective targets. Errors: ${errors}`);
if (errors > 0) process.exit(1);
