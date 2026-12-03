// Diagnostic pass: names, capitals, WB coverage
import fs from 'node:fs';
const rd = (f) => JSON.parse(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'));
const c = rd('countries.json');
const ne = rd('ne_50m_countries.geojson');
const wbp = rd('wb_pop.json')[1];
const wbg = rd('wb_gdp.json')[1];
const play = c.filter((x) => x.independent || ['PSE', 'UNK', 'TWN'].includes(x.cca3));
console.log('playable', play.length);
console.log(play.filter(x=>!x.unMember).map(x=>x.cca3).join(','));
const neBy = {};
for (const f of ne.features) { const p = f.properties; neBy[p.ADM0_A3 === 'KOS' ? 'UNK' : p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : p.ADM0_A3] = p; }
const miss = play.filter((x) => !neBy[x.cca3]).map((x) => x.cca3);
console.log('no NE feature:', miss.join(','));
const popBy = {}; for (const r of wbp) if (r.value != null && r.countryiso3code) { const k = r.countryiso3code; if (!popBy[k] || +r.date > popBy[k].y) popBy[k] = { y: +r.date, v: r.value }; }
const gdpBy = {}; for (const r of wbg) if (r.value != null && r.countryiso3code) { const k = r.countryiso3code; if (!gdpBy[k] || +r.date > gdpBy[k].y) gdpBy[k] = { y: +r.date, v: r.value }; }
console.log('no pop:', play.filter((x) => !popBy[x.cca3]).map((x) => x.cca3).join(','));
console.log('no gdp:', play.filter((x) => !gdpBy[x.cca3]).map((x) => x.cca3).join(','));
console.log('pop years', JSON.stringify(Object.values(popBy).reduce((a, r) => { a[r.y] = (a[r.y] || 0) + 1; return a; }, {})));
console.log('gdp years', JSON.stringify(Object.values(gdpBy).reduce((a, r) => { a[r.y] = (a[r.y] || 0) + 1; return a; }, {})));
// names
const rows = play.map((x) => `${x.cca3}|${x.translations?.ita?.common}|${neBy[x.cca3]?.NAME_IT}|${x.name.common}`);
fs.writeFileSync(new URL('./names.txt', import.meta.url), rows.join('\n'));
const langs = new Set(), curs = new Set();
play.forEach((x) => { Object.values(x.languages || {}).forEach((l) => langs.add(l)); Object.entries(x.currencies || {}).forEach(([k, v]) => curs.add(k + ':' + v.name)); });
fs.writeFileSync(new URL('./langs.txt', import.meta.url), [...langs].sort().join('\n'));
fs.writeFileSync(new URL('./curs.txt', import.meta.url), [...curs].sort().join('\n'));
console.log('langs', langs.size, 'curs', curs.size);
const multicap = play.filter((x) => (x.capital || []).length !== 1).map((x) => x.cca3 + ':' + (x.capital || []).join('/'));
console.log('multicap', multicap.join(' ; '));
