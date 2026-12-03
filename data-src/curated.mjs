// Curated, hand-checked reference tables used by build-data.mjs
// Sources: UN / EU / NATO / OPEC / ASEAN / AU / Arab League / Commonwealth / OECD official membership lists (status: 2025).

export const IT_NAME_OVERRIDES = {
  COD: 'Repubblica Democratica del Congo', COG: 'Repubblica del Congo', CZE: 'Repubblica Ceca', FSM: 'Micronesia',
  MCO: 'Monaco', OMN: 'Oman', MYS: 'Malesia', ZAF: 'Sudafrica', LCA: 'Santa Lucia', MMR: 'Myanmar', KNA: 'Saint Kitts e Nevis',
  SSD: 'Sudan del Sud', TLS: 'Timor Est', SWZ: 'Eswatini', ARE: 'Emirati Arabi Uniti', USA: "Stati Uniti", VAT: 'Città del Vaticano', MKD: 'Macedonia del Nord',
  BRN: 'Brunei', GBR: 'Regno Unito', CPV: 'Capo Verde', BHR: 'Bahrein', CIV: "Costa d'Avorio", PSE: 'Palestina', UNK: 'Kosovo',
  SMR: 'San Marino', STP: 'São Tomé e Príncipe', TUR: 'Turchia', LAO: 'Laos', KOR: 'Corea del Sud', PRK: 'Corea del Nord',
};

export const EXTRA_ALIASES = {
  USA: ['usa', 'stati uniti', 'america', 'united states', 'us', 'stati uniti damerica'],
  GBR: ['uk', 'gran bretagna', 'great britain', 'united kingdom', 'regno unito'],
  ARE: ['uae', 'emirati', 'emirati arabi'],
  CZE: ['cechia', 'czechia', 'czech republic', 'repubblica ceca'],
  MMR: ['birmania', 'burma', 'myanmar'],
  CIV: ['costa davorio', 'ivory coast', 'cote d ivoire', 'cote divoire'],
  TUR: ['turkiye', 'turchia', 'turkey'],
  SWZ: ['swaziland', 'eswatini'],
  MKD: ['macedonia', 'north macedonia', 'macedonia del nord'],
  CPV: ['capo verde', 'cabo verde', 'cape verde'],
  TLS: ['east timor', 'timor est', 'timor leste'],
  COD: ['rdc', 'drc', 'congo kinshasa', 'dr congo', 'zaire', 'repubblica democratica del congo', 'congo rd'],
  COG: ['congo brazzaville', 'repubblica del congo', 'republic of the congo', 'congo rep'],
  PRK: ['corea del nord', 'north korea', 'rpdc'],
  KOR: ['corea del sud', 'south korea', 'korea'],
  RUS: ['russia', 'federazione russa', 'russian federation'],
  VAT: ['vaticano', 'citta del vaticano', 'santa sede', 'vatican', 'vatican city'],
  PSE: ['palestina', 'palestine', 'stato di palestina'],
  UNK: ['kosovo'],
  TWN: ['taiwan', 'formosa', 'repubblica di cina'],
  BRN: ['brunei', 'brunei darussalam'],
  FSM: ['micronesia', 'stati federati di micronesia'],
  STP: ['sao tome e principe', 'sao tome', 'sao tome and principe'],
  NLD: ['olanda', 'paesi bassi', 'netherlands', 'holland'],
  IRN: ['persia', 'iran'],
  LAO: ['laos'],
  VNM: ['vietnam', 'viet nam'],
  BHS: ['bahamas', 'the bahamas'],
  GMB: ['gambia', 'the gambia'],
  ZAF: ['sudafrica', 'sud africa', 'south africa'],
  CHE: ['svizzera', 'switzerland', 'confederazione svizzera'],
  GNB: ['guinea bissau'],
  MCO: ['monaco', 'principato di monaco'],
  SMR: ['san marino'],
  KNA: ['saint kitts e nevis', 'st kitts e nevis', 'saint kitts and nevis'],
  VCT: ['saint vincent e grenadine', 'st vincent', 'saint vincent and the grenadines'],
  LCA: ['santa lucia', 'saint lucia', 'st lucia'],
  ATG: ['antigua e barbuda', 'antigua and barbuda'],
  TTO: ['trinidad e tobago', 'trinidad and tobago', 'trinidad'],
  PNG: ['papua nuova guinea', 'papua new guinea', 'png'],
  GNQ: ['guinea equatoriale', 'equatorial guinea'],
  CAF: ['repubblica centrafricana', 'central african republic', 'centrafrica', 'rca'],
  DOM: ['repubblica dominicana', 'dominican republic', 'santo domingo'],
  BIH: ['bosnia', 'bosnia erzegovina', 'bosnia ed erzegovina', 'bosnia and herzegovina'],
  HRV: ['croazia', 'croatia', 'hrvatska'],
  SVK: ['slovacchia', 'slovakia'],
  SVN: ['slovenia'],
  BLR: ['bielorussia', 'belarus', 'bielorussia', 'white russia'],
  MDA: ['moldavia', 'moldova'],
  NZL: ['nuova zelanda', 'new zealand', 'aotearoa'],
  LKA: ['sri lanka', 'ceylon'],
  PHL: ['filippine', 'philippines'],
  EGY: ['egitto', 'egypt'],
};

export const LANG_IT = {
  Afrikaans: 'afrikaans', Albanian: 'albanese', Amharic: 'amarico', Arabic: 'arabo', Aramaic: 'aramaico', Armenian: 'armeno',
  'Austro-Bavarian German': 'tedesco austro-bavarese', Aymara: 'aymara', Azerbaijani: 'azero', Belarusian: 'bielorusso',
  'Belizean Creole': 'creolo del Belize', Bengali: 'bengalese', Berber: 'berbero', Bislama: 'bislama', Bosnian: 'bosniaco',
  Bulgarian: 'bulgaro', Burmese: 'birmano', Catalan: 'catalano', Chewa: 'chewa', Chibarwe: 'chibarwe', Chinese: 'cinese',
  Comorian: 'comoriano', Croatian: 'croato', Czech: 'ceco', Danish: 'danese', Dari: 'dari', Dutch: 'olandese', Dzongkha: 'dzongkha',
  English: 'inglese', Estonian: 'estone', 'Fiji Hindi': 'hindi delle Figi', Fijian: 'figiano', Filipino: 'filippino', Finnish: 'finlandese',
  French: 'francese', Georgian: 'georgiano', German: 'tedesco', Gilbertese: 'gilbertese', Greek: 'greco', 'Guaraní': 'guaraní',
  'Haitian Creole': 'creolo haitiano', Hebrew: 'ebraico', Herero: 'herero', Hindi: 'hindi', 'Hiri Motu': 'hiri motu', Hungarian: 'ungherese',
  Icelandic: 'islandese', Indonesian: 'indonesiano', Irish: 'irlandese', Italian: 'italiano', 'Jamaican Patois': 'patois giamaicano',
  Japanese: 'giapponese', Kalanga: 'kalanga', Kazakh: 'kazako', Khmer: 'khmer', Khoekhoe: 'khoekhoe', Khoisan: 'khoisan', Kikongo: 'kikongo',
  Kinyarwanda: 'kinyarwanda', Kirundi: 'kirundi', Korean: 'coreano', Kwangali: 'kwangali', Kyrgyz: 'kirghiso', Lao: 'lao', Latin: 'latino',
  Latvian: 'lettone', Lingala: 'lingala', Lithuanian: 'lituano', Lozi: 'lozi', Luxembourgish: 'lussemburghese', Macedonian: 'macedone',
  Malagasy: 'malgascio', Malay: 'malese', Maldivian: 'divehi', Maltese: 'maltese', Marshallese: 'marshallese', 'Mauritian Creole': 'creolo mauriziano',
  Moldavian: 'moldavo', Mongolian: 'mongolo', Montenegrin: 'montenegrino', 'Māori': 'māori', Nauru: 'nauruano', Ndau: 'ndau', Ndonga: 'ndonga',
  Nepali: 'nepalese', 'New Zealand Sign Language': 'lingua dei segni neozelandese', 'Northern Ndebele': 'ndebele settentrionale',
  'Northern Sotho': 'sotho settentrionale', 'Norwegian Bokmål': 'norvegese (bokmål)', 'Norwegian Nynorsk': 'norvegese (nynorsk)', Palauan: 'palauano',
  Pashto: 'pashtu', 'Persian (Farsi)': 'persiano (farsi)', Polish: 'polacco', Portuguese: 'portoghese', Quechua: 'quechua', Romanian: 'rumeno',
  Romansh: 'romancio', Russian: 'russo', Sami: 'sami', Samoan: 'samoano', Sango: 'sango', Serbian: 'serbo', 'Seychellois Creole': 'creolo seychellese',
  Shona: 'shona', Sinhala: 'singalese', Slovak: 'slovacco', Slovene: 'sloveno', Somali: 'somalo', Sorani: 'curdo sorani', Sotho: 'sotho',
  'Southern Ndebele': 'ndebele meridionale', 'Southern Sotho': 'sotho meridionale', Spanish: 'spagnolo', Swahili: 'swahili', Swazi: 'swazi',
  Swedish: 'svedese', 'Swiss German': 'tedesco svizzero', Tajik: 'tagico', Tamil: 'tamil', Tetum: 'tetum', Thai: 'thailandese', Tigrinya: 'tigrino',
  'Tok Pisin': 'tok pisin', Tonga: 'tonga', Tongan: 'tongano', Tshiluba: 'tshiluba', Tsonga: 'tsonga', Tswana: 'tswana', Turkish: 'turco',
  Turkmen: 'turkmeno', Tuvaluan: 'tuvaluano', Ukrainian: 'ucraino', 'Upper Guinea Creole': 'creolo capoverdiano', Urdu: 'urdu', Uzbek: 'uzbeko',
  Venda: 'venda', Vietnamese: 'vietnamita', Xhosa: 'xhosa', 'Zimbabwean Sign Language': 'lingua dei segni dello Zimbabwe', Zulu: 'zulu',
};

export const CUR_IT = {
  AED: 'dirham degli Emirati', AFN: 'afghani', ALL: 'lek albanese', AMD: 'dram armeno', AOA: 'kwanza angolano', ARS: 'peso argentino',
  AUD: 'dollaro australiano', AZN: 'manat azero', BAM: 'marco convertibile bosniaco', BBD: 'dollaro di Barbados', BDT: 'taka del Bangladesh',
  BHD: 'dinaro del Bahrein', BIF: 'franco del Burundi', BND: 'dollaro del Brunei', BOB: 'boliviano', BRL: 'real brasiliano', BSD: 'dollaro delle Bahamas',
  BTN: 'ngultrum bhutanese', BWP: 'pula del Botswana', BYN: 'rublo bielorusso', BZD: 'dollaro del Belize', CAD: 'dollaro canadese',
  CDF: 'franco congolese', CHF: 'franco svizzero', CLP: 'peso cileno', CNY: 'renminbi (yuan)', COP: 'peso colombiano', CRC: 'colón costaricano',
  CUP: 'peso cubano', CVE: 'escudo capoverdiano', CZK: 'corona ceca', DJF: 'franco di Gibuti', DKK: 'corona danese', DOP: 'peso dominicano',
  DZD: 'dinaro algerino', EGP: 'sterlina egiziana', ERN: 'nakfa eritreo', ETB: 'birr etiope', EUR: 'euro', FJD: 'dollaro delle Figi',
  GBP: 'sterlina britannica', GEL: 'lari georgiano', GHS: 'cedi ghanese', GMD: 'dalasi gambiano', GNF: 'franco guineano', GTQ: 'quetzal guatemalteco',
  GYD: 'dollaro della Guyana', HNL: 'lempira honduregna', HTG: 'gourde haitiana', HUF: 'fiorino ungherese', IDR: 'rupia indonesiana',
  ILS: 'nuovo shekel israeliano', INR: 'rupia indiana', IQD: 'dinaro iracheno', IRR: 'rial iraniano', ISK: 'corona islandese', JMD: 'dollaro giamaicano',
  JOD: 'dinaro giordano', JPY: 'yen giapponese', KES: 'scellino keniano', KGS: 'som kirghiso', KHR: 'riel cambogiano', KID: 'dollaro di Kiribati',
  KMF: 'franco comoriano', KPW: 'won nordcoreano', KRW: 'won sudcoreano', KWD: 'dinaro kuwaitiano', KZT: 'tenge kazako', LAK: 'kip laotiano',
  LBP: 'lira libanese', LKR: 'rupia singalese', LRD: 'dollaro liberiano', LSL: 'loti del Lesotho', LYD: 'dinaro libico', MAD: 'dirham marocchino',
  MDL: 'leu moldavo', MGA: 'ariary malgascio', MKD: 'denaro macedone', MMK: 'kyat birmano', MNT: 'tugrik mongolo', MRU: 'ouguiya mauritana',
  MUR: 'rupia mauriziana', MVR: 'rufiyaa delle Maldive', MWK: 'kwacha malawiano', MXN: 'peso messicano', MYR: 'ringgit malese', MZN: 'metical mozambicano',
  NAD: 'dollaro namibiano', NGN: 'naira nigeriana', NIO: 'córdoba nicaraguense', NOK: 'corona norvegese', NPR: 'rupia nepalese', NZD: 'dollaro neozelandese',
  OMR: 'rial omanita', PAB: 'balboa panamense', PEN: 'sol peruviano', PGK: 'kina papuana', PHP: 'peso filippino', PKR: 'rupia pakistana',
  PLN: 'złoty polacco', PYG: 'guaraní paraguaiano', QAR: 'riyal del Qatar', RON: 'leu rumeno', RSD: 'dinaro serbo', RUB: 'rublo russo',
  RWF: 'franco ruandese', SAR: 'riyal saudita', SBD: 'dollaro delle Salomone', SCR: 'rupia delle Seychelles', SDG: 'sterlina sudanese',
  SEK: 'corona svedese', SGD: 'dollaro di Singapore', SLE: 'leone della Sierra Leone', SOS: 'scellino somalo', SRD: 'dollaro surinamese',
  SSP: 'sterlina sudsudanese', STN: 'dobra di São Tomé', SYP: 'lira siriana', SZL: 'lilangeni swazi', THB: 'baht thailandese', TJS: 'somoni tagiko',
  TMT: 'manat turkmeno', TND: 'dinaro tunisino', TOP: "paʻanga tongano", TRY: 'lira turca', TTD: 'dollaro di Trinidad e Tobago', TVD: 'dollaro di Tuvalu',
  TWD: 'nuovo dollaro taiwanese', TZS: 'scellino tanzaniano', UAH: 'grivnia ucraina', UGX: 'scellino ugandese', USD: 'dollaro statunitense',
  UYU: 'peso uruguaiano', UZS: 'sum uzbeko', VES: 'bolívar venezuelano', VND: 'đồng vietnamita', VUV: 'vatu di Vanuatu', WST: 'tālā samoano',
  XAF: 'franco CFA (Africa centrale)', XCD: 'dollaro dei Caraibi orientali', XOF: "franco CFA (Africa occidentale)", YER: 'rial yemenita',
  ZAR: 'rand sudafricano', ZMW: 'kwacha zambiano', ZWG: 'oro dello Zimbabwe (ZiG)',
};

// Italian exonyms for capitals (display). Others keep the local/English name.
export const CAPITAL_IT = {
  Rome: 'Roma', Paris: 'Parigi', London: 'Londra', Moscow: 'Mosca', Cairo: 'Il Cairo', Athens: 'Atene', Prague: 'Praga', Warsaw: 'Varsavia',
  Brussels: 'Bruxelles', Lisbon: 'Lisbona', Vienna: 'Vienna', Bucharest: 'Bucarest', Belgrade: 'Belgrado', Copenhagen: 'Copenaghen', Kyiv: 'Kiev',
  Berlin: 'Berlino', Bern: 'Berna', Madrid: 'Madrid', Beijing: 'Pechino', Tokyo: 'Tokyo', Seoul: 'Seul', 'Mexico City': 'Città del Messico',
  Havana: "L'Avana", Tunis: 'Tunisi', Algiers: 'Algeri', Tripoli: 'Tripoli', Rabat: 'Rabat', Damascus: 'Damasco', Beirut: 'Beirut', Jerusalem: 'Gerusalemme',
  Baghdad: 'Baghdad', Tehran: 'Teheran', Ankara: 'Ankara', Kabul: 'Kabul', Tbilisi: 'Tbilisi', Yerevan: 'Erevan', Baku: 'Baku', Tashkent: 'Tashkent',
  Nicosia: 'Nicosia', Valletta: 'La Valletta', Warsaw_: 'Varsavia', Luxembourg: 'Lussemburgo', 'Vatican City': 'Città del Vaticano', Monaco: 'Monaco',
  Reykjavik: 'Reykjavik', Edinburgh: 'Edimburgo', Dublin: 'Dublino', Oslo: 'Oslo', Stockholm: 'Stoccolma', Helsinki: 'Helsinki', Tallinn: 'Tallinn',
  Riga: 'Riga', Vilnius: 'Vilnius', Minsk: 'Minsk', Chisinau: 'Chisinau', Sofia: 'Sofia', Skopje: 'Skopje', Tirana: 'Tirana', Podgorica: 'Podgorica',
  Zagreb: 'Zagabria', Ljubljana: 'Lubiana', Sarajevo: 'Sarajevo', Bratislava: 'Bratislava', Budapest: 'Budapest', Amsterdam: 'Amsterdam',
  'Washington, D.C.': 'Washington', Ottawa: 'Ottawa', Brasília: 'Brasilia', 'Buenos Aires': 'Buenos Aires', Lima: 'Lima', Bogotá: 'Bogotá',
  Santiago: 'Santiago', Caracas: 'Caracas', Quito: 'Quito', 'La Paz': 'La Paz', Asunción: 'Asunción', Montevideo: 'Montevideo',
  Nairobi: 'Nairobi', 'Addis Ababa': 'Addis Abeba', Khartoum: 'Khartum', Pretoria: 'Pretoria', Wellington: 'Wellington', Canberra: 'Canberra',
  'New Delhi': 'Nuova Delhi', Kathmandu: 'Kathmandu', Thimphu: 'Thimphu', Dhaka: 'Dacca', Colombo: 'Colombo', Islamabad: 'Islamabad',
  Bangkok: 'Bangkok', Hanoi: 'Hanoi', 'Phnom Penh': 'Phnom Penh', Vientiane: 'Vientiane', Jakarta: 'Giacarta', Manila: 'Manila',
  'Kuala Lumpur': 'Kuala Lumpur', Singapore: 'Singapore', Riyadh: 'Riad', 'Abu Dhabi': 'Abu Dhabi', Muscat: 'Mascate', Doha: 'Doha', Amman: 'Amman',
  Kuwait: 'Kuwait City', 'Kuwait City': 'Kuwait City', Sanaa: 'Sana\'a', Mogadishu: 'Mogadiscio', Kinshasa: 'Kinshasa', Dakar: 'Dakar',
  Lisbon_: 'Lisbona', 'Cape Town': 'Città del Capo', Bucharest_: 'Bucarest', Nouakchott: 'Nouakchott', Djibouti: 'Gibuti', Asmara: 'Asmara',
  Yamoussoukro: 'Yamoussoukro', Antananarivo: 'Antananarivo', Windhoek: 'Windhoek', Gaborone: 'Gaborone', Lusaka: 'Lusaka', Harare: 'Harare',
  Maputo: 'Maputo', 'Port Louis': 'Port Louis', Kampala: 'Kampala', Kigali: 'Kigali', Bujumbura: 'Bujumbura', 'Dar es Salaam': 'Dar es Salaam',
  Dodoma: 'Dodoma', Lilongwe: 'Lilongwe', Luanda: 'Luanda', Brazzaville: 'Brazzaville', Libreville: 'Libreville', Yaoundé: 'Yaoundé',
  Abuja: 'Abuja', Accra: 'Accra', Lomé: 'Lomé', 'Porto-Novo': 'Porto-Novo', Ouagadougou: 'Ouagadougou', Bamako: 'Bamako', Niamey: 'Niamey',
  "N'Djamena": 'N\'Djamena', Bangui: 'Bangui', Juba: 'Giuba', Conakry: 'Conakry', Freetown: 'Freetown', Monrovia: 'Monrovia', Banjul: 'Banjul',
  Bissau: 'Bissau', Praia: 'Praia', Malabo: 'Malabo', 'Sao Tome': 'São Tomé', 'São Tomé': 'São Tomé', Moroni: 'Moroni', Victoria: 'Victoria',
  Maseru: 'Maseru', Mbabane: 'Mbabane', Lobamba: 'Lobamba', Ulaanbaatar: 'Ulan Bator', Astana: 'Astana', Bishkek: 'Bishkek', Dushanbe: 'Dušanbe',
  Ashgabat: 'Ashgabat', 'Naypyidaw': 'Naypyidaw', 'Nay Pyi Taw': 'Naypyidaw', Pyongyang: 'Pyongyang', Taipei: 'Taipei', Male: 'Malé', Malé: 'Malé',
  'Port Moresby': 'Port Moresby', Suva: 'Suva', 'Port Vila': 'Port Vila', Honiara: 'Honiara', Apia: 'Apia', "Nuku'alofa": "Nuku'alofa",
  'San José': 'San José', Panama: 'Panama', 'Panama City': 'Panama', Managua: 'Managua', Tegucigalpa: 'Tegucigalpa', 'San Salvador': 'San Salvador',
  'Guatemala City': 'Città del Guatemala', Belmopan: 'Belmopan', Kingston: 'Kingston', 'Port-au-Prince': 'Port-au-Prince', 'Santo Domingo': 'Santo Domingo',
  Nassau: 'Nassau', Bridgetown: 'Bridgetown', 'Port of Spain': 'Port of Spain', Georgetown: 'Georgetown', Paramaribo: 'Paramaribo',
  'Saint John\'s': "Saint John's", 'Roseau': 'Roseau', 'Saint George\'s': "Saint George's", Castries: 'Castries', Kingstown: 'Kingstown', Basseterre: 'Basseterre',
  Andorra: 'Andorra la Vella', 'Andorra la Vella': 'Andorra la Vella', Vaduz: 'Vaduz', 'City of San Marino': 'San Marino', Bern_: 'Berna',
  Dublin_: 'Dublino', Majuro: 'Majuro', Palikir: 'Palikir', Funafuti: 'Funafuti', 'South Tarawa': 'Tarawa Sud', Yaren: 'Yaren', Ngerulmud: 'Ngerulmud',
  Thimphu_: 'Thimphu', Bandar: 'Bandar Seri Begawan', 'Bandar Seri Begawan': 'Bandar Seri Begawan', Dili: 'Dili', Pristina: 'Pristina',
  Sucre: 'Sucre', Naypyidaw_: 'Naypyidaw', 'Sri Jayawardenepura Kotte': 'Sri Jayawardenepura Kotte', Abu_: 'Abu Dhabi', Manama: 'Manama',
  Colombo_: 'Colombo', 'Ramallah': 'Ramallah', Tórshavn: 'Tórshavn', Valletta_: 'La Valletta', Baghdad_: 'Baghdad',
};

export const ORGS = {
  EU: 'AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE',
  SCHENGEN: 'AUT BEL BGR HRV CZE DNK EST FIN FRA DEU GRC HUN ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE ISL LIE NOR CHE',
  NATO: 'ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN ESP SWE TUR GBR USA',
  G20: 'ARG AUS BRA CAN CHN FRA DEU IND IDN ITA JPN KOR MEX RUS SAU ZAF TUR GBR USA',
  G7: 'CAN FRA DEU ITA JPN GBR USA',
  OPEC: 'DZA COG GNQ GAB IRN IRQ KWT LBY NGA SAU ARE VEN',
  ASEAN: 'BRN KHM IDN LAO MYS MMR PHL SGP THA VNM TLS',
  ARAB_LEAGUE: 'DZA BHR COM DJI EGY IRQ JOR KWT LBN LBY MRT MAR OMN PSE QAT SAU SOM SDN SYR TUN ARE YEM',
  COMMONWEALTH: 'ATG AUS BHS BGD BRB BLZ BWA BRN CMR CAN CYP DMA SWZ FJI GAB GMB GHA GRD GUY IND JAM KEN KIR LSO MWI MYS MDV MLT MUS MOZ NAM NRU NZL NGA PAK PNG RWA KNA LCA VCT WSM SYC SLE SGP SLB ZAF LKA TZA TGO TON TTO TUV UGA GBR VUT ZMB',
  BRICS: 'BRA RUS IND CHN ZAF EGY ETH IRN ARE IDN',
  OECD: 'AUS AUT BEL CAN CHL COL CRI CZE DNK EST FIN FRA DEU GRC HUN ISL IRL ISR ITA JPN KOR LVA LTU LUX MEX NLD NZL NOR POL PRT SVK SVN ESP SWE CHE TUR GBR USA',
  MERCOSUR: 'ARG BRA PRY URY BOL',
  UNSC_P5: 'CHN FRA RUS GBR USA',
};

export const ORG_LABEL = {
  EU: 'Unione Europea', SCHENGEN: 'Area Schengen', NATO: 'NATO', G20: 'G20', G7: 'G7', OPEC: 'OPEC', ASEAN: 'ASEAN', ARAB_LEAGUE: 'Lega Araba',
  COMMONWEALTH: 'Commonwealth', BRICS: 'BRICS', OECD: 'OCSE (OECD)', MERCOSUR: 'Mercosur', UNSC_P5: "Consiglio di Sicurezza ONU (membro permanente)",
  AU: 'Unione Africana',
};

// Water bodies. yes = certainly has a coast on it; amb = ambiguous (excluded from puzzle logic)
const S = (s) => s.split(' ');
export const SEAS = {
  mediterraneo: { label: 'Mar Mediterraneo', yes: S('ESP FRA MCO ITA MLT SVN HRV BIH MNE ALB GRC CYP TUR SYR LBN ISR PSE EGY LBY TUN DZA MAR'), amb: [] },
  baltico: { label: 'Mar Baltico', yes: S('DEU POL LTU LVA EST FIN SWE DNK RUS'), amb: [] },
  nero: { label: 'Mar Nero', yes: S('BGR ROU UKR RUS GEO TUR'), amb: [] },
  caspio: { label: 'Mar Caspio', yes: S('RUS KAZ TKM IRN AZE'), amb: [] },
  rosso: { label: 'Mar Rosso', yes: S('EGY SDN ERI SAU YEM ISR JOR'), amb: S('DJI') },
  golfo_persico: { label: 'Golfo Persico', yes: S('IRN IRQ KWT SAU BHR QAT ARE'), amb: S('OMN') },
  nord: { label: 'Mare del Nord', yes: S('GBR NOR DNK DEU NLD BEL FRA'), amb: [] },
  adriatico: { label: 'Mar Adriatico', yes: S('ITA SVN HRV BIH MNE ALB'), amb: [] },
  caraibi: { label: 'Mar dei Caraibi', yes: S('MEX BLZ GTM HND NIC CRI PAN COL VEN CUB JAM HTI DOM ATG BRB DMA GRD KNA LCA VCT TTO'), amb: S('GUY') },
};
export const OCEANS = {
  pacifico: { label: 'Oceano Pacifico', yes: S('CAN USA MEX GTM SLV HND NIC CRI PAN COL ECU PER CHL RUS CHN JPN KOR PRK PHL AUS NZL PNG FJI SLB VUT WSM TON KIR TUV NRU PLW FSM MHL'), amb: S('IDN VNM MYS TWN THA KHM BRN SGP') },
  atlantico: { label: 'Oceano Atlantico', yes: S('CAN USA BRA ARG URY GUY SUR FRA ESP PRT IRL GBR ISL MAR SEN GMB GNB GIN SLE LBR CIV GHA TGO BEN NGA CMR GNQ GAB COG COD AGO NAM ZAF MRT BHS CPV STP BRB ATG'), amb: S('NOR DNK DEU NLD BEL MEX CUB DOM HTI JAM VEN COL') },
  indiano: { label: 'Oceano Indiano', yes: S('ZAF MOZ TZA KEN SOM MDG COM MUS SYC MDV LKA IND PAK BGD MMR AUS IDN OMN YEM TLS'), amb: S('IRN THA MYS SGP DJI ERI SAU ARE') },
  artico: { label: 'Oceano Artico', yes: S('RUS NOR CAN USA'), amb: S('ISL DNK FIN SWE') },
};

// Colonial history: who ruled the territory; independence year (for ex-colonies). Curated.
// Island nations & other attributes are derived in code.
export const VOLCANIC_RING_OF_FIRE = S('JPN IDN PHL NZL PNG CHL PER ECU SLB VUT TON');
export const SHARE_ISLAND = S('IRL GBR HTI DOM TLS IDN PNG MYS BRN');
export const TRANSCONTINENTAL = { RUS: ['Europe', 'Asia'], TUR: ['Asia', 'Europe'], KAZ: ['Asia', 'Europe'], AZE: ['Asia', 'Europe'], GEO: ['Asia', 'Europe'], ARM: ['Asia', 'Europe'], EGY: ['Africa', 'Asia'], CYP: ['Europe', 'Asia'], IDN: ['Asia', 'Oceania'] };
export const PRIMARY_CONTINENT = { MDV: 'Asia', MUS: 'Africa', SYC: 'Africa', RUS: 'Europe', TUR: 'Asia', KAZ: 'Asia', AZE: 'Asia', GEO: 'Asia', ARM: 'Asia', EGY: 'Africa', CYP: 'Europe', IDN: 'Asia', PNG: 'Oceania' };
// Border convention overrides
export const BORDER_ADD = [['FRA', 'BRA'], ['FRA', 'SUR']]; // French Guiana is an integral department of France
export const BORDER_REMOVE = [['LKA', 'IND']]; // Adam's Bridge is a sea passage, not a land border
// Vetted answers for "capital is the most populous city". Anything not listed = computed only when unambiguous, otherwise null.
export const CAP_LARGEST_FALSE = S('ARE AUS BLZ BRA CAN CHE CHN CIV CMR GMB IND KAZ LKA MAR MMR NGA NZL PAK PLW TUR USA VNM TZA BEN BDI');
export const CAP_LARGEST_TRUE_EXTRA = S('MYS NLD POL');
export const CAP_LARGEST_NULL = S('BOL ECU ISR SWZ SYR PHL MUS SDN GNQ ZAF TWN PSE NRU SSD VAT UNK FSM MHL KIR');
export const CROSS_EQUATOR_EXTRA = S('STP'); // Ilhéu das Rolas (São Tomé) lies on the Equator; too small for the 50m geometry
export const CROSS_AMBIGUOUS = { cancer: S('MAR') }; // line crosses Western Sahara territory
export const LANDLOCK_AMBIGUOUS = S('AZE KAZ TKM'); // access only to the Caspian Sea (sea or lake?)
export const NON_PLAYABLE_BORDER_CODES = ['ESH', 'GIB', 'SXM', 'MAF', 'HKG', 'MAC', 'GUF'];
export const POP_FALLBACK_NOTE = 'Natural Earth POP_EST';
