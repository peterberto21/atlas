import {
  COUNTRIES,
  COUNTRY_BY,
  ORG_LABELS_IT,
  bearingDirection,
  estimateFame,
  formatPopRange,
  formatWatersIt,
  getCuratedClue,
  haversineKm,
  type Country,
} from './countries';
import type { Difficulty } from '@/lib/progression';

export type LatZone = 'polar_n' | 'temperate_n' | 'tropical' | 'temperate_s' | 'polar_s';

export interface DetectiveClue {
  index: number; // 1..6
  categoryIt: string;
  categoryEn: string;
  textIt: string;
  textEn: string;
  visualType?: 'lat_radar' | 'silhouette' | 'flag_colors' | 'region_map';
}

const DIFF_TO_FAME: Record<Difficulty, number[]> = {
  easy: [1],
  medium: [2],
  hard: [3],
  expert: [4],
  impossible: [5],
};

function seededIndex(seedStr: string, max: number): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % max;
}

/**
 * Masks any word sharing a 5-char root with the country's Italian/English name or capital
 * (e.g. "italiano", "giapponese", "svizzero", "cileno", "norvegese") so clues never spoil!
 */
function scrubCountryRoot(text: string, c: Country): string {
  const roots = new Set<string>();
  for (const raw of [c.name.it, c.name.en, c.capital.it, c.capital.en]) {
    if (!raw) continue;
    for (const part of raw.toLowerCase().split(/[^a-zàèéìòù]+/i)) {
      if (part.length >= 4) {
        const stem = part.slice(0, Math.min(part.length, 4));
        roots.add(stem);
        // Handle y/i orthographic alternations like Kenya -> keniano, Libya -> libico, Syria -> siriano
        if (stem.includes('y')) roots.add(stem.replace(/y/g, 'i'));
      }
    }
  }
  if (!roots.size) return text;
  const tokens = text.split(/(\b[a-zA-ZàèéìòùÀÈÉÌÒÙ]+\b)/);
  return tokens
    .map((tok) => {
      const low = tok.toLowerCase();
      if (low.length < 4) return tok;
      for (const root of roots) {
        if (low.startsWith(root)) return '[osc.]';
      }
      return tok;
    })
    .join('');
}

export function getLatZone(lat: number): LatZone {
  if (lat >= 55) return 'polar_n';
  if (lat >= 23.5) return 'temperate_n';
  if (lat > -23.5) return 'tropical';
  if (lat > -55) return 'temperate_s';
  return 'polar_s';
}

export function latBandLabel(lat: number, lang: 'it' | 'en'): string {
  const zone = getLatZone(lat);
  const labelsIt: Record<LatZone, string> = {
    polar_n: 'Emisfero Boreale · Fascia Subartica / Polare',
    temperate_n: 'Emisfero Boreale · Fascia Temperata',
    tropical: 'Fascia Equatoriale / Tropicale',
    temperate_s: 'Emisfero Australe · Fascia Temperata',
    polar_s: 'Emisfero Australe · Alte Latitudini',
  };
  const labelsEn: Record<LatZone, string> = {
    polar_n: 'Northern Hemisphere · Subarctic / Polar',
    temperate_n: 'Northern Hemisphere · Temperate Zone',
    tropical: 'Equatorial / Tropical Belt',
    temperate_s: 'Southern Hemisphere · Temperate Zone',
    polar_s: 'Southern Hemisphere · High Latitudes',
  };
  return lang === 'it' ? labelsIt[zone] : labelsEn[zone];
}

export function buildCluesForCountry(c: Country): DetectiveClue[] {
  const curated = getCuratedClue(c.code);
  const waters = formatWatersIt(c);
  const popVal = c.population?.value ?? c.ne.popEst;
  const popYear = c.population?.year ?? 2024;
  const gdpVal = c.gdp?.value;
  const gdpYear = c.gdp?.year ?? 2024;
  const borderCount = c.borders.length;

  // Clue 1: Position, Seas/Landlocked & Border Count (+ Latitude Radar visual)
  const coastTextIt = c.doublyLandlocked
    ? 'È uno Stato doppiamente senza sbocco sul mare (circondato solo da Paesi anch’essi senza sbocco).'
    : c.landlocked
      ? 'Non ha alcun sbocco diretto sul mare aperto.'
      : c.insular
        ? `È uno Stato interamente insulare circondato da: ${waters.slice(0, 3).join(', ') || 'oceano aperto'}.`
        : `Ha accesso al mare su: ${waters.slice(0, 3).join(', ') || 'acque oceaniche'}.`;

  const clue1It = `${latBandLabel(c.lat, 'it')}. ${coastTextIt} Confina via terra con ${
    borderCount === 0 ? 'nessuno Stato' : `${borderCount} ${borderCount === 1 ? 'Stato' : 'Stati'}`
  }.`;
  const clue1En = `${latBandLabel(c.lat, 'en')}. ${
    c.landlocked ? 'Landlocked.' : c.insular ? 'Island nation.' : 'Maritime coastline.'
  } Shares ${borderCount} land ${borderCount === 1 ? 'border' : 'borders'}.`;

  // Clue 2: Continent/Subregion, Area, 2024 Population & Density
  const densityStr = c.density != null ? ` Densità: ~${c.density} ab./km².` : '';
  const crossesIt: string[] = [];
  if (c.crosses.equator) crossesIt.push('Equatore');
  if (c.crosses.primeMeridian) crossesIt.push('Meridiano di Greenwich');
  if (c.crosses.cancer) crossesIt.push('Tropico del Cancro');
  if (c.crosses.capricorn) crossesIt.push('Tropico del Capricorno');
  const crossLine = crossesIt.length ? ` È attraversato da: ${crossesIt.join(', ')}.` : '';

  const clue2It = `Regione: ${c.subregionIt} (${c.continentIt}). Superficie di ~${c.area.toLocaleString('it-IT')} km². Popolazione (${popYear}): ${formatPopRange(popVal, 'it')} (~${(popVal / 1_000_000).toFixed(2)} milioni).${densityStr}${crossLine}`;
  const clue2En = `Region: ${c.subregion} (${c.continent}). Area: ~${c.area.toLocaleString('en-US')} km². Population (${popYear}): ${formatPopRange(popVal, 'en')}.`;

  // Clue 3: Economy, Orgs, Culture & History (scrubbed!)
  const orgNames = c.orgs.slice(0, 4).map((o) => ORG_LABELS_IT[o] ?? o);
  const orgIt = orgNames.length ? ` Organizzazioni: ${orgNames.join(', ')}.` : '';
  const gdpTierIt = gdpVal
    ? `PIL nominale (${gdpYear}): circa ${(gdpVal / 1_000_000_000).toFixed(1)} mld USD.`
    : `Fascia economica: ${c.ne.income}.`;
  const scriptsIt = curated?.scripts?.length ? ` Sistema di scrittura: ${curated.scripts.join(', ')}.` : '';
  const histIt = curated?.history?.[0]
    ? ` Nel ${curated.history[0].y}: ${scrubCountryRoot(curated.history[0].text, c)}`
    : curated?.colonial?.ruler && curated.colonial.independence
      ? ` Indipendenza da ${curated.colonial.ruler} nel ${curated.colonial.independence}.`
      : '';
  const langsSafeIt = scrubCountryRoot(c.languages.map((l) => l.it).slice(0, 3).join(', '), c);
  const clue3It = `${gdpTierIt}${orgIt} Lingue ufficiali: ${langsSafeIt || 'locali'}.${scriptsIt}${histIt}`;
  const clue3En = `Nominal GDP (${gdpYear}): ${gdpVal ? `~$${(gdpVal / 1_000_000_000).toFixed(1)}B` : c.ne.income}. Orgs: ${orgNames.join(', ') || 'N/A'}.`;

  // Clue 4: Vector Silhouette + Physical Geography (mountains/rivers/special)
  const physParts: string[] = [];
  if (curated?.mountains?.length) physParts.push(`Rilievi: ${curated.mountains.slice(0, 3).join(', ')}`);
  if (curated?.rivers?.length) physParts.push(`Fiumi: ${curated.rivers.slice(0, 2).join(', ')}`);
  if (curated?.special?.[0]) physParts.push(scrubCountryRoot(curated.special[0], c));
  const clue4It = physParts.length
    ? `Ecco la sagoma territoriale dello Stato. ${physParts.join('. ')}.`
    : `Osserva la sagoma vettoriale dei confini nazionali (latitudine media ${Math.round(c.lat)}°).`;
  const clue4En = `Inspect the country's vector silhouette outline (mean latitude ${Math.round(c.lat)}°).`;

  // Clue 5: Flag Color Palette ONLY (no flag image!) + Cities & Currency
  const curr = c.currencies[0];
  const currIt = curr ? `Valuta: ${scrubCountryRoot(curr.it, c)} (${curr.code}).` : '';
  const cityIt =
    c.capitalIsLargest === false && c.largestCity
      ? ` La capitale non è la città più popolosa (primato di ${c.largestCity.name}).`
      : curated?.cities?.length
        ? ` Città principali oltre alla capitale: ${curated.cities.slice(0, 3).join(', ')}.`
        : '';
  const clue5It = `Colori presenti nella bandiera nazionale (in ordine alfabetico). ${currIt}${cityIt}`.trim();
  const clue5En = `Colors appearing on the national flag (alphabetical, no layout shown). ${cityIt}`;

  // Clue 6 (Final attempt): Unlabelled Region Map + Capital Initial + Borders
  const neighborNamesIt = c.borders
    .slice(0, 3)
    .map((b) => COUNTRY_BY[b]?.name.it)
    .filter(Boolean);
  const borderRevealIt = neighborNamesIt.length
    ? `Confina direttamente con: ${neighborNamesIt.join(', ')}.`
    : `Dominio internet: ${c.tld || 'N/D'} · Prefisso: ${c.callingCode || 'N/D'}.`;
  const capLetter = c.capital.it
    ? `La capitale inizia con "${c.capital.it[0]}" (${c.capital.it.length} lettere).`
    : '';
  const clue6It = `Mappa muta della regione circostante. ${borderRevealIt} ${capLetter}`.trim();
  const clue6En = `Unlabelled regional crop map. Capital starts with "${c.capital.en?.[0] ?? '?'}" (${c.capital.en?.length ?? 0} chars).`;

  return [
    { index: 1, categoryIt: 'Posizione & Confini', categoryEn: 'Position & Borders', textIt: clue1It, textEn: clue1En, visualType: 'lat_radar' },
    { index: 2, categoryIt: 'Territorio & Demografia (2024)', categoryEn: 'Territory & Population (2024)', textIt: clue2It, textEn: clue2En },
    { index: 3, categoryIt: 'Economia, Storia & Cultura', categoryEn: 'Economy, History & Culture', textIt: clue3It, textEn: clue3En },
    { index: 4, categoryIt: 'Sagoma Territoriale', categoryEn: 'Country Silhouette', textIt: clue4It, textEn: clue4En, visualType: 'silhouette' },
    { index: 5, categoryIt: 'Colori Bandiera & Città', categoryEn: 'Flag Colors & Cities', textIt: clue5It, textEn: clue5En, visualType: 'flag_colors' },
    { index: 6, categoryIt: 'Cartina Regionale & Capitale', categoryEn: 'Region Map & Capital', textIt: clue6It, textEn: clue6En, visualType: 'region_map' },
  ];
}

export function pickDetectiveCountry(difficulty: Difficulty, seed?: string, specificCode?: string): Country {
  if (specificCode && COUNTRY_BY[specificCode]) {
    return COUNTRY_BY[specificCode];
  }
  const fames = DIFF_TO_FAME[difficulty];
  let pool = COUNTRIES.filter((c) => fames.includes(estimateFame(c)));
  if (!pool.length) pool = COUNTRIES;
  const s = seed || `${difficulty}-${Math.random()}`;
  return pool[seededIndex(s, pool.length)];
}

export function evaluateDetectiveGuess(params: {
  targetCode: string;
  guessCode: string;
  lang?: 'it' | 'en';
}): {
  correct: boolean;
  guessCountry: { code: string; nameIt: string; nameEn: string; flag: string; lat: number; lng: number } | null;
  distanceKm: number;
  bearing: { arrow: string; label: string };
} {
  const target = COUNTRY_BY[params.targetCode];
  const guess = COUNTRY_BY[params.guessCode];
  if (!target || !guess) {
    return {
      correct: false,
      guessCountry: null,
      distanceKm: 0,
      bearing: { arrow: '·', label: '?' },
    };
  }
  const correct = target.code === guess.code;
  const distanceKm = correct ? 0 : haversineKm(guess.lat, guess.lng, target.lat, target.lng);
  const bearing = bearingDirection(guess.lat, guess.lng, target.lat, target.lng, params.lang ?? 'it');
  return {
    correct,
    guessCountry: {
      code: guess.code,
      nameIt: guess.name.it,
      nameEn: guess.name.en,
      flag: guess.flag,
      lat: guess.lat,
      lng: guess.lng,
    },
    distanceKm,
    bearing,
  };
}

export function scoreDetective(params: {
  won: boolean;
  attemptsUsed: number; // 1..6 (clues unlocked = attemptsUsed)
}): { score: number; maxScore: number; accuracy: number; firstClueWin: boolean } {
  if (!params.won) return { score: 0, maxScore: 1000, accuracy: 0, firstClueWin: false };
  const clamped = Math.max(1, Math.min(6, params.attemptsUsed));
  const score = Math.max(250, 1000 - (clamped - 1) * 150);
  const accuracy = Math.max(20, Math.round((1 / (1 + (clamped - 1) * 0.35)) * 100));
  return {
    score,
    maxScore: 1000,
    accuracy,
    firstClueWin: clamped === 1,
  };
}

export function visualClueMetadata(c: Country) {
  return {
    latZone: getLatZone(c.lat),
    latBand: latBandLabel(c.lat, 'it'),
    code: c.code,
  };
}
