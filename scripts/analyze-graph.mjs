import fs from 'node:fs';
const cs = JSON.parse(fs.readFileSync('src/data/generated/countries.json', 'utf8'));
const B = Object.fromEntries(cs.map((c) => [c.code, c.borders]));
const codes = cs.map((c) => c.code);
function bfs(s) { const d = { [s]: 0 }; const q = [s]; while (q.length) { const u = q.shift(); for (const v of B[u]) if (d[v] == null) { d[v] = d[u] + 1; q.push(v); } } return d; }
const comps = []; const seen = new Set();
for (const c of codes) { if (seen.has(c)) continue; const d = bfs(c); const m = Object.keys(d); m.forEach((x) => seen.add(x)); comps.push(m); }
comps.sort((a, b) => b.length - a.length);
console.log(comps.map((c) => c.length + ':' + c.slice(0, 5).join('/')).slice(0, 12).join(' | '));
const big = comps[0];
const hist = {};
let max = 0, best = null;
for (const a of big) { const d = bfs(a); for (const b of big) if (a < b) { hist[d[b]] = (hist[d[b]] || 0) + 1; if (d[b] > max) { max = d[b]; best = [a, b]; } } }
console.log('Eurasia-Africa component size', big.length, 'dist hist', JSON.stringify(hist), 'max', max, best);
const am = comps.find((c) => c.includes('USA'));
const h2 = {}; for (const a of am) { const d = bfs(a); for (const b of am) if (a < b) h2[d[b]] = (h2[d[b]] || 0) + 1; }
console.log('Americas-N comp', am.length, JSON.stringify(h2));
const sa = comps.find((c) => c.includes('BRA'));
console.log('SA comp', sa.length, sa.join(','));
