import fs from 'node:fs';
import path from 'node:path';
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { COUNTRY_BY } from '@/engine/countries';

let cachedFeatures: Feature<Geometry, { n?: string }>[] | null = null;

function getWorldFeatures(): Feature<Geometry, { n?: string }>[] {
  if (cachedFeatures) return cachedFeatures;
  const p = path.join(process.cwd(), 'public/data/world.json');
  const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
  const fc = topojson.feature(raw, raw.objects.countries) as unknown as FeatureCollection<Geometry, { n?: string }>;
  cachedFeatures = fc.features;
  return cachedFeatures;
}

export function getCountrySilhouetteData(iso3: string): { pathD: string; viewBox: string } {
  const feats = getWorldFeatures();
  const feat = feats.find((f) => (f.id as string) === iso3 || f.properties?.n === iso3);
  if (!feat) return { pathD: '', viewBox: '0 0 240 160' };
  const proj = geoMercator().fitExtent(
    [
      [14, 14],
      [226, 146],
    ],
    feat,
  );
  const pathGen = geoPath(proj);
  return {
    pathD: pathGen(feat) || '',
    viewBox: '0 0 240 160',
  };
}

export function getRegionSliceData(iso3: string): {
  targetD: string;
  neighborDs: string[];
  viewBox: string;
} {
  const feats = getWorldFeatures();
  const target = feats.find((f) => (f.id as string) === iso3 || f.properties?.n === iso3);
  const country = COUNTRY_BY[iso3];
  if (!target || !country) return { targetD: '', neighborDs: [], viewBox: '0 0 320 200' };

  const nearbyCodes = new Set<string>([iso3, ...country.borders]);
  // Include countries whose centroids are nearby
  const nearbyFeats = feats.filter((f) => {
    const id = String(f.id ?? f.properties?.n ?? '');
    if (nearbyCodes.has(id)) return true;
    const c = COUNTRY_BY[id];
    if (!c) return false;
    return Math.abs(c.lat - country.lat) < 16 && Math.abs(c.lng - country.lng) < 22;
  });

  const collection: FeatureCollection = {
    type: 'FeatureCollection',
    features: nearbyFeats.length ? nearbyFeats : [target],
  };

  const proj = geoNaturalEarth1().fitExtent(
    [
      [10, 10],
      [310, 190],
    ],
    target,
  );
  // Zoom out slightly around target to show context
  const k = proj.scale();
  const t = proj.translate();
  proj.scale(k * 0.42);
  const [tx, ty] = t;
  proj.translate([160 + (tx - 160) * 0.42, 100 + (ty - 100) * 0.42]);

  const pathGen = geoPath(proj);
  const targetD = pathGen(target) || '';
  const neighborDs = collection.features
    .filter((f) => (f.id as string) !== iso3)
    .map((f) => pathGen(f) || '')
    .filter(Boolean);

  return { targetD, neighborDs, viewBox: '0 0 320 200' };
}
