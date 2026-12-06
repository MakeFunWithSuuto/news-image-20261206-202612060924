// One-off: turns a Natural Earth land GeoJSON into the single-line edition/land.json the map draws from.
// The page's map is a plain equirectangular crop (lat 75N to 56S), so each ring is stored as rounded x,y pairs in a
// 1000 x 500 box and the page scales that box to whatever width it lays the map out at.
//   node edition/landprep.ts <ne_110m_land.geojson>
import { readFileSync, writeFileSync } from 'node:fs';

export const MAP_BOX = { width: 1000, height: 500, north: 75, south: -56, west: -170, east: 190 };

export function project(lon: number, lat: number): [number, number] {
  const wrapped = lon < MAP_BOX.west ? lon + 360 : lon;
  const x = ((wrapped - MAP_BOX.west) / (MAP_BOX.east - MAP_BOX.west)) * MAP_BOX.width;
  const y = ((MAP_BOX.north - lat) / (MAP_BOX.north - MAP_BOX.south)) * MAP_BOX.height;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

type Ring = [number, number][];

function ringsOf(geometry: { type: string; coordinates: unknown }): Ring[] {
  if (geometry.type === 'Polygon') return geometry.coordinates as Ring[];
  if (geometry.type === 'MultiPolygon') return (geometry.coordinates as Ring[][]).flat();
  return [];
}

function toPath(ring: Ring): string | null {
  const pts = ring.map(([lon, lat]) => project(lon, Math.max(MAP_BOX.south, Math.min(MAP_BOX.north, lat))));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  if (area < 6) return null; // specks vanish at the page's map size anyway
  if (Math.min(...ys) >= MAP_BOX.height - 0.5) return null; // Antarctica, clamped flat to the bottom edge
  return 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
}

if (import.meta.main ?? process.argv[1]?.endsWith('landprep.ts')) {
  const source = process.argv[2];
  if (!source) throw new Error('usage: node edition/landprep.ts <ne_110m_land.geojson>');
  const geo = JSON.parse(readFileSync(source, 'utf8')) as { features: { geometry: { type: string; coordinates: unknown } }[] };
  const paths = geo.features.flatMap((f) => ringsOf(f.geometry)).map(toPath).filter((p): p is string => p !== null);
  writeFileSync(new URL('./land.json', import.meta.url), JSON.stringify({ box: MAP_BOX, paths }) + '\n');
  console.log(`land.json: ${paths.length} rings`);
}
