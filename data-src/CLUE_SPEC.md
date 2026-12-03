# ATLAS — Country Detective clue curation spec

You are a senior geography editor (world geography, history, culture, economy). You write **verified, unambiguous clue data** for the geography game ATLAS.
All text is in **Italian**. Accuracy is the top priority: write ONLY facts you are certain of. If unsure, leave the item out. No invented superlatives, no
contested claims (e.g. "il più alto/grande" unless undisputed). Years must be correct. No data that changes quickly (no prime ministers, no current prices).

## Output
Write ONE JSON file: `/Users/luca/.gemini/antigravity/scratch/atlas/src/data/curated/clues/<GROUP>.json`
Shape: an object mapping the ISO alpha-3 code to an entry. Create the folder if missing. Valid JSON only (no comments, no trailing commas).

```json
{
  "FRA": {
    "fame": 1,
    "landscape": "mediterranean",
    "waters": ["Mar Mediterraneo", "Oceano Atlantico", "Canale della Manica", "Golfo di Biscaglia"],
    "mountains": ["Alpi", "Pirenei", "Massiccio Centrale", "Giura", "Vosgi"],
    "rivers": ["Loira", "Senna", "Rodano", "Garonna"],
    "lakes": ["Lago di Ginevra (in parte)"],
    "islands": ["Corsica"],
    "cities": ["Marsiglia", "Lione", "Tolosa"],
    "scripts": ["alfabeto latino"],
    "colonial": { "ruler": null, "independence": null, "colonizer": true },
    "history": [
      { "y": 1789, "text": "Una rivoluzione abolisce la monarchia assoluta e proclama i diritti dell'uomo e del cittadino." },
      { "y": 1804, "text": "Un generale si incorona imperatore nella cattedrale della capitale." }
    ],
    "culture": ["Ha dato il nome a una celebre salsa bianca e al croissant (nella versione moderna)."],
    "resources": ["uranio (storicamente), bauxite (storica), sale marino"],
    "sectors": ["aeronautica e spazio", "turismo (primo Paese al mondo per arrivi)", "agroalimentare e vini"],
    "special": ["Possiede un confine terrestre con il Brasile e il Suriname attraverso un dipartimento d'oltremare."],
    "confusedWith": ["BEL", "CHE"]
  }
}
```

### Field rules
- `fame`: difficulty tier of the country for a quiz: **1** = globally iconic (everyone can name its flag/shape), **2** = well known, **3** = known by geography fans,
  **4** = obscure, **5** = very hard to distinguish from lookalike/neighbouring countries or tiny/rare states. Be honest and spread the tiers sensibly
  (expect roughly: 15% tier 1, 25% tier 2, 25% tier 3, 20% tier 4, 15% tier 5).
- `landscape`: exactly one of: alpine, desert, rainforest, savanna, steppe, tundra, fjord, archipelago, volcanic, plains, coastal, mediterranean, taiga, plateau, glacier, wetland — the *dominant* typical scenery.
- `waters`: seas/oceans/gulfs/straits on its coast (Italian). Empty array for landlocked countries (Azerbaijan, Kazakhstan, Turkmenistan: list "Mar Caspio" in waters).
- `mountains`, `rivers`, `lakes`, `islands`: proper names only (Italian names), 0-6 each. Only features that are clearly in/through the country (say "(in parte)" or "(confine)" when shared if useful).
- `cities`: 3-4 largest/best-known cities **excluding the capital** (Italian names).
- `scripts`: writing systems used for the official language(s) (e.g. "alfabeto latino", "alfabeto cirillico", "alfabeto arabo", "devanagari", "hangul", "caratteri cinesi", "alfabeto georgiano", "alfabeto armeno", "alfabeto greco", "alfabeto ge'ez", "alfabeto thai", "khmer", "birmano", "sinhala", "tamil" ...). Multiple allowed.
- `colonial`: `ruler` = main former colonial/ruling power the country became independent from (Italian, e.g. "Regno Unito", "Francia", "Portogallo", "Spagna", "Belgio", "Impero ottomano", "Unione Sovietica", "Jugoslavia", "Italia", "Paesi Bassi", "Stati Uniti", "Australia", "Nuova Zelanda", "Germania"), or `null` if never colonised / always independent;
  `independence` = year (the one most commonly cited, as a number) or `null`; `colonizer` = true if the country itself had an overseas colonial empire.
- `history`: 2-3 dated events, each `{ "y": year, "text": "..." }`. The events must be characteristic *and verifiable*. Texts must NOT contain the country name, its demonym/adjective, or its capital name.
  Make them informative (a connoisseur should be able to deduce the country) but not trivial; avoid vague statements.
- `culture`: 3-4 distinctive facts (dishes, sports, festivals, music, UNESCO sites by description, inventions, national symbols). No country name/demonym/capital.
- `resources`: 1-3 natural resources or key exports (strings). `sectors`: 2-3 dominant economic sectors (strings).
- `special`: 1-3 facts about borders/territory/government/geography that are peculiar (enclaves, exclaves, unusual borders, unusual altitude, unique constitution, unusual flag shape, double-landlocked, etc.). Must be correct. Do not mention the country's name.
- `confusedWith`: ISO3 codes of 1-4 countries that people commonly confuse with it (neighbours, similar names/flags/shapes). Use `[]` only if truly none.

### Hard constraints
- Texts in `mountains/rivers/lakes/islands/culture/resources/sectors/special/history.text` must not mention the country's own name, capital, official name or demonym (a validator checks this and **flags any word that starts with a forbidden string**; so e.g. for Niger avoid the word "Nigeria" – rephrase, for Sudan avoid "Sudan del Sud" – write "il vicino meridionale").
- Keep each text under ~150 characters, one sentence.
- Provide data for **every** country in your group; do not skip any.
- After writing the file run the validator and fix ALL errors (warnings are acceptable if justified):
  `cd /Users/luca/.gemini/antigravity/scratch/atlas && .tools/node/bin/node scripts/validate-clues.mjs src/data/curated/clues/<GROUP>.json`
  (If the command is blocked by your sandbox, re-read the file carefully yourself against these rules instead.)
- The country database is `src/data/generated/countries.json` (fields: name.it, capital.it, borders[], landlocked, etc.). You may read it to avoid contradictions. Do not edit any other file.
- When finished, reply with: the file path, number of entries, and the fame-tier distribution. Keep the reply short.
