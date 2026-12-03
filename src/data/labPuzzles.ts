import { COUNTRY_BY, haversineKm, type Country } from '@/engine/countries';
import type { Difficulty } from '@/lib/progression';

export type LabType =
  | 'logic'
  | 'odd'
  | 'connection'
  | 'map'
  | 'ranking'
  | 'border_sieve'
  | 'coord_hunt'
  | 'stat_match';

export interface LogicCondition {
  id: string;
  labelIt: string;
  labelEn: string;
  check: (c: Country) => boolean;
}

export interface LabLogicPuzzle {
  id: string;
  type: 'logic';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  answerCode: string;
  conditions: LogicCondition[];
  explanationIt: string;
  explanationEn: string;
}

export interface LabOddPuzzle {
  id: string;
  type: 'odd';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  options: string[]; // ISO3 codes
  answerCode: string;
  explanationIt: string;
  explanationEn: string;
}

export interface LabConnectionPuzzle {
  id: string;
  type: 'connection';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  countries: string[]; // ISO3 codes shown
  choices: { id: string; labelIt: string; labelEn: string }[];
  answerChoiceId: string;
  explanationIt: string;
  explanationEn: string;
}

export interface LabMapPuzzle {
  id: string;
  type: 'map';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  focusCodes: string[]; // codes to highlight/frame on map
  hiddenTargetCode: string; // country highlighted as '?' or missing
  highlightMode: 'target' | 'missing_neighbor';
  answerCode: string;
  explanationIt: string;
  explanationEn: string;
}

export type RankingMetric = 'area_desc' | 'pop_desc' | 'lat_north_desc' | 'distance_rome_asc' | 'density_desc';

export interface LabRankingPuzzle {
  id: string;
  type: 'ranking';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  countries: string[]; // 4-5 ISO3 codes
  metric: RankingMetric;
  explanationIt: string;
  explanationEn: string;
}

export interface LabBorderSievePuzzle {
  id: string;
  type: 'border_sieve';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  mustBorder: string[];
  mustNotBorder?: string[];
  answerCode: string;
  explanationIt: string;
  explanationEn: string;
}

export interface LabCoordHuntPuzzle {
  id: string;
  type: 'coord_hunt';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  answerCode: string;
  telemetryIt: string;
  telemetryEn: string;
  explanationIt: string;
  explanationEn: string;
}

export interface LabStatMatchPuzzle {
  id: string;
  type: 'stat_match';
  difficulty: Difficulty;
  titleIt: string;
  titleEn: string;
  promptIt: string;
  promptEn: string;
  hintIt: string;
  hintEn: string;
  pairs: { code: string; clueIt: string; clueEn: string }[];
  explanationIt: string;
  explanationEn: string;
}

export type LabPuzzle =
  | LabLogicPuzzle
  | LabOddPuzzle
  | LabConnectionPuzzle
  | LabMapPuzzle
  | LabRankingPuzzle
  | LabBorderSievePuzzle
  | LabCoordHuntPuzzle
  | LabStatMatchPuzzle;

export function computeRankingOrder(codes: string[], metric: RankingMetric): string[] {
  const rome = { lat: 41.9028, lng: 12.4964 };
  const val = (code: string): number => {
    const c = COUNTRY_BY[code];
    if (!c) return 0;
    switch (metric) {
      case 'area_desc':
        return c.area;
      case 'pop_desc':
        return c.population?.value ?? c.ne.popEst ?? 0;
      case 'lat_north_desc':
        return c.capital.lat ?? c.lat;
      case 'density_desc':
        return c.density ?? 0;
      case 'distance_rome_asc':
        return -haversineKm(rome.lat, rome.lng, c.capital.lat ?? c.lat, c.capital.lng ?? c.lng);
    }
  };
  return [...codes].sort((a, b) => val(b) - val(a));
}

export const LAB_PUZZLES: LabPuzzle[] = [
  // =========================================================================
  // TYPE A — GEOGRAPHIC LOGIC (verified uniquely against countries.json!)
  // =========================================================================
  {
    id: 'lab-logic-1',
    type: 'logic',
    difficulty: 'easy',
    titleIt: 'Enigma Alpino',
    titleEn: 'Alpine Riddle',
    promptIt: 'Individua l’unico Stato sovrano che soddisfa tutte le condizioni elencate.',
    promptEn: 'Identify the unique sovereign state matching every condition below.',
    hintIt: 'È nell’Europa centrale e ospita quattro lingue ufficiali.',
    hintEn: 'Located in Central Europe with four official languages.',
    answerCode: 'CHE',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in Europa', labelEn: 'Located in Europe', check: (c) => c.continent === 'Europe' },
      { id: 'c2', labelIt: 'Non ha sbocco sul mare', labelEn: 'Landlocked state', check: (c) => c.landlocked },
      { id: 'c3', labelIt: 'Confina con almeno 5 Stati', labelEn: 'Borders at least 5 states', check: (c) => c.borders.length >= 5 },
      { id: 'c4', labelIt: 'La capitale non è la città più popolosa', labelEn: 'Capital is not the largest city', check: (c) => c.capitalIsLargest === false },
      { id: 'c5', labelIt: 'Non fa parte dell’Unione Europea', labelEn: 'Not an EU member', check: (c) => !c.orgs.includes('EU') },
    ],
    explanationIt: 'La Svizzera (CHE) è senza sbocco sul mare, confina con 5 Stati (ITA, FRA, DEU, AUT, LIE), ha Berna come capitale pur essendo Zurigo/Ginevra più popolose e non aderisce all’UE.',
    explanationEn: 'Switzerland (CHE) is landlocked, borders 5 countries, has Bern as capital (smaller than Zurich/Geneva), and is not an EU member.',
  },
  {
    id: 'lab-logic-2',
    type: 'logic',
    difficulty: 'medium',
    titleIt: 'Il Gigante Andino senza Mare',
    titleEn: 'Landlocked Andean Giant',
    promptIt: 'Trova lo Stato che rispetta simultaneamente tutte e cinque le condizioni.',
    promptEn: 'Find the state that satisfies all five conditions.',
    hintIt: 'Una delle sue lingue ufficiali è il quechua.',
    hintEn: 'Quechua is among its official languages.',
    answerCode: 'BOL',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in Sud America', labelEn: 'Located in South America', check: (c) => c.continent === 'South America' },
      { id: 'c2', labelIt: 'È privo di sbocco sul mare', labelEn: 'Landlocked', check: (c) => c.landlocked },
      { id: 'c3', labelIt: 'Confina con esattamente 5 Paesi', labelEn: 'Borders exactly 5 countries', check: (c) => c.borders.length === 5 },
      { id: 'c4', labelIt: 'Superficie superiore a 1.000.000 km²', labelEn: 'Area > 1,000,000 km²', check: (c) => c.area > 1_000_000 },
      { id: 'c5', labelIt: 'Popolazione (2024) oltre 10 milioni', labelEn: '2024 population > 10M', check: (c) => (c.population?.value ?? 0) > 10_000_000 },
    ],
    explanationIt: 'Solo Bolivia e Paraguay sono senza sbocco sul mare in Sud America; la Bolivia supera il milione di km² e confina con 5 Stati (ARG, BRA, CHL, PER, PRY).',
    explanationEn: 'Only Bolivia and Paraguay are landlocked in South America; Bolivia exceeds 1M km² and borders 5 countries.',
  },
  {
    id: 'lab-logic-3',
    type: 'logic',
    difficulty: 'hard',
    titleIt: 'Doppio Isolamento Centroasiatico',
    titleEn: 'Double Landlock in Central Asia',
    promptIt: 'Quale Stato soddisfa tutte le condizioni geografiche e demografiche?',
    promptEn: 'Which state matches all geographic and demographic constraints?',
    hintIt: 'È uno dei soli due Stati al mondo doppiamente senza sbocco sul mare.',
    hintEn: 'One of only two doubly landlocked countries on Earth.',
    answerCode: 'UZB',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in Asia', labelEn: 'Located in Asia', check: (c) => c.continent === 'Asia' },
      { id: 'c2', labelIt: 'È doppiamente senza sbocco sul mare', labelEn: 'Doubly landlocked', check: (c) => c.doublyLandlocked },
      { id: 'c3', labelIt: 'Confina con esattamente 5 Stati', labelEn: 'Borders exactly 5 states', check: (c) => c.borders.length === 5 },
      { id: 'c4', labelIt: 'Popolazione (2024) superiore a 30 milioni', labelEn: '2024 population > 30M', check: (c) => (c.population?.value ?? 0) > 30_000_000 },
    ],
    explanationIt: 'Al mondo esistono solo due Stati doppiamente senza sbocco sul mare: Liechtenstein e Uzbekistan (UZB). L’Uzbekistan confina con AFG, KAZ, KGZ, TJK, TKM.',
    explanationEn: 'Only Liechtenstein and Uzbekistan are doubly landlocked worldwide; Uzbekistan is in Asia and borders 5 countries.',
  },
  {
    id: 'lab-logic-4',
    type: 'logic',
    difficulty: 'expert',
    titleIt: 'Crocevia Equatoriale e del Cancro?',
    titleEn: 'Atlantic & Sahel Logic',
    promptIt: 'Dedurre lo Stato africano che soddisfa ogni vincolo.',
    promptEn: 'Deduce the African state satisfying every constraint.',
    hintIt: 'Il meridiano di Greenwich attraversa il Paese e confina con il Mali.',
    hintEn: 'The Prime Meridian crosses it and it borders Mali.',
    answerCode: 'BFA',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in Africa', labelEn: 'Located in Africa', check: (c) => c.continent === 'Africa' },
      { id: 'c2', labelIt: 'È senza sbocco sul mare', labelEn: 'Landlocked', check: (c) => c.landlocked },
      { id: 'c3', labelIt: 'È attraversato dal Meridiano di Greenwich', labelEn: 'Crossed by Prime Meridian', check: (c) => c.crosses.primeMeridian },
      { id: 'c4', labelIt: 'Confina con esattamente 6 Paesi', labelEn: 'Borders exactly 6 countries', check: (c) => c.borders.length === 6 },
      { id: 'c5', labelIt: 'Popolazione (2024) tra 15 e 30 milioni', labelEn: '2024 pop between 15M and 30M', check: (c) => { const p = c.population?.value ?? 0; return p >= 15_000_000 && p <= 30_000_000; } },
    ],
    explanationIt: 'Il Burkina Faso (BFA) è senza sbocco sul mare, attraversato dal Meridiano di Greenwich, conta ~23,5 milioni di abitanti (2024) e confina con 6 Stati (BEN, CIV, GHA, MLI, NER, TGO).',
    explanationEn: 'Burkina Faso (BFA) is landlocked, crossed by the Prime Meridian, has ~23.5M people (2024), and borders 6 states.',
  },
  {
    id: 'lab-logic-5',
    type: 'logic',
    difficulty: 'impossible',
    titleIt: 'Microstato Mediterraneo Unico',
    titleEn: 'Single-Border Sovereign Enclave',
    promptIt: 'Individua lo Stato sovrano che risponde a tutti e cinque i requisiti.',
    promptEn: 'Identify the sovereign state matching all five requirements.',
    hintIt: 'Confina con un solo Paese dell’UE ed è privo di sbocco sul mare.',
    hintEn: 'Landlocked and surrounded by a single EU country.',
    answerCode: 'SMR',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in Europa meridionale', labelEn: 'Southern Europe', check: (c) => c.subregion === 'Southern Europe' },
      { id: 'c2', labelIt: 'È un microstato senza sbocco sul mare', labelEn: 'Landlocked microstate', check: (c) => c.microstate && c.landlocked },
      { id: 'c3', labelIt: 'Confina con esattamente 1 Stato', labelEn: 'Borders exactly 1 state', check: (c) => c.borders.length === 1 },
      { id: 'c4', labelIt: 'Superficie superiore a 10 km²', labelEn: 'Area > 10 km²', check: (c) => c.area > 10 },
      { id: 'c5', labelIt: 'Popolazione (2024) tra 20.000 e 50.000', labelEn: '2024 pop 20K–50K', check: (c) => { const p = c.population?.value ?? 0; return p >= 20_000 && p <= 50_000; } },
    ],
    explanationIt: 'San Marino (SMR) è un’enclave all’interno dell’Italia (1 solo confine), ha 61 km² (>10 km², a differenza del Vaticano) e ~34.000 abitanti (2024).',
    explanationEn: 'San Marino (SMR) is enclaved inside Italy, spans 61 km² (unlike Vatican City < 1 km²), and has ~34K residents (2024).',
  },
  {
    id: 'lab-logic-6',
    type: 'logic',
    difficulty: 'medium',
    titleIt: 'Il Doppio Tropico Oceanico',
    titleEn: 'Pacific & Indian Ocean Giant',
    promptIt: 'Quale Stato insulare soddisfa tutte le condizioni?',
    promptEn: 'Which island state satisfies all conditions?',
    hintIt: 'La sua capitale pianificata è nell’entroterra tra due metropoli costiere.',
    hintEn: 'Its planned capital sits inland between two coastal metropolises.',
    answerCode: 'AUS',
    conditions: [
      { id: 'c1', labelIt: 'È uno Stato insulare', labelEn: 'Island nation', check: (c) => c.insular },
      { id: 'c2', labelIt: 'È attraversato dal Tropico del Capricorno', labelEn: 'Crossed by Tropic of Capricorn', check: (c) => c.crosses.capricorn },
      { id: 'c3', labelIt: 'Densità inferiore a 10 ab./km²', labelEn: 'Density < 10/km²', check: (c) => (c.density ?? 999) < 10 },
      { id: 'c4', labelIt: 'La capitale non è la città più popolosa', labelEn: 'Capital is not largest city', check: (c) => c.capitalIsLargest === false },
    ],
    explanationIt: 'L’Australia (AUS) è uno Stato-continente insulare attraversato dal Tropico del Capricorno, con densità 3,5 ab./km² (2024) e Canberra capitale (più piccola di Sydney).',
    explanationEn: 'Australia (AUS) is crossed by the Tropic of Capricorn, has 3.5 people/km² (2024), and Canberra is smaller than Sydney.',
  },
  {
    id: 'lab-logic-7',
    type: 'logic',
    difficulty: 'hard',
    titleIt: 'L’Imbuto Centroamericano',
    titleEn: 'The Two-Ocean Isthmus',
    promptIt: 'Quale Stato dell’America Centrale soddisfa tutte le condizioni?',
    promptEn: 'Which Central American state satisfies every condition?',
    hintIt: 'Il suo nome ufficiale è legato a un celebre canale interoceanico.',
    hintEn: 'Famous for its interoceanic canal.',
    answerCode: 'PAN',
    conditions: [
      { id: 'c1', labelIt: 'Si trova in America Centrale', labelEn: 'Central America', check: (c) => c.subregion === 'Central America' },
      { id: 'c2', labelIt: 'Bagna sia l’Oceano Atlantico/Caraibi sia il Pacifico', labelEn: 'Coasts on both Caribbean/Atlantic and Pacific', check: (c) => c.oceans.includes('pacifico') && (c.seas.includes('caraibi') || c.oceans.includes('atlantico')) },
      { id: 'c3', labelIt: 'Confina direttamente con il Sud America', labelEn: 'Borders South America', check: (c) => c.borders.includes('COL') },
      { id: 'c4', labelIt: 'Popolazione (2024) inferiore a 6 milioni', labelEn: '2024 pop < 6M', check: (c) => (c.population?.value ?? 0) < 6_000_000 },
    ],
    explanationIt: 'Panama (PAN) collega l’America Centrale al Sud America confinando con la Colombia e affacciandosi su Caraibi e Pacifico.',
    explanationEn: 'Panama (PAN) connects Central and South America via its border with Colombia and coasts on both oceans.',
  },

  // =========================================================================
  // TYPE B — ODD ONE OUT (verified against countries.json)
  // =========================================================================
  {
    id: 'lab-odd-1',
    type: 'odd',
    difficulty: 'easy',
    titleIt: 'L’Intruso Mediterraneo',
    titleEn: 'Mediterranean Outlier',
    promptIt: 'Quattro di questi Paesi si affacciano sul Mar Mediterraneo. Qual è l’intruso?',
    promptEn: 'Four of these countries border the Mediterranean Sea. Which is the outlier?',
    hintIt: 'Controlla la costa meridionale della Penisola Iberica.',
    hintEn: 'Check the western edge of the Iberian Peninsula.',
    options: ['ITA', 'ESP', 'PRT', 'GRC', 'TUN'],
    answerCode: 'PRT',
    explanationIt: 'Italia, Spagna, Grecia e Tunisia si affacciano tutte sul Mar Mediterraneo; il Portogallo (PRT) si affaccia esclusivamente sull’Oceano Atlantico.',
    explanationEn: 'Italy, Spain, Greece, and Tunisia all border the Mediterranean; Portugal (PRT) faces only the Atlantic Ocean.',
  },
  {
    id: 'lab-odd-2',
    type: 'odd',
    difficulty: 'medium',
    titleIt: 'Capitali Ingannevoli',
    titleEn: 'Deceptive Capitals',
    promptIt: 'In quattro di questi Paesi la capitale NON è la città più popolosa. Qual è l’eccezione?',
    promptEn: 'In four of these countries the capital is NOT the largest city. Which is the exception?',
    hintIt: 'Pensa a Tokyo, Canberra, Brasilia, Ankara e Ottawa.',
    hintEn: 'Compare Tokyo, Canberra, Brasília, Ankara, and Ottawa.',
    options: ['AUS', 'BRA', 'TUR', 'CAN', 'JPN'],
    answerCode: 'JPN',
    explanationIt: 'In Australia (Sydney > Canberra), Brasile (San Paolo > Brasilia), Turchia (Istanbul > Ankara) e Canada (Toronto > Ottawa) la capitale non è la prima città. In Giappone (JPN), Tokyo è sia capitale sia metropoli più popolosa.',
    explanationEn: 'In Australia, Brazil, Turkey, and Canada the largest city is not the capital; in Japan (JPN), Tokyo is both.',
  },
  {
    id: 'lab-odd-3',
    type: 'odd',
    difficulty: 'hard',
    titleIt: 'Confini senza Mare',
    titleEn: 'Access to the Sea',
    promptIt: 'Quattro di questi Paesi sono completamente privi di sbocco sul mare. Quale ha una costa?',
    promptEn: 'Four of these countries are completely landlocked. Which one has a coastline?',
    hintIt: 'Osserva il Corno d’Africa.',
    hintEn: 'Look closely at the Horn of Africa.',
    options: ['ETH', 'SSD', 'UGA', 'RWA', 'ERI'],
    answerCode: 'ERI',
    explanationIt: 'Etiopia, Sud Sudan, Uganda e Ruanda sono Stati senza sbocco sul mare; l’Eritrea (ERI) ha un lungo litorale sul Mar Rosso.',
    explanationEn: 'Ethiopia, South Sudan, Uganda, and Rwanda are landlocked; Eritrea (ERI) borders the Red Sea.',
  },
  {
    id: 'lab-odd-4',
    type: 'odd',
    difficulty: 'expert',
    titleIt: 'Equatore o Tropici?',
    titleEn: 'Crossing the Equator',
    promptIt: 'Quattro di questi Paesi sono attraversati dall’Equatore. Quale NON lo è?',
    promptEn: 'Four of these countries are crossed by the Equator. Which one is NOT?',
    hintIt: 'Uno di questi Stati sudamericani si trova interamente a nord dell’Equatore.',
    hintEn: 'One of these lies entirely north of the Equator.',
    options: ['ECU', 'COL', 'VEN', 'BRA', 'KEN'],
    answerCode: 'VEN',
    explanationIt: 'Ecuador, Colombia, Brasile e Kenya sono attraversati dalla linea dell’Equatore (0°); il Venezuela (VEN) si trova interamente nell’Emisfero Boreale.',
    explanationEn: 'Ecuador, Colombia, Brazil, and Kenya cross the Equator; Venezuela (VEN) lies entirely in the Northern Hemisphere.',
  },
  {
    id: 'lab-odd-5',
    type: 'odd',
    difficulty: 'impossible',
    titleIt: 'Geografia delle Enclave',
    titleEn: 'Single-Border Anomaly',
    promptIt: 'Quattro di questi Stati hanno esattamente un solo vicino terrestre. Quale ne ha due?',
    promptEn: 'Four of these states have exactly one land neighbor. Which one has two?',
    hintIt: 'Controlla i microstati e gli Stati peninsulari europei.',
    hintEn: 'Inspect the European microstates.',
    options: ['PRT', 'LSO', 'QAT', 'MCO', 'AND'],
    answerCode: 'AND',
    explanationIt: 'Portogallo (ESP), Lesotho (ZAF), Qatar (SAU) e Monaco (FRA) confinano con un solo Stato; Andorra (AND) confina con due Stati: Francia e Spagna.',
    explanationEn: 'Portugal, Lesotho, Qatar, and Monaco each border only one country; Andorra (AND) borders both France and Spain.',
  },
  {
    id: 'lab-odd-6',
    type: 'odd',
    difficulty: 'medium',
    titleIt: 'Membri dell’Area Schengen?',
    titleEn: 'European Union Membership',
    promptIt: 'Quattro di questi Paesi fanno parte dell’Unione Europea. Qual è l’unico non membro?',
    promptEn: 'Four of these countries are EU members. Which one is NOT?',
    hintIt: 'È noto per i fiordi scandinavi e i giacimenti del Mare del Nord.',
    hintEn: 'Famous for fjords and North Sea energy reserves.',
    options: ['SWE', 'FIN', 'NOR', 'DNK', 'EST'],
    answerCode: 'NOR',
    explanationIt: 'Svezia, Finlandia, Danimarca ed Estonia sono membri dell’Unione Europea; la Norvegia (NOR) fa parte dello Spazio Economico Europeo ma non dell’UE.',
    explanationEn: 'Sweden, Finland, Denmark, and Estonia are EU members; Norway (NOR) is in the EEA/Schengen but outside the EU.',
  },

  // =========================================================================
  // TYPE C — HIDDEN CONNECTIONS
  // =========================================================================
  {
    id: 'lab-conn-1',
    type: 'connection',
    difficulty: 'easy',
    titleIt: 'Connessione Tellurica',
    titleEn: 'Tectonic Connection',
    promptIt: 'Quale caratteristica geografica accomuna tutti e quattro questi Paesi?',
    promptEn: 'What geographic characteristic do all four countries share?',
    hintIt: 'Pensa alle placche tettoniche e all’energia naturale del sottosuolo.',
    hintEn: 'Think of tectonic plate boundaries and geothermal energy.',
    countries: ['JPN', 'ISL', 'IDN', 'NZL'],
    choices: [
      { id: 'a', labelIt: 'Sono tutti Stati insulari con intensa attività vulcanica e sismica su margini di placca', labelEn: 'All are island nations with intense volcanic/seismic activity on plate boundaries' },
      { id: 'b', labelIt: 'Sono tutti attraversati dall’Equatore', labelEn: 'All are crossed by the Equator' },
      { id: 'c', labelIt: 'Adottano tutti lo stesso fuso orario UTC+9', labelEn: 'All share the UTC+9 time zone' },
      { id: 'd', labelIt: 'Fanno tutti parte dell’ASEAN', labelEn: 'All belong to ASEAN' },
    ],
    answerChoiceId: 'a',
    explanationIt: 'Giappone, Islanda, Indonesia e Nuova Zelanda sono tutti Stati insulari caratterizzati da vulcanismo attivo lungo margini tettonici convergenti o divergenti.',
    explanationEn: 'Japan, Iceland, Indonesia, and New Zealand are all island states marked by active volcanism along tectonic plate boundaries.',
  },
  {
    id: 'lab-conn-2',
    type: 'connection',
    difficulty: 'medium',
    titleIt: 'La Linea Invisibile',
    titleEn: 'The Invisible Line',
    promptIt: 'Cosa unisce geograficamente questi cinque Paesi apparentemente distanti?',
    promptEn: 'What geographically unites these five distant countries?',
    hintIt: 'Osserva il parallelo 23°26′ Nord.',
    hintEn: 'Look at latitude 23°26′ North.',
    countries: ['MEX', 'EGY', 'SAU', 'IND', 'BGD'],
    choices: [
      { id: 'a', labelIt: 'Sono tutti Paesi senza sbocco sul mare', labelEn: 'All are landlocked' },
      { id: 'b', labelIt: 'Sono tutti attraversati dal Tropico del Cancro', labelEn: 'All are crossed by the Tropic of Cancer' },
      { id: 'c', labelIt: 'Hanno tutti una popolazione superiore ai 200 milioni', labelEn: 'All have populations above 200 million' },
      { id: 'd', labelIt: 'Hanno tutti l’inglese come lingua ufficiale unica', labelEn: 'All have English as sole official language' },
    ],
    answerChoiceId: 'b',
    explanationIt: 'Messico, Egitto, Arabia Saudita, India e Bangladesh sono tutti attraversati dal Tropico del Cancro (~23,4° N).',
    explanationEn: 'Mexico, Egypt, Saudi Arabia, India, and Bangladesh are all crossed by the Tropic of Cancer (~23.4° N).',
  },
  {
    id: 'lab-conn-3',
    type: 'connection',
    difficulty: 'hard',
    titleIt: 'Ponte tra Due Continenti',
    titleEn: 'Transcontinental Quartet',
    promptIt: 'Quale proprietà geografica accomuna questi quattro Stati?',
    promptEn: 'Which geographic property applies to all four of these states?',
    hintIt: 'Considera i confini convenzionali tra Europa e Asia (o Africa).',
    hintEn: 'Think of continental boundaries between Europe, Asia, and Africa.',
    countries: ['TUR', 'RUS', 'KAZ', 'EGY'],
    choices: [
      { id: 'a', labelIt: 'Sono tutti Stati transcontinentali con territorio in due continenti', labelEn: 'All are transcontinental states spanning two continents' },
      { id: 'b', labelIt: 'Si affacciano tutti sul Mar Nero', labelEn: 'All border the Black Sea' },
      { id: 'c', labelIt: 'Utilizzano tutti l’alfabeto cirillico', labelEn: 'All use the Cyrillic script' },
      { id: 'd', labelIt: 'Hanno tutti la capitale sulla costa', labelEn: 'All have coastal capitals' },
    ],
    answerChoiceId: 'a',
    explanationIt: 'Turchia, Russia e Kazakistan si estendono tra Europa e Asia; l’Egitto si estende tra Africa e Asia (penisola del Sinai).',
    explanationEn: 'Turkey, Russia, and Kazakhstan span Europe and Asia; Egypt spans Africa and Asia (Sinai Peninsula).',
  },
  {
    id: 'lab-conn-4',
    type: 'connection',
    difficulty: 'expert',
    titleIt: 'Il Circolo dei Quindici?',
    titleEn: 'Border Record Holders',
    promptIt: 'Cosa collega Cina, Brasile, Germania e Repubblica Democratica del Congo?',
    promptEn: 'What links China, Brazil, Germany, and DR Congo?',
    hintIt: 'Guarda quanti vicini terrestri possiedono nelle rispettive regioni.',
    hintEn: 'Look at the number of land neighbors each holds in its region.',
    countries: ['CHN', 'BRA', 'DEU', 'COD'],
    choices: [
      { id: 'a', labelIt: 'Hanno ciascuno almeno 9 confini terrestri e sono tra gli Stati con più vicini nel proprio continente', labelEn: 'Each has at least 9 land borders, ranking among the top in its continent' },
      { id: 'b', labelIt: 'Appartengono tutti al gruppo BRICS', labelEn: 'All belong to BRICS' },
      { id: 'c', labelIt: 'Sono tutti attraversati dall’Equatore', labelEn: 'All cross the Equator' },
      { id: 'd', labelIt: 'Sono tutti privi di sbocco sull’oceano', labelEn: 'All are landlocked' },
    ],
    answerChoiceId: 'a',
    explanationIt: 'La Cina (14), il Brasile (10), la Germania (9) e la RD Congo (9) figurano tutte tra gli Stati con il maggior numero di confini terrestri nei rispettivi continenti.',
    explanationEn: 'China (14), Brazil (10), Germany (9), and DR Congo (9) each rank among the states with the most land borders in their continents.',
  },
  {
    id: 'lab-conn-5',
    type: 'connection',
    difficulty: 'impossible',
    titleIt: 'Il Filo del Meridiano Zero',
    titleEn: 'Zero Meridian Alignment',
    promptIt: 'Quale linea immaginaria attraversa tutti e cinque questi Paesi?',
    promptEn: 'Which imaginary line passes through all five of these countries?',
    hintIt: 'Passa per Londra e attraversa l’Africa occidentale fino al Golfo di Guinea.',
    hintEn: 'Passes through Greenwich and West Africa down to the Gulf of Guinea.',
    countries: ['GBR', 'FRA', 'ESP', 'DZA', 'GHA'],
    choices: [
      { id: 'a', labelIt: 'Il Meridiano di Greenwich (0° longitudine)', labelEn: 'The Prime Meridian (0° longitude)' },
      { id: 'b', labelIt: 'Il 45° parallelo Nord', labelEn: 'The 45th parallel North' },
      { id: 'c', labelIt: 'La Linea Internazionale del Cambio di Data', labelEn: 'The International Date Line' },
      { id: 'd', labelIt: 'Il Tropico del Capricorno', labelEn: 'The Tropic of Capricorn' },
    ],
    answerChoiceId: 'a',
    explanationIt: 'Regno Unito, Francia, Spagna, Algeria e Ghana (insieme a Mali, Burkina Faso e Togo) sono attraversati dal Meridiano di Greenwich (0°).',
    explanationEn: 'UK, France, Spain, Algeria, and Ghana are all crossed by the Prime Meridian (0° longitude).',
  },

  // =========================================================================
  // TYPE D — MAP LOGIC (interactive blind map!)
  // =========================================================================
  {
    id: 'lab-map-1',
    type: 'map',
    difficulty: 'easy',
    titleIt: 'Tassello Mancante sul Danubio',
    titleEn: 'Missing Danube State',
    promptIt: 'Osserva la mappa senza etichette dell’Europa centrale: quale Stato è evidenziato in giallo sabbia?',
    promptEn: 'Inspect the unlabelled Central Europe map: which state is highlighted in sand gold?',
    hintIt: 'Confina con Polonia, Germania, Austria e Slovacchia.',
    hintEn: 'Borders Poland, Germany, Austria, and Slovakia.',
    focusCodes: ['DEU', 'POL', 'SVK', 'AUT', 'CZE'],
    hiddenTargetCode: 'CZE',
    highlightMode: 'target',
    answerCode: 'CZE',
    explanationIt: 'Lo Stato evidenziato è la Repubblica Ceca (CZE), incastonata tra Germania, Polonia, Slovacchia e Austria.',
    explanationEn: 'The highlighted state is Czechia (CZE), bordered by Germany, Poland, Slovakia, and Austria.',
  },
  {
    id: 'lab-map-2',
    type: 'map',
    difficulty: 'medium',
    titleIt: 'Corridoio del Caucaso',
    titleEn: 'Caucasus Corridor',
    promptIt: 'Identifica lo Stato evidenziato tra Mar Nero, Russia, Turchia e Azerbaigian.',
    promptEn: 'Identify the highlighted state between the Black Sea, Russia, Turkey, and Azerbaijan.',
    hintIt: 'La sua capitale è Tbilisi.',
    hintEn: 'Its capital is Tbilisi.',
    focusCodes: ['TUR', 'RUS', 'AZE', 'ARM', 'GEO'],
    hiddenTargetCode: 'GEO',
    highlightMode: 'target',
    answerCode: 'GEO',
    explanationIt: 'È la Georgia (GEO), affacciata sul Mar Nero e situata sul versante meridionale del Grande Caucaso.',
    explanationEn: 'That is Georgia (GEO), fronting the Black Sea along the southern slopes of the Greater Caucasus.',
  },
  {
    id: 'lab-map-3',
    type: 'map',
    difficulty: 'hard',
    titleIt: 'Il Cuore del Sud-Est Asiatico',
    titleEn: 'Mekong Puzzle',
    promptIt: 'Sulla mappa muta dell’Indocina, individua l’unico Stato senza sbocco sul mare evidenziato.',
    promptEn: 'On this unlabelled Indochina map, identify the highlighted landlocked state.',
    hintIt: 'Confina con Cina, Vietnam, Cambogia, Thailandia e Myanmar.',
    hintEn: 'Borders China, Vietnam, Cambodia, Thailand, and Myanmar.',
    focusCodes: ['THA', 'VNM', 'KHM', 'MMR', 'CHN', 'LAO'],
    hiddenTargetCode: 'LAO',
    highlightMode: 'target',
    answerCode: 'LAO',
    explanationIt: 'È il Laos (LAO), l’unico Stato privo di sbocco sul mare del Sud-Est asiatico.',
    explanationEn: 'Laos (LAO) is the sole landlocked country in Southeast Asia.',
  },
  {
    id: 'lab-map-4',
    type: 'map',
    difficulty: 'expert',
    titleIt: 'Enclave dell’Africa Australe',
    titleEn: 'Southern Africa Anomaly',
    promptIt: 'Quale piccolo Stato montuoso è evidenziato, completamente circondato dal Sudafrica?',
    promptEn: 'Which small mountainous country is highlighted, completely surrounded by South Africa?',
    hintIt: 'Tutti i suoi confini toccano esclusivamente il Sudafrica.',
    hintEn: 'Its entire border touches only South Africa.',
    focusCodes: ['ZAF', 'SWZ', 'BWA', 'NAM', 'LSO'],
    hiddenTargetCode: 'LSO',
    highlightMode: 'target',
    answerCode: 'LSO',
    explanationIt: 'Il Lesotho (LSO) è uno Stato-enclave interamente circondato dal territorio sudafricano.',
    explanationEn: 'Lesotho (LSO) is an enclave state completely surrounded by South Africa.',
  },
  {
    id: 'lab-map-5',
    type: 'map',
    difficulty: 'impossible',
    titleIt: 'Confine del Sahel Occidentale',
    titleEn: 'West African Wedge',
    promptIt: 'Identifica lo Stato evidenziato quasi interamente incuneato lungo un fiume all’interno del Senegal.',
    promptEn: 'Identify the highlighted state wedged along a river inside Senegal.',
    hintIt: 'È lo Stato continentale più piccolo dell’Africa.',
    hintEn: 'Smallest country on mainland Africa.',
    focusCodes: ['SEN', 'GNB', 'GIN', 'MLI', 'GMB'],
    hiddenTargetCode: 'GMB',
    highlightMode: 'target',
    answerCode: 'GMB',
    explanationIt: 'È il Gambia (GMB), che segue il corso inferiore dell’omonimo fiume con un piccolo sbocco sull’Atlantico.',
    explanationEn: 'The Gambia (GMB) follows the lower Gambia River with a narrow Atlantic coastline.',
  },

  // =========================================================================
  // TYPE E — GEOGRAPHIC RANKING (order strictly computed from countries.json)
  // =========================================================================
  {
    id: 'lab-rank-1',
    type: 'ranking',
    difficulty: 'easy',
    titleIt: 'Classifica per Superficie',
    titleEn: 'Rank by Land Area',
    promptIt: 'Ordina questi 5 Paesi dal PIÙ GRANDE al PIÙ PICCOLO per superficie totale (km²).',
    promptEn: 'Order these 5 countries from LARGEST to SMALLEST by total area (km²).',
    hintIt: 'Confronta le estensioni di India, Brasile, Australia, Argentina e Kazakistan.',
    hintEn: 'Compare Brazil, Australia, India, Argentina, and Kazakhstan.',
    countries: ['IND', 'BRA', 'ARG', 'AUS', 'KAZ'],
    metric: 'area_desc',
    explanationIt: 'Ordine esatto per superficie: Brasile (8.515.767 km²) > Australia (7.692.024 km²) > India (3.287.590 km²) > Argentina (2.780.400 km²) > Kazakistan (2.724.900 km²).',
    explanationEn: 'Exact area order: Brazil > Australia > India > Argentina > Kazakhstan.',
  },
  {
    id: 'lab-rank-2',
    type: 'ranking',
    difficulty: 'medium',
    titleIt: 'Giganti Demografici (2024)',
    titleEn: 'Population Giants (2024)',
    promptIt: 'Ordina questi 5 Paesi dal PIÙ POPOLOSO al MENO POPOLOSO secondo i dati World Bank 2024.',
    promptEn: 'Order these 5 countries from MOST to LEAST populous (World Bank 2024).',
    hintIt: 'Nigeria e Pakistan superano ormai i 230 milioni.',
    hintEn: 'Nigeria and Pakistan both exceed 230M residents.',
    countries: ['IDN', 'BRA', 'NGA', 'PAK', 'BGD'],
    metric: 'pop_desc',
    explanationIt: 'Dati 2024: Indonesia (~283M) > Pakistan (~251M) > Nigeria (~233M) > Brasile (~212M) > Bangladesh (~174M).',
    explanationEn: '2024 figures: Indonesia (~283M) > Pakistan (~251M) > Nigeria (~233M) > Brazil (~212M) > Bangladesh (~174M).',
  },
  {
    id: 'lab-rank-3',
    type: 'ranking',
    difficulty: 'hard',
    titleIt: 'Dall’Artico verso Sud',
    titleEn: 'North-to-South Capitals',
    promptIt: 'Ordina questi 5 Paesi dalla capitale PIÙ SETTENTRIONALE alla PIÙ MERIDIONALE.',
    promptEn: 'Order these 5 countries from NORTHERNMOST to SOUTHERNMOST capital.',
    hintIt: 'Ottawa è sorprendentemente più a sud di quanto molti pensino (intorno a 45°N)!',
    hintEn: 'Ottawa sits around 45.4°N — further south than Milan!',
    countries: ['ISL', 'FIN', 'CAN', 'ITA', 'JPN'],
    metric: 'lat_north_desc',
    explanationIt: 'Latitudini delle capitali: Reykjavík (64,1°N) > Helsinki (60,2°N) > Ottawa (45,4°N) > Roma (41,9°N) > Tokyo (35,7°N).',
    explanationEn: 'Capital latitudes: Reykjavík (64.1°N) > Helsinki (60.2°N) > Ottawa (45.4°N) > Rome (41.9°N) > Tokyo (35.7°N).',
  },
  {
    id: 'lab-rank-4',
    type: 'ranking',
    difficulty: 'expert',
    titleIt: 'Distanza da Roma',
    titleEn: 'Distance from Rome',
    promptIt: 'Ordina le capitali di questi 5 Paesi dalla PIÙ VICINA alla PIÙ LONTANA rispetto a Roma (in linea d’aria).',
    promptEn: 'Order these 5 capitals from CLOSEST to FURTHEST from Rome (great-circle distance).',
    hintIt: 'Il Cairo e Reykjavík possono sorprendere se confrontate con Mosca o Teheran.',
    hintEn: 'Compare Cairo, Moscow, Reykjavik, Tehran, and Dakar.',
    countries: ['EGY', 'RUS', 'ISL', 'IRN', 'SEN'],
    metric: 'distance_rome_asc',
    explanationIt: 'Distanza da Roma: Il Cairo (~2.125 km) < Mosca (~2.375 km) < Reykjavík (~3.295 km) < Teheran (~3.410 km) < Dakar (~4.130 km).',
    explanationEn: 'Great-circle distance from Rome: Cairo < Moscow < Reykjavik < Tehran < Dakar.',
  },
  {
    id: 'lab-rank-5',
    type: 'ranking',
    difficulty: 'impossible',
    titleIt: 'Densità Abitativa (2024)',
    titleEn: 'Population Density (2024)',
    promptIt: 'Ordina questi 5 Paesi dalla DENSITÀ PIÙ ALTA alla PIÙ BASSA (ab./km², dati 2024).',
    promptEn: 'Order these 5 countries from HIGHEST to LOWEST population density (2024).',
    hintIt: 'Il Bangladesh supera i 1.100 ab./km²; i Paesi Bassi superano il Giappone!',
    hintEn: 'Bangladesh exceeds 1,100/km², and the Netherlands is denser than Japan!',
    countries: ['BGD', 'KOR', 'NLD', 'JPN', 'DEU'],
    metric: 'density_desc',
    explanationIt: 'Densità 2024: Bangladesh (~1.176) > Corea del Sud (~516) > Paesi Bassi (~434) > Giappone (~328) > Germania (~234) ab./km².',
    explanationEn: '2024 density: Bangladesh (~1,176) > South Korea (~516) > Netherlands (~434) > Japan (~328) > Germany (~234) /km².',
  },

  // =========================================================================
  // TYPE F — BORDER SIEVE (Crocevia di Confini — Triangolazione Terrestre)
  // =========================================================================
  {
    id: 'lab-sieve-1',
    type: 'border_sieve',
    difficulty: 'easy',
    titleIt: 'Snodo Centro-Alpino',
    titleEn: 'Central Alpine Hub',
    promptIt: 'Individua l’unico Stato al mondo che confina via terra con tutti e tre i Paesi indicati.',
    promptEn: 'Identify the only sovereign country sharing a land border with all three listed states.',
    hintIt: 'La sua capitale è sul Danubio.',
    hintEn: 'Its capital sits on the Danube River.',
    mustBorder: ['ITA', 'CHE', 'HUN'],
    answerCode: 'AUT',
    explanationIt: 'L’Austria (AUT) è l’unico Stato che confina contemporaneamente con Italia, Svizzera e Ungheria (oltre a DEU, CZE, SVK, SVN e LIE).',
    explanationEn: 'Austria (AUT) is the only country bordering Italy, Switzerland, and Hungary simultaneously.',
  },
  {
    id: 'lab-sieve-2',
    type: 'border_sieve',
    difficulty: 'medium',
    titleIt: 'Ponte tra Europa Centrale e Baltico',
    titleEn: 'Central-to-Baltic Bridge',
    promptIt: 'Trova l’unico Stato che confina con Germania, Repubblica Ceca e Lituania.',
    promptEn: 'Find the unique country bordering Germany, Czechia, and Lithuania.',
    hintIt: 'Si affaccia sul Mar Baltico tra la foce dell’Oder e il Corridoio di Suwałki.',
    hintEn: 'It faces the Baltic Sea and links Central Europe with the Baltics via the Suwałki Gap.',
    mustBorder: ['DEU', 'CZE', 'LTU'],
    answerCode: 'POL',
    explanationIt: 'La Polonia (POL) tocca Germania a ovest, Repubblica Ceca a sud-ovest e Lituania a nord-est.',
    explanationEn: 'Poland (POL) borders Germany to the west, Czechia to the southwest, and Lithuania to the northeast.',
  },
  {
    id: 'lab-sieve-3',
    type: 'border_sieve',
    difficulty: 'hard',
    titleIt: 'Crocevia dei Balcani',
    titleEn: 'Balkan Tri-Junction',
    promptIt: 'Qual è l’unico Paese che condivide confini terrestri con Ungheria, Bulgaria e Montenegro?',
    promptEn: 'Which country is the only one bordering Hungary, Bulgaria, and Montenegro?',
    hintIt: 'È privo di sbocco sul mare e attraversato da Danubio, Sava e Morava.',
    hintEn: 'It is landlocked and crossed by the Danube and Sava rivers.',
    mustBorder: ['HUN', 'BGR', 'MNE'],
    answerCode: 'SRB',
    explanationIt: 'La Serbia (SRB) è l’unico Stato che confina con Ungheria a nord, Bulgaria a est e Montenegro a sud-ovest.',
    explanationEn: 'Serbia (SRB) uniquely borders Hungary to the north, Bulgaria to the east, and Montenegro to the southwest.',
  },
  {
    id: 'lab-sieve-4',
    type: 'border_sieve',
    difficulty: 'expert',
    titleIt: 'Nodo dell’Africa Centro-Australe',
    titleEn: 'Central-Southern Africa Hub',
    promptIt: 'Identifica l’unico Stato che confina con Repubblica Democratica del Congo, Tanzania e Botswana.',
    promptEn: 'Identify the sole state bordering DR Congo, Tanzania, and Botswana.',
    hintIt: 'È uno Stato senza sbocco sul mare famoso per le Cascate Vittoria sul fiume Zambesi.',
    hintEn: 'A landlocked state sharing Victoria Falls along the Zambezi River.',
    mustBorder: ['COD', 'TZA', 'BWA'],
    answerCode: 'ZMB',
    explanationIt: 'Lo Zambia (ZMB) tocca il Botswana lungo il breve tratto presso Kazungula, la Tanzania a nord-est e la RD Congo a nord.',
    explanationEn: 'Zambia (ZMB) meets Botswana at the Kazungula quadripoint zone while bordering both Tanzania and DR Congo.',
  },
  {
    id: 'lab-sieve-5',
    type: 'border_sieve',
    difficulty: 'impossible',
    titleIt: 'Corridoio del Mekong',
    titleEn: 'Mekong Corridor Crossroads',
    promptIt: 'Trova l’unico Stato al mondo confinante con Cina, Cambogia e Myanmar.',
    promptEn: 'Find the only state in the world bordering China, Cambodia, and Myanmar.',
    hintIt: 'È l’unico Paese senza sbocco sul mare del Sud-Est asiatico.',
    hintEn: 'The only landlocked country in Southeast Asia.',
    mustBorder: ['CHN', 'KHM', 'MMR'],
    answerCode: 'LAO',
    explanationIt: 'Il Laos (LAO) è l’unico Stato a toccare sia Cina e Myanmar a nord sia Cambogia a sud.',
    explanationEn: 'Laos (LAO) uniquely connects China and Myanmar in the north with Cambodia in the south.',
  },

  // =========================================================================
  // TYPE G — COORD HUNT (Radar Astronomico — Navigazione su Graticolo Muto)
  // =========================================================================
  {
    id: 'lab-coord-1',
    type: 'coord_hunt',
    difficulty: 'easy',
    titleIt: 'Segnale dal Pacifico Nord-Occidentale',
    titleEn: 'NW Pacific Signal',
    promptIt: 'Localizza lo Stato la cui capitale trasmette esattamente da queste coordinate astronomiche.',
    promptEn: 'Locate the state whose capital transmits from these exact astronomical coordinates.',
    hintIt: 'Grande metropoli insulare dell’Asia orientale bagnata da una baia sul Pacifico.',
    hintEn: 'Major East Asian island metropolis overlooking a Pacific bay.',
    answerCode: 'JPN',
    telemetryIt: 'Stazione su arcipelago vulcanico orientale; mezzogiorno solare molto anticipato su Greenwich.',
    telemetryEn: 'Eastern volcanic archipelago station; solar noon well ahead of Greenwich.',
    explanationIt: 'Le coordinate 35.7°N, 139.7°E corrispondono a Tokyo, capitale del Giappone (JPN).',
    explanationEn: 'Coordinates 35.7°N, 139.7°E pinpoint Tokyo, capital of Japan (JPN).',
  },
  {
    id: 'lab-coord-2',
    type: 'coord_hunt',
    difficulty: 'medium',
    titleIt: 'Altopiano Equatoriale Bi-Oceanico',
    titleEn: 'Two-Ocean Equatorial Highland',
    promptIt: 'Decifra latitudine e longitudine della capitale e trova lo Stato corrispondente.',
    promptEn: 'Decode the capital’s latitude and longitude and identify the matching state.',
    hintIt: 'È l’unico Paese sudamericano con coste sia sul Pacifico sia sul Mar dei Caraibi.',
    hintEn: 'The only South American country with coastlines on both the Pacific Ocean and Caribbean Sea.',
    answerCode: 'COL',
    telemetryIt: 'Stazione andina a ~2.600 m di quota appena a nord dell’Equatore.',
    telemetryEn: 'High-Andean station at ~2,600 m just north of the Equator.',
    explanationIt: 'Bogotá si trova a 4.6°N, 74.1°W ed è la capitale della Colombia (COL).',
    explanationEn: 'Bogotá lies at 4.6°N, 74.1°W and is the capital of Colombia (COL).',
  },
  {
    id: 'lab-coord-3',
    type: 'coord_hunt',
    difficulty: 'hard',
    titleIt: 'Avamposto Sub-Artico sulla Dorsale',
    titleEn: 'Sub-Arctic Ridge Outpost',
    promptIt: 'Individua lo Stato sovrano associato al rilevamento del radar artico.',
    promptEn: 'Identify the sovereign state tracked by the sub-Arctic radar ping.',
    hintIt: 'La capitale sovrana più a nord del mondo, alimentata da energia geotermica.',
    hintEn: 'The world’s northernmost sovereign capital, powered by geothermal heat.',
    answerCode: 'ISL',
    telemetryIt: 'Isola atlantica lungo la dorsale medio-atlantica, poco a sud del Circolo Polare Artico.',
    telemetryEn: 'Atlantic island atop the Mid-Atlantic Ridge, just south of the Arctic Circle.',
    explanationIt: '64.2°N, 22.0°W indica Reykjavík, capitale dell’Islanda (ISL).',
    explanationEn: '64.2°N, 22.0°W marks Reykjavík, capital of Iceland (ISL).',
  },
  {
    id: 'lab-coord-4',
    type: 'coord_hunt',
    difficulty: 'expert',
    titleIt: 'Segnale Australe nell’Indiano',
    titleEn: 'Southern Indian Ocean Ping',
    promptIt: 'Rilevamento nell’Emisfero Sud: quale Stato corrisponde a queste coordinate?',
    promptEn: 'Southern Hemisphere fix: which country matches these coordinates?',
    hintIt: 'Grande isola africana separata dal continente dal Canale del Mozambico.',
    hintEn: 'Large African island separated from the mainland by the Mozambique Channel.',
    answerCode: 'MDG',
    telemetryIt: 'Altopiano centrale di una grande isola tropicale attraversata dal Tropico del Capricorno.',
    telemetryEn: 'Central plateau of a large island crossed by the Tropic of Capricorn.',
    explanationIt: '18.9°S, 47.5°E corrisponde ad Antananarivo, capitale del Madagascar (MDG).',
    explanationEn: '18.9°S, 47.5°E corresponds to Antananarivo, capital of Madagascar (MDG).',
  },
  {
    id: 'lab-coord-5',
    type: 'coord_hunt',
    difficulty: 'impossible',
    titleIt: 'Cuore Continentale della Steppa',
    titleEn: 'Continental Steppe Deep Signal',
    promptIt: 'Coordinate nell’interno eurasiatico: individua lo Stato dalla posizione della capitale.',
    promptEn: 'Deep Eurasian interior coordinates: locate the state from its capital fix.',
    hintIt: 'È tra gli Stati meno densamente popolati del pianeta, incastonato tra Russia e Cina.',
    hintEn: 'One of the least densely populated countries on Earth, wedged between Russia and China.',
    answerCode: 'MNG',
    telemetryIt: 'Bacino continentale interno ad alta quota (~1.350 m), lontanissimo da ogni oceano.',
    telemetryEn: 'Landlocked interior basin at ~1,350 m elevation, far from any ocean.',
    explanationIt: '47.9°N, 106.9°E corrisponde a Ulan Bator, capitale della Mongolia (MNG).',
    explanationEn: '47.9°N, 106.9°E pinpoints Ulaanbaatar, capital of Mongolia (MNG).',
  },

  // =========================================================================
  // TYPE H — STAT MATCH (Dossier Incrociati — Matrice 4×4 Dati 2024)
  // =========================================================================
  {
    id: 'lab-match-1',
    type: 'stat_match',
    difficulty: 'easy',
    titleIt: 'Quartetto Nordico',
    titleEn: 'Nordic Dossier Matrix',
    promptIt: 'Abbina ciascuno dei 4 dossier statistici anonimi al rispettivo Paese nordico.',
    promptEn: 'Pair each of the 4 anonymized statistical dossiers with its matching Nordic country.',
    hintIt: 'Solo la Finlandia usa l’Euro e solo la Danimarca ha meno di 50.000 km².',
    hintEn: 'Only Finland uses the Euro and only Denmark is under 50,000 km².',
    pairs: [
      {
        code: 'NOR',
        clueIt: '323.802 km² · ~5,57M ab. · 3 confini terrestri · Corona propria (NOK)',
        clueEn: '323,802 km² · ~5.57M pop · 3 land borders · Own krone (NOK)',
      },
      {
        code: 'SWE',
        clueIt: '450.295 km² (il più esteso) · ~10,57M ab. · 2 confini terrestri · Corona (SEK)',
        clueEn: '450,295 km² (largest) · ~10.57M pop · 2 land borders · Krona (SEK)',
      },
      {
        code: 'FIN',
        clueIt: '338.424 km² · 3 confini terrestri · Unico del quartetto con Euro (EUR)',
        clueEn: '338,424 km² · 3 land borders · Only one in group using Euro (EUR)',
      },
      {
        code: 'DNK',
        clueIt: '43.094 km² (il più compatto) · Densità 138,7 ab./km² · 1 solo confine terrestre',
        clueEn: '43,094 km² (smallest) · Density 138.7/km² · Only 1 land border',
      },
    ],
    explanationIt: 'Svezia domina per superficie e popolazione (~10,6M), la Finlandia adotta l’Euro, la Norvegia ha 3 confini e la NOK, mentre la Danimarca è la più compatta (43 mila km², 1 confine).',
    explanationEn: 'Sweden leads in area and population, Finland uses EUR, Norway has 3 borders and NOK, and Denmark has 43K km² with 1 land border.',
  },
  {
    id: 'lab-match-2',
    type: 'stat_match',
    difficulty: 'medium',
    titleIt: 'Dossier Andini & Cono Sud',
    titleEn: 'Andean & Southern Cone Dossiers',
    promptIt: 'Collega ogni scheda geografico-economica al giusto Paese sudamericano.',
    promptEn: 'Match each geographic-economic profile to the right South American country.',
    hintIt: 'Uno Stato usa il Dollaro USA (USD) ed è attraversato dall’Equatore; solo il Cile ha 3 confini.',
    hintEn: 'One state uses USD and crosses the Equator; only Chile has 3 borders.',
    pairs: [
      {
        code: 'ARG',
        clueIt: '2.780.400 km² · ~45,7M ab. · 5 confini · Tropico del Capricorno (ARS)',
        clueEn: '2,780,400 km² · ~45.7M pop · 5 borders · Tropic of Capricorn (ARS)',
      },
      {
        code: 'PER',
        clueIt: '1.285.216 km² · ~34,2M ab. · 5 confini · Né Equatore né Capricorno (PEN)',
        clueEn: '1,285,216 km² · ~34.2M pop · 5 borders · Neither Equator nor Capricorn (PEN)',
      },
      {
        code: 'CHL',
        clueIt: '756.102 km² · ~19,8M ab. · 3 confini · Tropico del Capricorno (CLP)',
        clueEn: '756,102 km² · ~19.8M pop · 3 borders · Tropic of Capricorn (CLP)',
      },
      {
        code: 'ECU',
        clueIt: '276.841 km² · Densità 65,5 ab./km² · Attraversato dall’Equatore · Usa USD',
        clueEn: '276,841 km² · Density 65.5/km² · Crossed by Equator · Uses USD',
      },
    ],
    explanationIt: 'Argentina (2,78M km²) e Perù (1,29M km²) hanno entrambi 5 confini ma latitudini diverse; il Cile ha 3 confini e l’Ecuador adotta il dollaro USA sull’Equatore.',
    explanationEn: 'Argentina (2.78M km²) and Peru (1.29M km²) both border 5 neighbors; Chile has 3 borders and Ecuador sits on the Equator using USD.',
  },
  {
    id: 'lab-match-3',
    type: 'stat_match',
    difficulty: 'hard',
    titleIt: 'Cuore Interno d’Europa',
    titleEn: 'Landlocked Central Europe',
    promptIt: 'Quattro Paesi europei senza sbocco sul mare: associa ogni dossier allo Stato esatto.',
    promptEn: 'Four landlocked European states: match each dossier to the exact country.',
    hintIt: 'Solo la Svizzera ha capitale più piccola di un’altra città; l’Austria detiene 8 confini.',
    hintEn: 'Only Switzerland’s capital isn’t its largest city; Austria borders 8 countries.',
    pairs: [
      {
        code: 'AUT',
        clueIt: '83.871 km² · 8 confini terrestri (record del gruppo) · Euro (EUR)',
        clueEn: '83,871 km² · 8 land borders (group max) · Euro (EUR)',
      },
      {
        code: 'CHE',
        clueIt: '41.284 km² · Densità 218,1 ab./km² · Capitale non più popolosa (CHF)',
        clueEn: '41,284 km² · Density 218.1/km² · Capital not largest city (CHF)',
      },
      {
        code: 'HUN',
        clueIt: '93.028 km² · ~9,56M ab. · 7 confini terrestri · Valuta propria (HUF)',
        clueEn: '93,028 km² · ~9.56M pop · 7 land borders · Own currency (HUF)',
      },
      {
        code: 'SVK',
        clueIt: '49.037 km² · ~5,42M ab. · 5 confini terrestri · Euro (EUR)',
        clueEn: '49,037 km² · ~5.42M pop · 5 land borders · Euro (EUR)',
      },
    ],
    explanationIt: 'L’Austria confina con 8 Stati, l’Ungheria con 7 e usa il fiorino, la Slovacchia con 5 usando l’Euro, e la Svizzera unisce alta densità (218 ab./km²) a Berna non-metropoli.',
    explanationEn: 'Austria has 8 borders, Hungary has 7 with HUF, Slovakia has 5 with EUR, and Switzerland combines 218/km² density with Bern as capital.',
  },
  {
    id: 'lab-match-4',
    type: 'stat_match',
    difficulty: 'expert',
    titleIt: 'Rotte dell’Asia Marittima',
    titleEn: 'Maritime Asia Profiles',
    promptIt: 'Distingui questi 4 Paesi asiatici incrociando superficie, confini terrestri ed Equatore.',
    promptEn: 'Distinguish these 4 Asian countries by combining area, land borders, and Equator.',
    hintIt: 'Solo uno è attraversato dall’Equatore; Filippine e Sri Lanka hanno 0 confini terrestri.',
    hintEn: 'Only one crosses the Equator; Philippines and Sri Lanka share 0 land borders.',
    pairs: [
      {
        code: 'IDN',
        clueIt: '1.904.569 km² · ~283,5M ab. · Attraversata dall’Equatore · 3 confini terrestri',
        clueEn: '1,904,569 km² · ~283.5M pop · Crossed by Equator · 3 land borders',
      },
      {
        code: 'PHL',
        clueIt: '342.353 km² · ~115,8M ab. · Densità 338,4 ab./km² · 0 confini terrestri',
        clueEn: '342,353 km² · ~115.8M pop · Density 338.4/km² · 0 land borders',
      },
      {
        code: 'MYS',
        clueIt: '330.803 km² · ~35,6M ab. · 3 confini terrestri · A nord dell’Equatore (MYR)',
        clueEn: '330,803 km² · ~35.6M pop · 3 land borders · North of Equator (MYR)',
      },
      {
        code: 'LKA',
        clueIt: '65.610 km² · ~21,9M ab. · 0 confini · Capitale non città più grande (LKR)',
        clueEn: '65,610 km² · ~21.9M pop · 0 land borders · Capital not largest city (LKR)',
      },
    ],
    explanationIt: 'L’Indonesia attraversa l’Equatore con 283M abitanti; la Malesia ha 3 confini ma resta a nord dell’Equatore; Filippine (115M) e Sri Lanka (65 mila km², capitale Sri Jayawardenepura Kotte) sono insulari senza confini.',
    explanationEn: 'Indonesia spans the Equator with 283M residents; Malaysia shares 3 land borders north of the Equator; Philippines and Sri Lanka are island states with 0 land borders.',
  },
  {
    id: 'lab-match-5',
    type: 'stat_match',
    difficulty: 'impossible',
    titleIt: 'Mosaico dell’Africa Australe',
    titleEn: 'Southern Africa Intelligence Matrix',
    promptIt: 'Analizza densità, sbocchi sul mare e confini (dati 2024) per abbinare i 4 Paesi.',
    promptEn: 'Analyze density, coastline access, and 2024 metrics to pair the 4 Southern African states.',
    hintIt: 'Solo la Namibia ha accesso diretto all’oceano; lo Zambia ha 8 confini.',
    hintEn: 'Only Namibia touches an ocean; Zambia borders 8 neighbors.',
    pairs: [
      {
        code: 'NAM',
        clueIt: '825.615 km² · Densità 3,7 ab./km² · Unico con costa oceanica · Capricorno',
        clueEn: '825,615 km² · Density 3.7/km² · Only one with ocean coast · Capricorn',
      },
      {
        code: 'BWA',
        clueIt: '582.000 km² · Densità 4,3 ab./km² · Senza sbocco sul mare · Tropico del Capricorno',
        clueEn: '582,000 km² · Density 4.3/km² · Landlocked · Tropic of Capricorn',
      },
      {
        code: 'ZMB',
        clueIt: '752.612 km² · 8 confini terrestri · ~21,3M ab. · Senza sbocco sul mare (ZMW)',
        clueEn: '752,612 km² · 8 land borders · ~21.3M pop · Landlocked (ZMW)',
      },
      {
        code: 'ZWE',
        clueIt: '390.757 km² · Densità 42,6 ab./km² · 4 confini · Senza Tropico del Capricorno',
        clueEn: '390,757 km² · Density 42.6/km² · 4 land borders · North of Capricorn',
      },
    ],
    explanationIt: 'Namibia (costiera, 3,7 ab./km²) e Botswana (interna, 4,3 ab./km²) sono entrambe attraversate dal Capricorno; lo Zambia raggiunge 8 confini terrestri e lo Zimbabwe ha la densità più alta (42,6 ab./km²).',
    explanationEn: 'Namibia (coastal, 3.7/km²) and Botswana (landlocked, 4.3/km²) both cross the Tropic of Capricorn; Zambia borders 8 neighbors and Zimbabwe has the highest density (42.6/km²).',
  },
];

export const LAB_PUZZLE_BY: Record<string, LabPuzzle> = Object.fromEntries(LAB_PUZZLES.map((p) => [p.id, p]));
