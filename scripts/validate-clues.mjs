// Validates curated Country Detective clue files: node scripts/validate-clues.mjs [file ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const countries = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/countries.json'), 'utf8'));
const by = Object.fromEntries(countries.map((c) => [c.code, c]));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const LANDSCAPES = ['alpine', 'desert', 'rainforest', 'savanna', 'steppe', 'tundra', 'fjord', 'archipelago', 'volcanic', 'plains', 'coastal', 'mediterranean', 'taiga', 'plateau', 'glacier', 'wetland'];
const dir = path.join(root, 'src/data/curated/clues');
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => path.join(dir, f)) : [];
let errors = 0, warnings = 0, n = 0;
const err = (c, m) => { errors++; console.log(`ERROR ${c}: ${m}`); };
const wrn = (c, m) => { warnings++; console.log(`warn  ${c}: ${m}`); };
const isStrArr = (a) => Array.isArray(a) && a.every((x) => typeof x === 'string' && x.trim().length > 0);
for (const f of files) {
  let data; try { data = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { err(f, 'invalid JSON: ' + e.message); continue; }
  for (const [code, e] of Object.entries(data)) {
    n++;
    const c = by[code]; if (!c) { err(code, 'unknown country code'); continue; }
    if (![1, 2, 3, 4, 5].includes(e.fame)) err(code, 'fame must be 1..5');
    if (!LANDSCAPES.includes(e.landscape)) err(code, 'landscape must be one of ' + LANDSCAPES.join('|'));
    for (const k of ['waters', 'mountains', 'rivers', 'lakes', 'islands', 'cities', 'scripts', 'culture', 'resources', 'sectors', 'special']) if (!isStrArr(e[k])) err(code, `${k} must be array of non-empty strings (may be empty array)`);
    if (!Array.isArray(e.history) || e.history.some((h) => typeof h.y !== 'number' || typeof h.text !== 'string')) err(code, 'history must be [{y:number,text:string}]');
    if (!e.colonial || typeof e.colonial !== 'object') err(code, 'colonial required: {ruler:string|null, independence:number|null, colonizer:boolean}');
    else if (typeof e.colonial.colonizer !== 'boolean') err(code, 'colonial.colonizer must be boolean');
    if (!isStrArr(e.confusedWith || [])) err(code, 'confusedWith must be array of country codes'); else for (const x of e.confusedWith || []) if (!by[x]) err(code, 'confusedWith unknown code ' + x);
    if ((e.history || []).length < 2) wrn(code, 'less than 2 history items');
    if ((e.culture || []).length < 3) wrn(code, 'less than 3 culture items');
    if ((e.resources || []).length < 1) wrn(code, 'no resources');
    if ((e.sectors || []).length < 1) wrn(code, 'no sectors');
    if ((e.cities || []).length < 2) wrn(code, 'less than 2 cities');
    if (!c.landlocked && (e.waters || []).length < 1) wrn(code, 'coastal country without waters');
    if (c.landlocked && !c.landlockedAmbiguous && (e.waters || []).length > 0) wrn(code, 'landlocked country lists waters');
    // leak check
    const forbidden = new Set([c.name.it, c.name.en, c.official.en, c.official.it, c.capital?.it, c.capital?.en, ...c.aliases].filter(Boolean).map(norm).filter((x) => x.length >= 4));
    const texts = [...(e.mountains || []), ...(e.rivers || []), ...(e.lakes || []), ...(e.islands || []), ...(e.culture || []), ...(e.resources || []), ...(e.sectors || []), ...(e.special || []), ...(e.history || []).map((h) => h.text)];
    for (const t of texts) {
      const nt = ' ' + norm(t) + ' ';
      for (const fw of forbidden) if (nt.includes(' ' + fw + ' ') || nt.includes(' ' + fw)) { err(code, `text leaks answer "${fw}": ${t}`); break; }
      if (t.length > 170) wrn(code, 'long text (>170 chars): ' + t.slice(0, 50) + '...');
    }
  }
}
console.log(`checked ${n} entries in ${files.length} files: ${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
