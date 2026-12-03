import rawCountries from '@/data/generated/countries.json';
import asiaClues from '@/data/curated/clues/asia1.json';
import naClues from '@/data/curated/clues/northamerica.json';

export interface Country {
  code: string;
  cca2: string;
  name: { en: string; it: string };
  official: { en: string; it: string };
  aliases: string[];
  flag: string;
  status: 'un' | 'disputed' | 'observer';
  continent: string;
  continentIt: string;
  transcontinental: string[] | null;
  subregion: string;
  subregionIt: string;
  capital: { en: string; it: string; lat: number; lng: number; all: string[] };
  multiCapital: boolean;
  largestCity: { name: string; pop: number } | null;
  capitalIsLargest: boolean | null;
  area: number;
  population: { value: number; year: number; source: string } | null;
  gdp: { value: number; year: number; source: string } | null;
  density: number | null;
  languages: { en: string; it: string }[];
  currencies: { code: string; en: string; it: string; symbol: string }[];
  borders: string[];
  landlocked: boolean;
  landlockedAmbiguous: boolean;
  doublyLandlocked: boolean;
  insular: boolean;
  lat: number;
  lng: number;
  minLat: number;
  maxLat: number;
  crosses: { equator: boolean; primeMeridian: boolean; cancer: boolean; capricorn: boolean };
  orgs: string[];
  seas: string[];
  oceans: string[];
  ambSeas: string[];
  tld: string;
  cioc: string;
  callingCode: string;
  ne: { popEst: number; income: string };
  microstate: boolean;
}

export interface CuratedClueEntry {
  fame: 1 | 2 | 3 | 4 | 5;
  landscape: string;
  waters: string[];
  mountains: string[];
  rivers: string[];
  lakes: string[];
  islands: string[];
  cities: string[];
  scripts: string[];
  colonial: { ruler: string | null; independence: number | null; colonizer: boolean };
  history: { y: number; text: string }[];
  culture: string[];
  resources: string[];
  sectors: string[];
  special: string[];
  confusedWith: string[];
}

export const COUNTRIES: Country[] = rawCountries as unknown as Country[];
export const COUNTRY_BY: Record<string, Country> = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));

const CURATED_CLUES: Record<string, CuratedClueEntry> = {
  ...(asiaClues as Record<string, CuratedClueEntry>),
  ...(naClues as Record<string, CuratedClueEntry>),
};

export function getCuratedClue(code: string): CuratedClueEntry | null {
  return CURATED_CLUES[code] ?? null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function bearingDirection(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  lang: 'it' | 'en' = 'it',
): { arrow: string; label: string } {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  const deg = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const dirsIt = ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ovest', 'Ovest', 'Nord-Ovest'];
  const dirsEn = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  const idx = Math.round(deg / 45) % 8;
  return { arrow: arrows[idx], label: lang === 'it' ? dirsIt[idx] : dirsEn[idx] };
}

export function formatPopRange(pop: number | undefined, lang: 'it' | 'en'): string {
  if (!pop) return lang === 'it' ? 'Dato non disponibile' : 'Data unavailable';
  if (pop < 200_000) return lang === 'it' ? 'Meno di 200.000 abitanti' : 'Under 200,000 inhabitants';
  if (pop < 1_000_000) return lang === 'it' ? 'Tra 200.000 e 1 milione' : 'Between 200K and 1M';
  if (pop < 5_000_000) return lang === 'it' ? 'Tra 1 e 5 milioni' : 'Between 1M and 5M';
  if (pop < 15_000_000) return lang === 'it' ? 'Tra 5 e 15 milioni' : 'Between 5M and 15M';
  if (pop < 40_000_000) return lang === 'it' ? 'Tra 15 e 40 milioni' : 'Between 15M and 40M';
  if (pop < 100_000_000) return lang === 'it' ? 'Tra 40 e 100 milioni' : 'Between 40M and 100M';
  return lang === 'it' ? 'Oltre 100 milioni di abitanti' : 'Over 100 million inhabitants';
}

export function inferBiome(c: Country): string {
  const curated = CURATED_CLUES[c.code];
  if (curated?.landscape) return curated.landscape;
  if (c.insular && c.area < 30_000) return 'archipelago';
  if (Math.abs(c.lat) > 62) return 'tundra';
  if (c.subregion.includes('Northern Africa') || c.subregion.includes('Western Asia')) return 'desert';
  if (c.subregion.includes('Alpine') || c.code === 'CHE' || c.code === 'AUT' || c.code === 'NPL' || c.code === 'BTN') return 'alpine';
  if (c.subregion.includes('Nordic') || c.code === 'NOR' || c.code === 'ISL') return 'fjord';
  if (Math.abs(c.lat) < 12 && !c.landlocked) return 'rainforest';
  if (c.continent === 'Africa') return 'savanna';
  if (c.seas.includes('mediterraneo')) return 'mediterranean';
  if (c.landlocked) return 'plateau';
  return 'coastal';
}

const SEA_LABELS_IT: Record<string, string> = {
  mediterraneo: 'Mar Mediterraneo',
  adriatico: 'Mar Adriatico',
  egeo: 'Mar Egeo',
  nero: 'Mar Nero',
  baltico: 'Mar Baltico',
  nord: 'Mare del Nord',
  rosso: 'Mar Rosso',
  caraibi: 'Mar dei Caraibi',
  golfo_persico: 'Golfo Persico',
  caspio: 'Mar Caspio',
};

const OCEAN_LABELS_IT: Record<string, string> = {
  atlantico: 'Oceano Atlantico',
  pacifico: 'Oceano Pacifico',
  indiano: 'Oceano Indiano',
  artico: 'Oceano Artico',
};

export function formatWatersIt(c: Country): string[] {
  const curated = CURATED_CLUES[c.code];
  if (curated && curated.waters.length > 0) return curated.waters;
  const out: string[] = [];
  for (const s of c.seas) out.push(SEA_LABELS_IT[s] ?? s);
  for (const o of c.oceans) out.push(OCEAN_LABELS_IT[o] ?? o);
  return out;
}

export function estimateFame(c: Country): 1 | 2 | 3 | 4 | 5 {
  const curated = CURATED_CLUES[c.code];
  if (curated?.fame) return curated.fame;
  const pop = c.population?.value ?? c.ne.popEst ?? 0;
  if (c.orgs.includes('G7') || (pop > 55_000_000 && c.area > 300_000)) return 1;
  if (pop > 18_000_000 || c.orgs.includes('G20') || c.orgs.includes('EU')) return 2;
  if (pop > 4_000_000 && !c.microstate) return 3;
  if (c.microstate || pop < 900_000 || c.status !== 'un') return 5;
  return 4;
}

export const ORG_LABELS_IT: Record<string, string> = {
  EU: 'Unione Europea',
  SCHENGEN: 'Area Schengen',
  NATO: 'NATO',
  G7: 'G7',
  G20: 'G20',
  OECD: 'OCSE',
  COMMONWEALTH: 'Commonwealth delle Nazioni',
  AU: 'Unione Africana',
  ASEAN: 'ASEAN',
  MERCOSUR: 'Mercosur',
  BRICS: 'BRICS',
  OPEC: 'OPEC',
  ARAB_LEAGUE: 'Lega Araba',
  UNSC_P5: 'Membro permanente Consiglio di Sicurezza ONU',
};
