import type { Difficulty } from '@/lib/progression';

export interface CampaignLevel {
  id: string;
  order: number;
  titleIt: string;
  titleEn: string;
  mode: 'borderlink' | 'detective' | 'lab';
  difficulty: Difficulty;
  isBoss?: boolean;
  targetSpec: {
    start?: string;
    end?: string;
    countryCode?: string;
    labId?: string;
  };
}

export interface CampaignChapter {
  id: string;
  order: number;
  nameIt: string;
  nameEn: string;
  subtitleIt: string;
  subtitleEn: string;
  descIt: string;
  descEn: string;
  mapFocusCodes: string[];
  objectiveIt: string;
  objectiveEn: string;
  badgeSprite: string;
  levels: CampaignLevel[];
}

export const CAMPAIGN_CHAPTERS: CampaignChapter[] = [
  {
    id: 'europe',
    order: 1,
    nameIt: 'Europa',
    nameEn: 'Europe',
    subtitleIt: 'Vecchio Continente · Dalle Alpi al Baltico',
    subtitleEn: 'Old Continent · Alps to the Baltic',
    descIt: 'Attraversa confini storici, microstati alpini e capitali sul Danubio.',
    descEn: 'Cross historic borders, Alpine microstates, and Danube capitals.',
    mapFocusCodes: ['PRT', 'ESP', 'FRA', 'ITA', 'DEU', 'POL', 'CHE', 'AUT', 'GRC', 'NOR', 'SWE', 'FIN', 'ROU'],
    objectiveIt: 'Completa il percorso finale dalla Penisola Iberica al Mar Nero senza errori.',
    objectiveEn: 'Complete the boss route from Iberia to the Black Sea.',
    badgeSprite: 'compass',
    levels: [
      { id: 'eu-1', order: 1, titleIt: 'Rotta Mediterranea', titleEn: 'Mediterranean Route', mode: 'borderlink', difficulty: 'easy', targetSpec: { start: 'ESP', end: 'ITA' } },
      { id: 'eu-2', order: 2, titleIt: 'Dossier Elvetico', titleEn: 'Alpine Dossier', mode: 'lab', difficulty: 'easy', targetSpec: { labId: 'lab-logic-1' } },
      { id: 'eu-3', order: 3, titleIt: 'Tracce sui Carpazi', titleEn: 'Carpathian Clues', mode: 'detective', difficulty: 'medium', targetSpec: { countryCode: 'ROU' } },
      { id: 'eu-4', order: 4, titleIt: 'Tassello sul Danubio', titleEn: 'Danube Puzzle', mode: 'lab', difficulty: 'easy', targetSpec: { labId: 'lab-map-1' } },
      { id: 'eu-boss', order: 5, titleIt: 'BOSS: Lisbona → Istanbul', titleEn: 'BOSS: Lisbon → Istanbul', mode: 'borderlink', difficulty: 'hard', isBoss: true, targetSpec: { start: 'PRT', end: 'TUR' } },
    ],
  },
  {
    id: 'asia',
    order: 2,
    nameIt: 'Asia',
    nameEn: 'Asia',
    subtitleIt: 'Via della Seta & Oceano Pacifico',
    subtitleEn: 'Silk Road & Pacific Rim',
    descIt: 'Dal Caucaso all’Himalaya fino agli arcipelaghi vulcanici del Pacifico.',
    descEn: 'From the Caucasus and Himalayas to Pacific volcanic archipelagos.',
    mapFocusCodes: ['TUR', 'IRN', 'IND', 'CHN', 'KAZ', 'UZB', 'THA', 'VNM', 'JPN', 'IDN', 'MYS', 'GEO'],
    objectiveIt: 'Supera l’enigma sul doppio isolamento centroasiatico e raggiungi il Sud-Est asiatico.',
    objectiveEn: 'Master Central Asian landlocks and cross into Southeast Asia.',
    badgeSprite: 'volcano',
    levels: [
      { id: 'as-1', order: 1, titleIt: 'Dall’Indo al Mekong', titleEn: 'Indus to Mekong', mode: 'borderlink', difficulty: 'easy', targetSpec: { start: 'IND', end: 'THA' } },
      { id: 'as-2', order: 2, titleIt: 'Corridoio del Caucaso', titleEn: 'Caucasus Corridor', mode: 'lab', difficulty: 'medium', targetSpec: { labId: 'lab-map-2' } },
      { id: 'as-3', order: 3, titleIt: 'Regno dell’Himalaya', titleEn: 'Himalayan Kingdom', mode: 'detective', difficulty: 'hard', targetSpec: { countryCode: 'BTN' } },
      { id: 'as-4', order: 4, titleIt: 'Doppio Isolamento', titleEn: 'Double Landlock', mode: 'lab', difficulty: 'hard', targetSpec: { labId: 'lab-logic-3' } },
      { id: 'as-boss', order: 5, titleIt: 'BOSS: Pakistan → Vietnam', titleEn: 'BOSS: Pakistan → Vietnam', mode: 'borderlink', difficulty: 'medium', isBoss: true, targetSpec: { start: 'PAK', end: 'VNM' } },
    ],
  },
  {
    id: 'africa',
    order: 3,
    nameIt: 'Africa',
    nameEn: 'Africa',
    subtitleIt: 'Dal Maghreb al Capo di Buona Speranza',
    subtitleEn: 'Maghreb to the Cape',
    descIt: 'Naviga tra Sahara, Corno d’Africa, Grandi Laghi e Stati-enclave australi.',
    descEn: 'Navigate the Sahara, Horn of Africa, Great Lakes, and southern enclaves.',
    mapFocusCodes: ['MAR', 'DZA', 'EGY', 'ETH', 'KEN', 'NGA', 'COD', 'ZAF', 'LSO', 'NAM', 'BFA', 'SEN'],
    objectiveIt: 'Attraversa l’intero continente africano dal Senegal fino al Nilo.',
    objectiveEn: 'Traverse Africa from Senegal to the Nile.',
    badgeSprite: 'sun',
    levels: [
      { id: 'af-1', order: 1, titleIt: 'Sponde del Maghreb', titleEn: 'Maghreb Crossing', mode: 'borderlink', difficulty: 'medium', targetSpec: { start: 'MAR', end: 'EGY' } },
      { id: 'af-2', order: 2, titleIt: 'Corno d’Africa', titleEn: 'Horn of Africa', mode: 'lab', difficulty: 'hard', targetSpec: { labId: 'lab-odd-3' } },
      { id: 'af-3', order: 3, titleIt: 'Spia del Sahel', titleEn: 'Sahel Detective', mode: 'lab', difficulty: 'expert', targetSpec: { labId: 'lab-logic-4' } },
      { id: 'af-4', order: 4, titleIt: 'Enigma Australe', titleEn: 'Southern Enclave', mode: 'detective', difficulty: 'hard', targetSpec: { countryCode: 'BWA' } },
      { id: 'af-boss', order: 5, titleIt: 'BOSS: Senegal → Egitto', titleEn: 'BOSS: Senegal → Egypt', mode: 'borderlink', difficulty: 'hard', isBoss: true, targetSpec: { start: 'SEN', end: 'EGY' } },
    ],
  },
  {
    id: 'north-america',
    order: 4,
    nameIt: 'Nord America',
    nameEn: 'North America',
    subtitleIt: 'Artico, Grandi Pianure & Istmo',
    subtitleEn: 'Arctic, Plains & Central Isthmus',
    descIt: 'Dal Canada ai Caraibi passando per il ponte naturale centroamericano.',
    descEn: 'From Canada to the Caribbean across the Central American land bridge.',
    mapFocusCodes: ['CAN', 'USA', 'MEX', 'GTM', 'HND', 'NIC', 'CRI', 'PAN', 'CUB', 'BLZ'],
    objectiveIt: 'Completa la traversata totale dal Canada fino a Panama.',
    objectiveEn: 'Complete the full overland trek from Canada to Panama.',
    badgeSprite: 'backpack',
    levels: [
      { id: 'na-1', order: 1, titleIt: 'Terre Maya', titleEn: 'Maya Corridor', mode: 'borderlink', difficulty: 'easy', targetSpec: { start: 'MEX', end: 'GTM' } },
      { id: 'na-2', order: 2, titleIt: 'Perla dei Caraibi', titleEn: 'Caribbean Pearl', mode: 'detective', difficulty: 'medium', targetSpec: { countryCode: 'CUB' } },
      { id: 'na-3', order: 3, titleIt: 'Due Oceani', titleEn: 'Two Oceans', mode: 'lab', difficulty: 'hard', targetSpec: { labId: 'lab-logic-7' } },
      { id: 'na-boss', order: 4, titleIt: 'BOSS: Canada → Panama', titleEn: 'BOSS: Canada → Panama', mode: 'borderlink', difficulty: 'hard', isBoss: true, targetSpec: { start: 'CAN', end: 'PAN' } },
    ],
  },
  {
    id: 'south-america',
    order: 5,
    nameIt: 'Sud America',
    nameEn: 'South America',
    subtitleIt: 'Ande, Amazzonia & Cono Sud',
    subtitleEn: 'Andes, Amazon & Southern Cone',
    descIt: 'Scopri i confini amazzonici, le altitudini andine e gli Stati del Plata.',
    descEn: 'Explore Amazonian borders, Andean heights, and Río de la Plata.',
    mapFocusCodes: ['COL', 'VEN', 'GUY', 'SUR', 'BRA', 'ECU', 'PER', 'BOL', 'PRY', 'URY', 'ARG', 'CHL'],
    objectiveIt: 'Collega la costa del Pacifico cilena alle Guiane atlantiche.',
    objectiveEn: 'Link the Chilean Pacific to the Atlantic Guianas.',
    badgeSprite: 'leaf',
    levels: [
      { id: 'sa-1', order: 1, titleIt: 'Ponte del Cono Sud', titleEn: 'Southern Cone Link', mode: 'borderlink', difficulty: 'easy', targetSpec: { start: 'BRA', end: 'ARG' } },
      { id: 'sa-2', order: 2, titleIt: 'Gigante Andino', titleEn: 'Andean Giant', mode: 'lab', difficulty: 'medium', targetSpec: { labId: 'lab-logic-2' } },
      { id: 'sa-3', order: 3, titleIt: 'Enigma delle Guiane', titleEn: 'Guiana Dossier', mode: 'detective', difficulty: 'expert', targetSpec: { countryCode: 'SUR' } },
      { id: 'sa-boss', order: 4, titleIt: 'BOSS: Cile → Guyana', titleEn: 'BOSS: Chile → Guyana', mode: 'borderlink', difficulty: 'hard', isBoss: true, targetSpec: { start: 'CHL', end: 'GUY' } },
    ],
  },
  {
    id: 'oceania',
    order: 6,
    nameIt: 'Oceania',
    nameEn: 'Oceania',
    subtitleIt: 'Arcipelaghi, Atolli & Anello di Fuoco',
    subtitleEn: 'Archipelagos, Atolls & Ring of Fire',
    descIt: 'Tra il deserto australiano, i vulcani neozelandesi e le isole del Pacifico.',
    descEn: 'Australian outback, New Zealand volcanoes, and remote Pacific islands.',
    mapFocusCodes: ['AUS', 'NZL', 'PNG', 'FJI', 'WSM', 'TON', 'VUT', 'SLB', 'PLW'],
    objectiveIt: 'Decifra il continente insulare e gli arcipelaghi polinesiani.',
    objectiveEn: 'Master the island continent and Polynesian archipelagos.',
    badgeSprite: 'mountain',
    levels: [
      { id: 'oc-1', order: 1, titleIt: 'Doppio Tropico', titleEn: 'Tropic Giant', mode: 'lab', difficulty: 'medium', targetSpec: { labId: 'lab-logic-6' } },
      { id: 'oc-2', order: 2, titleIt: 'Anello di Fuoco', titleEn: 'Ring of Fire', mode: 'lab', difficulty: 'easy', targetSpec: { labId: 'lab-conn-1' } },
      { id: 'oc-3', order: 3, titleIt: 'Terre dei Maori', titleEn: 'Aotearoa Clues', mode: 'detective', difficulty: 'easy', targetSpec: { countryCode: 'NZL' } },
      { id: 'oc-boss', order: 4, titleIt: 'BOSS: Atollo del Pacifico', titleEn: 'BOSS: Pacific Atoll', mode: 'detective', difficulty: 'impossible', isBoss: true, targetSpec: { countryCode: 'PLW' } },
    ],
  },
  {
    id: 'polar-regions',
    order: 7,
    nameIt: 'Regioni Polari',
    nameEn: 'Polar Regions',
    subtitleIt: 'Circolo Polare Artico & Latitudini Estreme',
    subtitleEn: 'Arctic Circle & Extreme Latitudes',
    descIt: 'Fiordi subartici, capitali boreali e confini lungo la tundra euroasiatica.',
    descEn: 'Subarctic fjords, northernmost capitals, and Eurasian tundra borders.',
    mapFocusCodes: ['ISL', 'NOR', 'SWE', 'FIN', 'RUS', 'CAN', 'DNK'],
    objectiveIt: 'Ordina le latitudini artiche e completa il passaggio nord-orientale.',
    objectiveEn: 'Rank Arctic latitudes and complete the northern overland route.',
    badgeSprite: 'snow',
    levels: [
      { id: 'po-1', order: 1, titleIt: 'Dall’Artico verso Sud', titleEn: 'North-to-South', mode: 'lab', difficulty: 'hard', targetSpec: { labId: 'lab-rank-3' } },
      { id: 'po-2', order: 2, titleIt: 'Ghiacci e Geyser', titleEn: 'Ice & Geysers', mode: 'detective', difficulty: 'medium', targetSpec: { countryCode: 'ISL' } },
      { id: 'po-3', order: 3, titleIt: 'Confini Boreali', titleEn: 'Boreal Borders', mode: 'lab', difficulty: 'medium', targetSpec: { labId: 'lab-odd-6' } },
      { id: 'po-boss', order: 4, titleIt: 'BOSS: Norvegia → Russia', titleEn: 'BOSS: Norway → Russia', mode: 'borderlink', difficulty: 'easy', isBoss: true, targetSpec: { start: 'NOR', end: 'RUS' } },
    ],
  },
  {
    id: 'whole-world',
    order: 8,
    nameIt: 'Il Mondo Intero',
    nameEn: 'The Whole World',
    subtitleIt: 'Gran Finale · Sfida Transcontinentale',
    subtitleEn: 'Grand Finale · Transcontinental Mastery',
    descIt: 'La prova suprema tra tutti i continenti: dal Portogallo all’Oceano Indiano e all’Africa Australe.',
    descEn: 'The ultimate cross-continental trials spanning Europe, Asia, and Africa.',
    mapFocusCodes: ['PRT', 'ESP', 'TUR', 'IRN', 'PAK', 'IND', 'EGY', 'ZAF', 'LSO', 'NOR', 'CHN', 'BRA'],
    objectiveIt: 'Conquista il titolo di Leggenda dell’Atlante completando la maratona finale.',
    objectiveEn: 'Claim Atlas Legend mastery by finishing the final grand route.',
    badgeSprite: 'atlas',
    levels: [
      { id: 'ww-1', order: 1, titleIt: 'Meridiano Zero', titleEn: 'Prime Meridian', mode: 'lab', difficulty: 'impossible', targetSpec: { labId: 'lab-conn-5' } },
      { id: 'ww-2', order: 2, titleIt: 'Distanza da Roma', titleEn: 'Distance from Rome', mode: 'lab', difficulty: 'expert', targetSpec: { labId: 'lab-rank-4' } },
      { id: 'ww-3', order: 3, titleIt: 'Portogallo → India', titleEn: 'Portugal → India', mode: 'borderlink', difficulty: 'expert', targetSpec: { start: 'PRT', end: 'IND' } },
      { id: 'ww-boss', order: 4, titleIt: 'BOSS FINALE: Norvegia → Lesotho', titleEn: 'FINAL BOSS: Norway → Lesotho', mode: 'borderlink', difficulty: 'impossible', isBoss: true, targetSpec: { start: 'NOR', end: 'LSO' } },
    ],
  },
];

export const CHAPTER_BY: Record<string, CampaignChapter> = Object.fromEntries(
  CAMPAIGN_CHAPTERS.map((c) => [c.id, c]),
);
