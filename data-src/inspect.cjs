const fs = require('fs');
const c = JSON.parse(fs.readFileSync('countries.json', 'utf8'));
const ind = c.filter(x => x.independent);
console.log('total', c.length, 'independent', ind.length, 'unMember', c.filter(x => x.unMember).length);
console.log('independent not UN:', ind.filter(x => !x.unMember).map(x => x.cca3 + ':' + x.name.common).join(', '));
console.log('UN not independent:', c.filter(x => x.unMember && !x.independent).map(x => x.cca3).join(', '));
console.log('non-independent non-UN with borders:', c.filter(x => !x.independent && !x.unMember && x.borders.length).map(x => x.cca3 + ':' + x.borders.join('/')).join(' | '));
for (const k of ['FRA', 'ESP', 'MAR', 'AZE', 'ARM', 'TUR', 'GBR', 'CYP', 'PSE', 'UNK', 'TWN', 'ESH', 'RUS', 'DNK', 'NLD', 'CAN', 'USA', 'IND', 'CHN']) {
  const x = c.find(y => y.cca3 === k); if (x) console.log(k, x.independent, x.unMember, x.landlocked, x.area, x.latlng.join(','), x.borders.join(','));
}
const g = JSON.parse(fs.readFileSync('ne_50m_countries.geojson', 'utf8'));
console.log(g.features.length);
const types = {};
g.features.forEach(f => { const t = f.properties.TYPE; types[t] = (types[t] || 0) + 1; });
console.log(types);
console.log(g.features.filter(f => f.properties.ISO_A3 === '-99').map(f => f.properties.NAME + '/' + f.properties.ADM0_A3 + '/' + f.properties.ISO_A3_EH + '/' + f.properties.TYPE).join('; '));
const pp = JSON.parse(fs.readFileSync('ne_pp.geojson', 'utf8'));
console.log(pp.features.length, Object.keys(pp.features[0].properties).join(','));
const w = JSON.parse(fs.readFileSync('wb_pop.json', 'utf8'));
console.log(JSON.stringify(w[0]), JSON.stringify(w[1][0]).slice(0, 300));
