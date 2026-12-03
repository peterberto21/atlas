import fs from 'node:fs';
import { geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
const topo = JSON.parse(fs.readFileSync('public/data/world.json', 'utf8'));
const cs = JSON.parse(fs.readFileSync('src/data/generated/countries.json', 'utf8'));
const by = Object.fromEntries(cs.map((c) => [c.code, c]));
const fc = feature(topo, topo.objects.countries);
const bad = [];
for (const f of fc.features) {
  const c = by[f.id]; if (!c) continue;
  const km = geoArea(f) * 6371 * 6371;
  const ratio = km / c.area;
  if (ratio > 1.25 || ratio < 0.75) bad.push(`${f.id} ratio ${ratio.toFixed(2)} geom ${Math.round(km)} data ${c.area}`);
}
console.log(bad.join('\n'));
const mar = fc.features.find((f) => f.id === 'MAR');
console.log(mar.geometry.type, (mar.geometry.coordinates.length));
let minLat = 90; for (const p of (mar.geometry.type==='Polygon'?[mar.geometry.coordinates]:mar.geometry.coordinates)) for (const r of p) for (const [x,y] of r) minLat = Math.min(minLat,y);
console.log('MAR min lat', minLat);
console.log(fc.features.filter(f=>String(f.id).startsWith('x-')).map(f=>f.id+':'+f.properties.n).join(' '));
