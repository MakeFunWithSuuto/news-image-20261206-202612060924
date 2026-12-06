// The page: one 1024 x 1024 sheet. The day's date is the masthead; the lead story sits over a world map whose numbered
// pins match the numbers on every drawn story around it, so the day's spread across the world is the first thing read.
import { readFileSync } from 'node:fs';
import { scene } from './art.ts';
import { REGION_COLOR, STATUS_COLOR, type Edition, type Lead, type Region } from './model.ts';

const FONT_DIR = 'file:///mnt/c/Windows/Fonts';
const INK = '#15202B';
const PETROL = '#0B4F6C';
const ALERT = '#C8102E';
const PAPER = '#F3F5F6';

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const country = (place: string): string => place.split(' · ')[0]!;

interface Box { left: number; top: number; width: number; height: number }

function tile(lead: Lead, n: number, box: Box, size: 'hero' | 'side' | 'row'): string {
  const artHeight = { hero: 148, side: 70, row: 62 }[size];
  const color = REGION_COLOR[lead.region];
  const art = scene(lead.scene, String(n), { flag: lead.flag, flagVertical: lead.flagVertical });
  return `<article class="tile ${size}" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;border-top-color:${color}">
  <div class="art" style="height:${artHeight}px"><svg viewBox="0 0 250 100" preserveAspectRatio="xMidYMid slice" width="${box.width}" height="${artHeight}">${art}</svg>
    <span class="pin" style="background:${color}">${n}</span><span class="stamp">${esc(lead.stamp)}</span></div>
  <div class="place" style="color:${color}">${esc(lead.place)}</div>
  <h2>${esc(lead.headline)}</h2>
  <p>${esc(lead.dek)}</p>
  <div class="src"><b style="color:${STATUS_COLOR[lead.status]}">${lead.status}</b> ${esc(lead.source)}</div>
</article>`;
}

/**
 * Moves pins that would overlap apart by as little as it takes: each pass pushes every overlapping pair apart along
 * the line between them, then pulls every pin a little back toward its true place. A leader line joins each moved pin
 * to the dot on its true place, so no pin claims a spot it does not belong to.
 */
function spreadPins(origins: [number, number][], minGap: number): [number, number][] {
  const at = origins.map(([x, y], i) => [x + Math.cos(i * 2.4) * 0.5, y + Math.sin(i * 2.4) * 0.5] as [number, number]);
  for (let pass = 0; pass < 300; pass++) {
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const dx = at[j]![0] - at[i]![0], dy = at[j]![1] - at[i]![1];
      const d = Math.hypot(dx, dy);
      if (d >= minGap) continue;
      const push = (minGap - d) / 2 / d;
      at[i]![0] -= dx * push; at[i]![1] -= dy * push;
      at[j]![0] += dx * push; at[j]![1] += dy * push;
    }
    at.forEach((p, i) => { p[0] += (origins[i]![0] - p[0]) * 0.02; p[1] += (origins[i]![1] - p[1]) * 0.02; });
  }
  return at.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
}

function worldMap(leads: Lead[], box: Box): string {
  const land = JSON.parse(readFileSync(new URL('./land.json', import.meta.url), 'utf8')) as {
    box: { width: number; height: number; north: number; south: number; west: number; east: number }; paths: string[];
  };
  const b = land.box;
  const toXY = (lon: number, lat: number): [number, number] => {
    const wrapped = lon < b.west ? lon + 360 : lon;
    return [((wrapped - b.west) / (b.east - b.west)) * b.width, ((b.north - lat) / (b.north - b.south)) * b.height];
  };
  // The Middle East and the eastern Mediterranean hold more of a day's stories than any area of their size, so their
  // pins are drawn in an enlarged inset over the empty South Pacific, and a dashed frame marks the area on the map.
  const zoom = { west: 28, east: 58, north: 40, south: 22 };
  const inZoom = (l: Lead): boolean => l.lon >= zoom.west && l.lon <= zoom.east && l.lat >= zoom.south && l.lat <= zoom.north;
  const [zx0, zy0] = toXY(zoom.west, zoom.north), [zx1, zy1] = toXY(zoom.east, zoom.south);
  const inset = { x: 4, y: 232, scale: 2.9 };
  const toInset = ([x, y]: [number, number]): [number, number] => [inset.x + (x - zx0) * inset.scale, inset.y + (y - zy0) * inset.scale];
  const insetW = (zx1 - zx0) * inset.scale, insetH = (zy1 - zy0) * inset.scale;
  const origins = leads.map((lead) => (inZoom(lead) ? toInset(toXY(lead.lon, lead.lat)) : toXY(lead.lon, lead.lat)));
  const placed = spreadPins(origins, 44);
  const pin = (i: number, color: string): string => {
    const [x, y] = placed[i]!;
    const [ox, oy] = origins[i]!;
    return `<line x1="${ox}" y1="${oy}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="2"/><circle cx="${ox}" cy="${oy}" r="4" fill="${color}"/>` +
      `<circle cx="${x}" cy="${y}" r="21" fill="${color}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Bahnschrift" font-weight="700" font-size="26" fill="#fff">${i + 1}</text>`;
  };
  const pins = leads.map((lead, i) => pin(i, REGION_COLOR[lead.region])).join('');
  const zoomDots = leads.filter(inZoom).map((l) => { const [x, y] = toXY(l.lon, l.lat); return `<circle cx="${x}" cy="${y}" r="5" fill="${REGION_COLOR[l.region]}"/>`; }).join('');
  const landPaths = land.paths.map((d) => `<path d="${d}"/>`).join('');
  const insetSvg = leads.some(inZoom) ? `
    <rect x="${zx0}" y="${zy0}" width="${zx1 - zx0}" height="${zy1 - zy0}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 4"/>${zoomDots}
    <line x1="${zx0}" y1="${zy1}" x2="${inset.x + insetW}" y2="${inset.y}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 4"/>
    <clipPath id="zoomclip"><rect x="${inset.x}" y="${inset.y}" width="${insetW}" height="${insetH}"/></clipPath>
    <rect x="${inset.x}" y="${inset.y}" width="${insetW}" height="${insetH}" fill="#DCE7EE" stroke="${INK}" stroke-width="3"/>
    <g clip-path="url(#zoomclip)"><g transform="translate(${inset.x - zx0 * inset.scale} ${inset.y - zy0 * inset.scale}) scale(${inset.scale})" fill="#B9C6CF" stroke="#A3B1BB" stroke-width="0.5">${landPaths}</g></g>
    <rect x="${inset.x}" y="${inset.y - 26}" width="${insetW}" height="26" fill="${INK}"/><text x="${inset.x + 8}" y="${inset.y - 7}" font-family="Bahnschrift" font-weight="700" font-size="20" fill="#fff">Middle East, enlarged</text>` : '';
  const regions = [...new Set(leads.map((l) => l.region))] as Region[];
  const legend = regions.map((r) => `<span><i style="background:${REGION_COLOR[r]}"></i>${r}</span>`).join('');
  return `<section class="map" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px">
  <div class="maphead">Where Sunday's drawn stories happened</div>
  <svg viewBox="0 14 1000 420" width="${box.width}" height="${box.height - 44}" preserveAspectRatio="xMidYMid meet">
    <rect x="0" y="0" width="1000" height="500" fill="#DCE7EE"/>
    <g fill="#B9C6CF" stroke="#A3B1BB" stroke-width="1">${landPaths}</g>${insetSvg}
    ${pins}
  </svg>
  <div class="legend">${legend}</div>
</section>`;
}

export function page(ed: Edition): string {
  const W = 1024, PAD = 12, GAP = 8;
  const [hero, ...rest] = ed.leads;
  const side = rest.slice(0, 6);
  const row = rest.slice(6, 11);
  const sideW = 246, centerL = PAD + sideW + GAP, centerW = W - 2 * (PAD + sideW + GAP);
  const top = 148, sideH = 176;
  const tiles: string[] = [];
  side.forEach((lead, i) => {
    const col = i < 3 ? PAD : W - PAD - sideW;
    tiles.push(tile(lead, i + 2, { left: col, top: top + (i % 3) * (sideH + GAP), width: sideW, height: sideH }, 'side'));
  });
  const heroH = 300;
  tiles.push(tile(hero!, 1, { left: centerL, top, width: centerW, height: heroH }, 'hero'));
  const mainBottom = top + 3 * sideH + 2 * GAP;
  const rowTop = mainBottom + GAP, rowH = 164, rowW = (W - 2 * PAD - 4 * GAP) / 5;
  row.forEach((lead, i) => tiles.push(tile(lead, i + 8, { left: PAD + i * (rowW + GAP), top: rowTop, width: rowW, height: rowH }, 'row')));

  const stories = ed.leads.length + ed.briefs.length;
  const countries = new Set([...ed.leads.map((l) => country(l.place)), ...ed.briefs.map((b) => country(b.place))]).size;
  const fields = new Set([...ed.leads.map((l) => l.field), ...ed.briefs.map((b) => b.field)]).size;
  const briefTop = rowTop + rowH + GAP;
  const briefs = ed.briefs.map((b) => `<li><i style="background:${REGION_COLOR[b.region]}"></i><b>${esc(b.place)}:</b> ${esc(b.text)} <span>${esc(b.source)}</span></li>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Bahnschrift; src: url(${FONT_DIR}/bahnschrift.ttf); font-weight: 300 700; font-stretch: 75% 100%; }
@font-face { font-family: Sitka; src: url(${FONT_DIR}/SitkaVF.ttf); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${W}px; overflow: hidden; background: ${PAPER}; color: ${INK}; }
body { position: relative; font-family: Sitka, Georgia, serif; font-variation-settings: 'opsz' 9; }
.mast { position: absolute; left: ${PAD}px; right: ${PAD}px; top: 6px; height: 94px; border-bottom: 6px solid ${PETROL}; }
.kicker { font: italic 400 14px Sitka, serif; color: #3D4B57; }
.date { font-family: Bahnschrift; font-weight: 700; font-stretch: 88%; font-size: 66px; line-height: 70px; letter-spacing: -1px; color: ${INK}; }
.date span { color: ${PETROL}; }
.tally { position: absolute; right: 0; top: 6px; width: 240px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }
.tally div { background: ${PETROL}; color: #fff; text-align: center; padding: 6px 2px 5px; border-radius: 3px; }
.tally b { display: block; font: 700 32px/34px Bahnschrift; }
.tally span { font: 600 12px Bahnschrift; letter-spacing: 0.3px; }
.asof { position: absolute; right: 0; top: 68px; width: 240px; font: 600 11px/14px Bahnschrift; color: #3D4B57; text-align: right; }
.numbers { position: absolute; left: ${PAD}px; right: ${PAD}px; top: 106px; height: 34px; display: flex; gap: 10px; }
.numbers div { flex: 1; display: flex; align-items: center; gap: 7px; border-left: 4px solid ${ALERT}; padding-left: 7px; }
.numbers b { font: 700 30px Bahnschrift; color: ${ALERT}; }
.numbers span { font: 600 12.5px/14px Bahnschrift; color: #2B3742; }
.tile { position: absolute; background: #fff; border-top: 5px solid; overflow: hidden; box-shadow: 0 0 0 1px #D3DAE0; display: flex; flex-direction: column; }
.art { position: relative; flex: none; overflow: hidden; }
.tile > * { flex-shrink: 0; }
.art svg { display: block; }
.pin { position: absolute; left: 6px; top: 6px; width: 24px; height: 24px; border-radius: 50%; color: #fff; font: 700 15px/24px Bahnschrift; text-align: center; border: 2px solid #fff; }
.stamp { position: absolute; right: 0; bottom: 0; background: ${ALERT}; color: #fff; font: 700 13px/19px Bahnschrift; padding: 0 7px; letter-spacing: 0.4px; }
.place { font: 700 11px/13px Bahnschrift; letter-spacing: 0.3px; margin: 5px 8px 1px; text-transform: uppercase; }
.tile h2 { font-family: Bahnschrift; font-weight: 700; font-stretch: 90%; font-size: 17px; line-height: 18px; margin: 0 8px 3px; }
.tile p { font-size: 11.5px; line-height: 13.5px; margin: 0 8px; color: #2B3742; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.src { margin: auto 8px 4px; font: 400 10px Bahnschrift; color: #5A6772; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.src b { font-weight: 700; margin-right: 3px; }
.tile.hero h2 { font-size: 30px; line-height: 31px; margin-top: 2px; }
.tile.hero .place { font-size: 13px; margin-top: 7px; }
.tile.hero p { font-size: 15px; line-height: 18px; }
.tile.hero .stamp { font-size: 20px; line-height: 28px; padding: 0 10px; }
.tile.hero .pin { width: 30px; height: 30px; font-size: 18px; line-height: 30px; }
.tile.row h2 { font-size: 15.5px; line-height: 16.5px; }
.tile.row p { font-size: 11.5px; line-height: 13px; }
.map { position: absolute; background: #fff; box-shadow: 0 0 0 1px #D3DAE0; }
.maphead { font: 700 13px/22px Bahnschrift; padding: 0 8px; color: ${INK}; }
.map svg { display: block; }
.legend { display: flex; gap: 10px; padding: 2px 8px; font: 600 11px Bahnschrift; color: #2B3742; }
.legend i, .briefs i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 4px; }
.briefs { position: absolute; left: ${PAD}px; right: ${PAD}px; top: ${briefTop}px; }
.briefs h3 { font: 700 13px/16px Bahnschrift; color: ${PETROL}; border-bottom: 2px solid ${PETROL}; margin-bottom: 3px; }
.briefs ul { list-style: none; columns: 3; column-gap: 14px; }
.briefs li { font: 400 11px/13px Bahnschrift; font-stretch: 92%; break-inside: avoid; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.briefs li b { font-weight: 700; }
.briefs li span { color: #6B7782; font-size: 10px; margin-left: 2px; }
.foot { position: absolute; left: ${PAD}px; right: ${PAD}px; bottom: 6px; font: 400 10.5px/13px Bahnschrift; color: #3D4B57; border-top: 1px solid #B8C3CC; padding-top: 3px; }
.foot b { color: ${INK}; }
.foot div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style></head><body>
<header class="mast">
  <div class="kicker">The world on one page: the news of one day, in every time zone</div>
  <div class="date">${esc(ed.weekday)} <span>${esc(ed.date)}</span></div>
  <div class="tally"><div><b>${stories}</b><span>stories</span></div><div><b>${countries}</b><span>countries</span></div><div><b>${fields}</b><span>fields</span></div></div>
  <div class="asof">${esc(ed.asOf)}</div>
</header>
<section class="numbers">${ed.numbers.map((x) => `<div><b>${esc(x.figure)}</b><span>${esc(x.label)}</span></div>`).join('')}</section>
${tiles.join('\n')}
${worldMap(ed.leads, { left: centerL, top: top + heroH + GAP, width: centerW, height: mainBottom - (top + heroH + GAP) })}
<section class="briefs"><h3>Also on ${esc(ed.weekday)} ${esc(ed.date)}</h3><ul>${briefs}</ul></section>
<footer class="foot"><div><b>Date check:</b> every story is from ${esc(ed.date)} (any time zone). Left out, other days: ${esc(ed.notToday.join('; '))}.</div>
<div><b>How sure:</b> <b style="color:${STATUS_COLOR.OFFICIAL}">OFFICIAL</b> on the record, <b style="color:${STATUS_COLOR.CONFIRMED}">CONFIRMED</b> 2+ outlets, <b style="color:${STATUS_COLOR.REPORTED}">REPORTED</b> one outlet, <b style="color:${STATUS_COLOR.CLAIM}">CLAIM</b> one side's word. Sources: ${esc(ed.sources)}. All drawings are the page's own.</div></footer>
<script>
document.fonts.ready.then(() => {
  const cut = [];
  for (const el of document.querySelectorAll('.tile h2, .tile p, .tile, .briefs ul, .briefs li, .foot div, .numbers span')) {
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) cut.push((el.className || el.tagName) + ': ' + el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60));
  }
  const briefs = document.querySelector('.briefs').getBoundingClientRect(), foot = document.querySelector('.foot').getBoundingClientRect();
  if (briefs.bottom > foot.top) cut.push('briefs run ' + Math.round(briefs.bottom - foot.top) + 'px into the footer');
  document.body.dataset.cut = JSON.stringify(cut);
});
</script>
</body></html>`;
}
