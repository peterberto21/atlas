// ATLAS data pipeline: Natural Earth + mledoze/countries (CC-BY-SA / ODbL) + World Bank + curated tables -> generated game database
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoArea, geoBounds, geoCentroid } from 'd3-geo';
import { topology } from 'topojson-server';
import { feature, merge, neighbors } from 'topojson-client';
import * as C from '../data-src/curated.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data-src', f), 'utf8'));
const outDir = path.join(root, 'src/data/generated');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'public/data'), { recursive: true });
fs.mkdirSync(path.join(root, 'public/flags'), { recursive: true });

const raw = src('countries.json');
const ne = src('ne_50m_countries.geojson');
const pp = src('ne_pp.geojson');
const wbPop = src('wb_pop.json')[1];
const wbGdp = src('wb_gdp.json')[1];

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const warn = [];
const W = (m) => { warn.push(m); console.warn('WARN', m); };

// ---------- playable set ----------
const EXTRA = ['PSE', 'UNK', 'TWN'];
const base = raw.filter((x) => x.independent === true || EXTRA.includes(x.cca3));
const codes = new Set(base.map((x) => x.cca3));
const byCode = Object.fromEntries(base.map((x) => [x.cca3, x]));
console.log('playable states:', codes.size);

// ---------- geometry ----------
const neCode = (p) => (p.ADM0_A3 === 'KOS' ? 'UNK' : p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : p.ADM0_A3);
const MERGE = { SOL: 'SOM', CYN: 'CYP' };
const feats = ne.features.filter((f) => f.properties.ADM0_A3 !== 'KAS');
const code2feat = {};
const nonPlayable = [];
for (const f of feats) {
  let c = neCode(f.properties);
  if (MERGE[f.properties.ADM0_A3]) c = MERGE[f.properties.ADM0_A3];
  if (codes.has(c)) (code2feat[c] ||= []).push(f); else nonPlayable.push(f);
}
const missingGeom = [...codes].filter((c) => !code2feat[c]);
if (missingGeom.length) W('no geometry: ' + missingGeom.join(','));

// pass 1 topology -> merge multi-feature countries
const topo1 = topology(Object.fromEntries(feats.map((f, i) => [i, f])), 1e5);
const idxOf = new Map(feats.map((f, i) => [f, i]));
const geomObjs = topo1.objects;
const mergedGeom = {};
for (const c of Object.keys(code2feat)) {
  const fs_ = code2feat[c];
  if (fs_.length > 1) {
    const gs = fs_.map((f) => geomObjs[idxOf.get(f)]);
    // topology objects: each is a Feature with geometry
    const geoms = gs.map((g) => g.geometry ?? g);
    mergedGeom[c] = merge(topo1, geoms);
  }
}
const outFeatures = [];
const mkFeature = (id, geometry, props) => ({ type: 'Feature', id, properties: props, geometry });
for (const c of [...codes]) {
  const fs_ = code2feat[c]; if (!fs_) continue;
  const geometry = mergedGeom[c] ?? fs_[0].geometry;
  outFeatures.push(mkFeature(c, geometry, { n: c }));
}
for (const f of nonPlayable) {
  const p = f.properties;
  outFeatures.push(mkFeature('x-' + p.ADM0_A3, f.geometry, { x: 1, n: p.NAME_IT || p.NAME, sov: neCode(p) }));
}
const topo = topology({ countries: { type: 'FeatureCollection', features: outFeatures } }, 1e5);
fs.writeFileSync(path.join(root, 'public/data/world.json'), JSON.stringify(topo));
console.log('world.json KB', Math.round(fs.statSync(path.join(root, 'public/data/world.json')).size / 1024));

// geometric properties
const fc = feature(topo, topo.objects.countries);
const geoInfo = {};
const TROPIC = 23.4366;
for (const f of fc.features) {
  if (String(f.id).startsWith('x-')) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let eq = false, pm = false, can = false, cap = false, area = 0;
  let minLat = 90, maxLat = -90;
  for (const pc of polys) {
    const b = geoBounds({ type: 'Polygon', coordinates: pc });
    const [[x0, y0], [x1, y1]] = b;
    minLat = Math.min(minLat, y0); maxLat = Math.max(maxLat, y1);
    if (y0 < 0 && y1 > 0) eq = true;
    if (y0 < TROPIC && y1 > TROPIC) can = true;
    if (y0 < -TROPIC && y1 > -TROPIC) cap = true;
    if (x0 <= x1 && x0 < 0 && x1 > 0 && Math.abs(x1 - x0) < 90) pm = true;
  }
  area = geoArea(f);
  const [lng, lat] = geoCentroid(f);
  geoInfo[f.id] = { eq, pm, can, cap, lat: +lat.toFixed(2), lng: +lng.toFixed(2), minLat: +minLat.toFixed(2), maxLat: +maxLat.toFixed(2), polys: polys.length, area };
}

// ---------- adjacency ----------
const arr = topo.objects.countries.geometries;
const nb = neighbors(arr);
const geomAdj = {};
arr.forEach((g, i) => { if (String(g.id).startsWith('x-')) return; geomAdj[g.id] = nb[i].map((j) => arr[j].id).filter((id) => !String(id).startsWith('x-')); });

const adj = {};
for (const c of codes) adj[c] = new Set();
for (const c of codes) for (const b of byCode[c].borders || []) {
  if (C.NON_PLAYABLE_BORDER_CODES.includes(b)) continue;
  if (!codes.has(b)) { W(`border ${c}-${b} points outside playable set`); continue; }
  adj[c].add(b); adj[b].add(c);
}
for (const [a, b] of C.BORDER_ADD) { adj[a].add(b); adj[b].add(a); }
for (const [a, b] of C.BORDER_REMOVE) { adj[a].delete(b); adj[b].delete(a); }
// symmetric check of source
for (const c of codes) for (const b of byCode[c].borders || []) {
  if (codes.has(b) && !(byCode[b].borders || []).includes(c)) W(`asymmetric source border ${c}->${b}`);
}
// compare with geometry
const diffs = [];
for (const c of codes) {
  for (const b of adj[c]) if (c < b && !(geomAdj[c] || []).includes(b)) diffs.push(`${c}-${b}: in dataset, not touching in NE-50m geometry`);
  for (const b of geomAdj[c] || []) if (c < b && !adj[c].has(b)) diffs.push(`${c}-${b}: touching in NE-50m geometry, not in dataset`);
}
console.log('adjacency vs geometry diffs:\n  ' + diffs.join('\n  '));
const borders = Object.fromEntries([...codes].sort().map((c) => [c, [...adj[c]].sort()]));
fs.writeFileSync(path.join(outDir, 'borders.json'), JSON.stringify(borders));
fs.writeFileSync(path.join(root, 'data-src/adjacency-diff-report.txt'), diffs.join('\n'));

// ---------- stats ----------
const latest = (rows) => { const m = {}; for (const r of rows) if (r.value != null && r.countryiso3code && (!m[r.countryiso3code] || +r.date > m[r.countryiso3code].year)) m[r.countryiso3code] = { value: r.value, year: +r.date }; return m; };
const popWB = latest(wbPop), gdpWB = latest(wbGdp);

// ---------- cities ----------
const cities = {};
for (const f of pp.features) {
  const p = f.properties; const a3 = p.adm0_a3 === 'KOS' ? 'UNK' : p.adm0_a3;
  (cities[a3] ||= []).push({ name: p.name, pop: p.pop_max, cap: p.adm0cap === 1, lat: p.latitude, lng: p.longitude });
}

const SUBREGION_IT = {
  'Northern Europe': 'Europa settentrionale', 'Southern Europe': 'Europa meridionale', 'Western Europe': 'Europa occidentale', 'Eastern Europe': 'Europa orientale',
  'Central Europe': 'Europa centrale', 'Southeast Europe': 'Europa sud-orientale', 'Central Asia': 'Asia centrale', 'Eastern Asia': 'Asia orientale',
  'South-Eastern Asia': 'Asia sud-orientale', 'Southern Asia': 'Asia meridionale', 'Western Asia': 'Asia occidentale', 'Northern Africa': 'Africa settentrionale',
  'Western Africa': 'Africa occidentale', 'Middle Africa': 'Africa centrale', 'Eastern Africa': 'Africa orientale', 'Southern Africa': 'Africa meridionale',
  Caribbean: 'Caraibi', 'Central America': 'America centrale', 'North America': 'America settentrionale', 'South America': 'America meridionale',
  'Australia and New Zealand': 'Australia e Nuova Zelanda', Melanesia: 'Melanesia', Micronesia: 'Micronesia', Polynesia: 'Polinesia',
};
const CONTINENT_IT = { Europe: 'Europa', Asia: 'Asia', Africa: 'Africa', 'North America': 'Nord America', 'South America': 'Sud America', Oceania: 'Oceania' };

const neBy = {};
for (const f of feats) neBy[neCode(f.properties)] = f.properties;

const missingLang = new Set(), missingCur = new Set();
const out = [];
const unknownOrg = [];
const orgSets = Object.fromEntries(Object.entries(C.ORGS).map(([k, v]) => [k, new Set(v.split(' '))]));
for (const [k, s] of Object.entries(orgSets)) for (const c of s) if (!codes.has(c)) unknownOrg.push(k + ':' + c);
for (const [k, o] of [...Object.entries(C.SEAS), ...Object.entries(C.OCEANS)]) for (const c of [...o.yes, ...o.amb]) if (!codes.has(c)) unknownOrg.push(k + ':' + c);
if (unknownOrg.length) console.warn('unknown codes in curated tables:', unknownOrg.join(' '));

for (const c of [...codes].sort()) {
  const r = byCode[c]; const p = neBy[c] || {}; const g = geoInfo[c];
  const nameIt = C.IT_NAME_OVERRIDES[c] || r.translations?.ita?.common || p.NAME_IT || r.name.common;
  const caps = r.capital || [];
  const cityList = cities[c] || [];
  const capCity = cityList.find((x) => x.cap) || null;
  const largest = cityList.length ? cityList.reduce((a, b) => (b.pop > a.pop ? b : a)) : null;
  const capLL = r.capitalInfo?.latlng || (capCity ? [capCity.lat, capCity.lng] : null);
  let capitalIsLargest = null;
  if (caps.length === 1 && largest && capCity) capitalIsLargest = capCity.name === largest.name || capCity.pop >= largest.pop;
  if (C.CAP_LARGEST_FALSE.includes(c)) capitalIsLargest = false;
  else if (C.CAP_LARGEST_TRUE_EXTRA.includes(c)) capitalIsLargest = true;
  else if (C.CAP_LARGEST_NULL.includes(c)) capitalIsLargest = null;
  else if (capitalIsLargest === false) { W(`unvetted capital!=largest for ${c}; set to null`); capitalIsLargest = null; }
  const largestOut = c === 'LKA' ? { name: 'Colombo', pop: 752993 } : largest ? { name: largest.name, pop: largest.pop } : null;
  const popRec = popWB[c] ? { ...popWB[c], source: 'World Bank SP.POP.TOTL' } : p.POP_EST ? { value: p.POP_EST, year: p.POP_YEAR || 2019, source: 'Natural Earth POP_EST' } : null;
  const gdpRec = gdpWB[c] ? { ...gdpWB[c], source: 'World Bank NY.GDP.MKTP.CD' } : p.GDP_MD ? { value: p.GDP_MD * 1e6, year: p.GDP_YEAR || 2019, source: 'Natural Earth GDP_MD' } : null;
  const langs = Object.values(r.languages || {}).map((en) => { if (!C.LANG_IT[en]) missingLang.add(en); return { en, it: C.LANG_IT[en] || en }; });
  const curs = Object.entries(r.currencies || {}).map(([code, v]) => { if (!C.CUR_IT[code]) missingCur.add(code); return { code, en: v.name, it: C.CUR_IT[code] || v.name, symbol: v.symbol || '' }; });
  if (c === 'BGR') { curs.length = 0; curs.push({ code: 'EUR', en: 'Euro', it: 'euro', symbol: '€' }); } // euro adopted 1 Jan 2026
  const continent = C.PRIMARY_CONTINENT[c] || p.CONTINENT || (r.region === 'Americas' ? (r.subregion === 'South America' ? 'South America' : 'North America') : r.region);
  const aliasSet = new Set([nameIt, r.name.common, r.name.official, r.translations?.ita?.official, ...(C.EXTRA_ALIASES[c] || []), ...(r.altSpellings || []).filter((a) => a.length > 3)].filter(Boolean).map(norm).filter((a) => a.length > 1));
  const orgs = Object.keys(orgSets).filter((k) => orgSets[k].has(c));
  if (continent === 'Africa') orgs.push('AU');
  const seas = Object.entries(C.SEAS).filter(([, o]) => o.yes.includes(c)).map(([k]) => k);
  const oceans = Object.entries(C.OCEANS).filter(([, o]) => o.yes.includes(c)).map(([k]) => k);
  const ambSeas = [...Object.entries(C.SEAS), ...Object.entries(C.OCEANS)].filter(([, o]) => o.amb.includes(c)).map(([k]) => k);
  const status = c === 'VAT' ? 'observer' : c === 'PSE' ? 'observer' : c === 'UNK' || c === 'TWN' ? 'disputed' : 'un';
  const nb_ = borders[c];
  out.push({
    code: c, cca2: r.cca2,
    name: { en: r.name.common, it: nameIt },
    official: { en: r.name.official, it: r.translations?.ita?.official || null },
    aliases: [...aliasSet],
    flag: `/flags/${c}.svg`,
    status,
    continent, continentIt: CONTINENT_IT[continent] || continent,
    transcontinental: C.TRANSCONTINENTAL[c] || null,
    subregion: r.subregion || null, subregionIt: SUBREGION_IT[r.subregion] || r.subregion || null,
    capital: caps.length ? { en: caps[0], it: C.CAPITAL_IT[caps[0]] || caps[0], lat: capLL?.[0] ?? null, lng: capLL?.[1] ?? null, all: caps } : null,
    multiCapital: caps.length > 1,
    largestCity: largestOut,
    capitalIsLargest,
    area: r.area, population: popRec, gdp: gdpRec,
    density: popRec && r.area ? Math.round((popRec.value / r.area) * 10) / 10 : null,
    languages: langs, currencies: curs,
    borders: nb_,
    landlocked: !!r.landlocked, landlockedAmbiguous: C.LANDLOCK_AMBIGUOUS.includes(c),
    doublyLandlocked: false,
    insular: nb_.length === 0,
    lat: g?.lat ?? r.latlng[0], lng: g?.lng ?? r.latlng[1],
    minLat: g?.minLat, maxLat: g?.maxLat,
    crosses: { equator: !!g?.eq || C.CROSS_EQUATOR_EXTRA.includes(c), primeMeridian: !!g?.pm, cancer: C.CROSS_AMBIGUOUS.cancer.includes(c) ? null : !!g?.can, capricorn: !!g?.cap },
    orgs, seas, oceans, ambSeas,
    tld: r.tld?.[0] || null, cioc: r.cioc || null,
    callingCode: r.idd?.root ? r.idd.root + (r.idd.suffixes?.length === 1 ? r.idd.suffixes[0] : '') : null,
    ne: { popEst: p.POP_EST ?? null, income: p.INCOME_GRP ?? null },
    microstate: (r.area ?? 1e9) < 1500,
  });
}
// doubly landlocked
const outBy = Object.fromEntries(out.map((x) => [x.code, x]));
for (const x of out) x.doublyLandlocked = x.landlocked && x.borders.length > 0 && x.borders.every((b) => outBy[b].landlocked);
// coherence: landlocked <-> no sea
for (const x of out) {
  if (x.landlocked && !x.landlockedAmbiguous && (x.seas.length || x.oceans.length)) W(`${x.code} landlocked yet has sea/ocean (check: ${[...x.seas, ...x.oceans]})`);
}
if (missingLang.size) W('missing IT language: ' + [...missingLang]);
if (missingCur.size) W('missing IT currency: ' + [...missingCur]);
fs.writeFileSync(path.join(outDir, 'countries.json'), JSON.stringify(out));
console.log('countries.json KB', Math.round(fs.statSync(path.join(outDir, 'countries.json')).size / 1024), 'entries', out.length);

// lite index for the browser (names + borders only; no answers to puzzles live here)
fs.writeFileSync(path.join(outDir, 'lite.json'), JSON.stringify(out.map((x) => ({ c: x.code, it: x.name.it, en: x.name.en, a: x.aliases, k: x.continent, b: x.borders, m: x.microstate ? 1 : 0, s: x.status === 'disputed' ? 1 : x.status === 'observer' ? 2 : 0 }))));

// ---------- flags ----------
const flagDir = path.join(root, 'node_modules/flag-icons/flags/4x3');
let flagMiss = [];
for (const x of out) {
  const f = path.join(flagDir, x.cca2.toLowerCase() + '.svg');
  if (fs.existsSync(f)) fs.copyFileSync(f, path.join(root, 'public/flags', x.code + '.svg')); else flagMiss.push(x.code);
}
if (flagMiss.length) W('missing flags ' + flagMiss.join(','));

// ---------- review report ----------
const rep = [];
rep.push('capital != largest city: ' + out.filter((x) => x.capitalIsLargest === false).map((x) => `${x.code}(${x.capital.en}/${x.largestCity.name})`).join(' '));
rep.push('capitalIsLargest unknown: ' + out.filter((x) => x.capitalIsLargest === null).map((x) => x.code).join(' '));
rep.push('doubly landlocked: ' + out.filter((x) => x.doublyLandlocked).map((x) => x.code).join(' '));
rep.push('landlocked: ' + out.filter((x) => x.landlocked).map((x) => x.code).join(' '));
rep.push('equator: ' + out.filter((x) => x.crosses.equator).map((x) => x.code).join(' '));
rep.push('prime meridian: ' + out.filter((x) => x.crosses.primeMeridian).map((x) => x.code).join(' '));
rep.push('cancer: ' + out.filter((x) => x.crosses.cancer).map((x) => x.code).join(' '));
rep.push('capricorn: ' + out.filter((x) => x.crosses.capricorn).map((x) => x.code).join(' '));
rep.push('insular (no land border): ' + out.filter((x) => x.insular).map((x) => x.code).join(' '));
rep.push('no capital coords: ' + out.filter((x) => !x.capital || x.capital.lat == null).map((x) => x.code).join(' '));
rep.push('no pop: ' + out.filter((x) => !x.population).map((x) => x.code).join(' '));
rep.push('continents: ' + ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'].map((k) => `${k}=${out.filter((x) => x.continent === k).length}`).join(' '));
rep.push('unknown continent: ' + out.filter((x) => !CONTINENT_IT[x.continent]).map((x) => x.code + ':' + x.continent).join(' '));
rep.push('most neighbours: ' + [...out].sort((a, b) => b.borders.length - a.borders.length).slice(0, 8).map((x) => x.code + '=' + x.borders.length).join(' '));
fs.writeFileSync(path.join(root, 'data-src/review-report.txt'), rep.join('\n'));
console.log(rep.join('\n'));
console.log('DONE; warnings:', warn.length);
