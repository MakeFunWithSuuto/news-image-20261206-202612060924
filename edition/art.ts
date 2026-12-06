// The drawn scenes: every story's picture is composed here from a few flat shapes on a 250 x 100 stage, so each one
// reads at thumbnail size by its silhouette alone (a tanker on fire, a ballot box, a race car) rather than by detail.

export type Scene =
  | 'tankers-burning' | 'jet-down' | 'ballot' | 'marbles' | 'ballot-island' | 'f1-finish' | 'forum' | 'bus-crash'
  | 'landslide' | 'memorial' | 'virus-check' | 'drill-ships' | 'parliament' | 'flood' | 'quake' | 'oil-price'
  | 'court' | 'missile-intercept' | 'launch' | 'football' | 'storm' | 'fire-building' | 'protest' | 'airliner'
  | 'handshake' | 'aid-trucks' | 'snow' | 'chess' | 'mine' | 'trophy' | 'ship-rescue' | 'drone-strike' | 'blackout' | 'plane-burning' | 'deadline' | 'swim' | 'capitol';

const C = {
  ink: '#15202B', sky: '#CFE3EE', dusk: '#F6C89F', night: '#1E2C45', sea: '#3E7CA6', seaDeep: '#24597F',
  sand: '#E9D7A8', grass: '#8DB86B', rock: '#8A7A6A', fire: '#F08A24', flame: '#FFCF3D', smoke: '#5E6670',
  red: '#D7263D', white: '#FFFFFF', steel: '#9AA7B3', hull: '#2F3B48', paper: '#F7F7F2', gold: '#E2B33C',
  green: '#2E8B57', skin: '#C98E66', crowd: '#334155',
};

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ''): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const poly = (points: string, fill: string, extra = ''): string => `<polygon points="${points}" fill="${fill}" ${extra}/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = ''): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = ''): string => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 2, extra = ''): string =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;

function sky(top: string, bottom: string, id: string): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>${rect(0, 0, 250, 100, `url(#${id})`)}`;
}

function sea(y: number): string {
  return rect(0, y, 250, 100 - y, C.sea) + rect(0, y + 14, 250, 100 - y, C.seaDeep) +
    [20, 70, 130, 190].map((x) => line(x, y + 7, x + 18, y + 7, '#8DB9D6', 1.5)).join('');
}

function flames(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${path('M-12 0 C-14 -14 -4 -16 -6 -30 C2 -22 4 -30 8 -38 C10 -24 18 -18 12 0 Z', C.fire)}${path('M-6 0 C-7 -9 0 -10 -1 -19 C4 -13 8 -14 6 0 Z', C.flame)}</g>`;
}

function smoke(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.85">${circle(0, 0, 9, C.smoke)}${circle(10, -8, 11, C.smoke)}${circle(24, -14, 13, '#6E7781')}${circle(40, -20, 12, '#828B94')}</g>`;
}

function tanker(x: number, y: number, s = 1, color = C.hull): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${poly('0,0 92,0 84,14 6,14', color)}${rect(68, -12, 16, 12, C.white)}${rect(70, -9, 12, 3, C.ink)}${rect(76, -20, 4, 8, color)}${[10, 26, 42].map((cx) => rect(cx, -4, 12, 4, C.red)).join('')}</g>`;
}

function person(x: number, y: number, s = 1, body = C.crowd): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${circle(0, -24, 5, C.skin)}${path('M-6 -18 h12 l2 14 h-16 Z', body)}${rect(-5, -4, 4, 4, body)}${rect(1, -4, 4, 4, body)}</g>`;
}

function crowd(y: number, n: number, x0 = 6, gap = 22): string {
  return Array.from({ length: n }, (_, i) => person(x0 + i * gap + (i % 2) * 4, y + (i % 3) * 2, 0.9, ['#334155', '#475569', '#1F2937'][i % 3])).join('');
}

function building(x: number, w: number, h: number, base: number, fill: string, lit = '#F3E7B3'): string {
  let windows = '';
  for (let wy = base - h + 6; wy < base - 8; wy += 10) for (let wx = x + 4; wx < x + w - 6; wx += 9) windows += rect(wx, wy, 5, 5, lit);
  return rect(x, base - h, w, h, fill) + windows;
}

function flag(x: number, y: number, stripes: string[], w = 30, h = 20, vertical = false): string {
  const parts = stripes.map((c, i) => vertical
    ? rect(x + (i * w) / stripes.length, y, w / stripes.length, h, c)
    : rect(x, y + (i * h) / stripes.length, w, h / stripes.length, c)).join('');
  return line(x, y - 2, x, y + h + 26, C.ink, 2) + parts + rect(x, y, w, h, 'none', `stroke="${C.ink}" stroke-width="0.8"`);
}

function jet(x: number, y: number, s = 1, angle = 0, color = '#5C6B7A'): string {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${path('M-30 0 L22 -3 Q30 0 22 3 Z', color)}${poly('-4,-2 -16,-18 -10,-18 8,-2', color)}${poly('-4,2 -16,18 -10,18 8,2', color)}${poly('-28,-1 -34,-10 -30,-10 -22,-1', color)}</g>`;
}

function airliner(x: number, y: number, s = 1, livery = C.red): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${path('M-40 0 Q-40 -6 -30 -6 L34 -6 Q44 -3 34 3 L-30 3 Q-40 3 -40 0 Z', C.white, `stroke="${C.steel}"`)}${poly('-4,0 -20,22 -12,22 12,0', C.steel)}${poly('-30,-6 -40,-22 -32,-22 -20,-6', livery)}${[-20, -10, 0, 10, 20].map((wx) => rect(wx, -3, 4, 3, C.night)).join('')}</g>`;
}

function ballotBox(x: number, y: number, s = 1, mark = C.red): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${rect(-28, -30, 56, 34, '#E8EEF2', `stroke="${C.ink}" stroke-width="2"`)}${rect(-12, -32, 24, 4, C.ink)}${rect(-10, -52, 20, 24, C.white, `stroke="${C.ink}" stroke-width="1.5" transform="rotate(-8 0 -40)"`)}${path('M-5 -42 l4 5 l8 -10', 'none', `stroke="${mark}" stroke-width="3" transform="rotate(-8 0 -40)"`)}</g>`;
}

function f1car(x: number, y: number, s = 1, livery = '#1E3A8A', accent = C.red): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${path('M-46 -4 L-30 -10 L10 -10 L22 -18 L32 -18 L36 -8 L52 -6 L52 0 L-46 0 Z', livery)}${rect(-52, -16, 10, 10, accent)}${rect(46, -10, 10, 4, accent)}${circle(-30, 0, 9, C.ink)}${circle(36, 0, 9, C.ink)}${circle(-30, 0, 3, C.steel)}${circle(36, 0, 3, C.steel)}${circle(18, -16, 4, C.flame)}</g>`;
}

function chequered(x: number, y: number, w: number, h: number, n = 6): string {
  let out = '';
  const size = w / n;
  for (let r = 0; r < Math.ceil(h / size); r++) for (let c = 0; c < n; c++) if ((r + c) % 2 === 0) out += rect(x + c * size, y + r * size, size, size, C.ink);
  return rect(x, y, w, h, C.white) + out;
}

function mountains(base: number, color = C.rock): string {
  return poly(`0,${base} 40,${base - 46} 80,${base - 18} 130,${base - 58} 180,${base - 22} 220,${base - 44} 250,${base - 30} 250,${base} `, color);
}

function lectern(x: number, base: number): string {
  return poly(`${x - 16},${base} ${x + 16},${base} ${x + 12},${base - 28} ${x - 12},${base - 28}`, '#7A4E2D') + rect(x - 18, base - 32, 36, 5, '#5B3A21') + circle(x, base - 32, 3, C.ink);
}

function microphoneRow(base: number): string {
  return [70, 125, 180].map((x) => person(x, base - 14, 1.1, ['#1F3A5F', '#4B5563', '#7C2D12'][x % 3]) + rect(x - 18, base - 14, 36, 14, '#3B4A5A')).join('');
}

function waves(y: number, color = '#5E9CC8'): string {
  return path(`M0 ${y} Q 15 ${y - 8} 30 ${y} T 60 ${y} T 90 ${y} T 120 ${y} T 150 ${y} T 180 ${y} T 210 ${y} T 240 ${y} T 270 ${y} V100 H0 Z`, color);
}

function virus(x: number, y: number, r: number): string {
  const spikes = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7), '#9B2C3A', 2.5) + circle(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8), 2.5, '#9B2C3A');
  }).join('');
  return spikes + circle(x, y, r, '#C2414F') + circle(x - r / 3, y - r / 4, r / 5, '#E7848F') + circle(x + r / 3, y + r / 3, r / 6, '#E7848F');
}

function warship(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${poly('0,0 100,0 92,12 8,12', '#59656F')}${rect(40, -14, 26, 14, '#6B7782')}${rect(50, -26, 6, 12, '#6B7782')}${line(53, -26, 53, -36, C.ink, 1.5)}${rect(16, -6, 16, 6, '#6B7782')}${line(24, -6, 8, -10, C.ink, 2)}</g>`;
}

function truck(x: number, y: number, s = 1, cargo = C.white, mark = C.red): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${rect(0, -26, 48, 24, cargo, `stroke="${C.ink}" stroke-width="1"`)}${rect(48, -18, 16, 16, '#3B82A0')}${rect(52, -15, 8, 6, C.sky)}${circle(12, 0, 5, C.ink)}${circle(54, 0, 5, C.ink)}${rect(20, -20, 8, 12, mark)}${rect(18, -16, 12, 4, mark)}</g>`;
}

function bus(x: number, y: number, s = 1, angle = 0): string {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${rect(0, -30, 80, 28, '#E0A526', `rx="3"`)}${[6, 22, 38, 54].map((wx) => rect(wx, -26, 12, 10, '#BFD9E8')).join('')}${rect(68, -26, 9, 18, '#BFD9E8')}${circle(16, 0, 6, C.ink)}${circle(62, 0, 6, C.ink)}</g>`;
}

function scales(x: number, y: number): string {
  return line(x, y, x, y - 50, C.gold, 3) + line(x - 34, y - 46, x + 34, y - 46, C.gold, 3) +
    path(`M${x - 46} ${y - 24} Q${x - 34} ${y - 12} ${x - 22} ${y - 24} Z`, C.gold) + path(`M${x + 22} ${y - 24} Q${x + 34} ${y - 12} ${x + 46} ${y - 24} Z`, C.gold) +
    line(x - 34, y - 46, x - 44, y - 24, C.gold, 1) + line(x - 34, y - 46, x - 24, y - 24, C.gold, 1) + line(x + 34, y - 46, x + 24, y - 24, C.gold, 1) + line(x + 34, y - 46, x + 44, y - 24, C.gold, 1) +
    rect(x - 16, y - 2, 32, 5, C.gold);
}

function dome(x: number, base: number, w: number, fill = '#E6E0D2'): string {
  const cols = Array.from({ length: 6 }, (_, i) => rect(x - w / 2 + 8 + i * ((w - 22) / 5), base - 40, 6, 34, fill, `stroke="#B8B0A0" stroke-width="0.6"`)).join('');
  return rect(x - w / 2, base - 6, w, 6, '#CFC6B4') + cols + poly(`${x - w / 2},${base - 40} ${x + w / 2},${base - 40} ${x},${base - 56}`, fill) + path(`M${x - 22} ${base - 54} A22 22 0 0 1 ${x + 22} ${base - 54} Z`, '#B9C7D3') + line(x, base - 76, x, base - 86, C.ink, 1.5);
}

function arrowChart(up: boolean, color: string): string {
  const pts = up ? '20,80 70,62 110,70 160,40 220,22' : '20,24 70,40 110,32 160,62 220,78';
  return [30, 50, 70].map((y) => line(14, y, 236, y, '#D5DEE5', 1)).join('') + `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="round"/>` +
    poly(up ? '220,22 206,22 220,36' : '220,78 206,78 220,64', color);
}

export function scene(kind: Scene, uid: string, options: { flag?: string[]; flagVertical?: boolean; tag?: string } = {}): string {
  const f = options.flag ? flag(206, 12, options.flag, 30, 20, options.flagVertical) : '';
  const id = `s${uid}`;
  switch (kind) {
    case 'tankers-burning':
      return sky('#B7C9D6', '#E6CDB1', id) + sea(62) + tanker(20, 62, 0.95) + flames(66, 58, 1.1) + smoke(60, 22, 1) + tanker(140, 66, 0.8) + flames(176, 62, 0.9) + smoke(172, 30, 0.8) + f;
    case 'jet-down':
      return sky('#AFC6D8', '#E7EEF3', id) + sea(70) + jet(120, 36, 1.4, 28) + path('M70 10 Q 90 20 104 26', 'none', `stroke="${C.smoke}" stroke-width="5" stroke-dasharray="2 5"`) + flames(150, 76, 0.7) + rect(36, 74, 22, 7, '#F28C28', `rx="3"`) + person(47, 75, 0.45, '#F28C28') + f;
    case 'ballot':
      return sky('#DCE9F2', '#F4F7FA', id) + rect(0, 82, 250, 18, '#C9D3DB') + ballotBox(110, 84, 1.25) + person(40, 84, 1.1, '#1F3A5F') + person(176, 84, 1.1, '#7C2D12') + f;
    case 'marbles': {
      // The Gambia votes by dropping a marble into a drum painted in the candidate's party colour, a photo on top.
      const drums = ['#1F5FAF', '#D4A017', '#2E8B57'].map((c, i) => {
        const x = 30 + i * 74;
        return rect(x, 46, 46, 42, c, `rx="5"`) + `<ellipse cx="${x + 23}" cy="46" rx="23" ry="6" fill="#2B3742"/>` + circle(x + 23, 46, 3, '#0E141A') +
          rect(x + 10, 56, 26, 22, '#F7F4EC', `stroke="${C.ink}" stroke-width="1"`) + circle(x + 23, 64, 5, C.skin) + path(`M${x + 15} 78 q8 -10 16 0 Z`, '#3B4A5A');
      }).join('');
      return sky('#E7EEF2', '#F6F8FA', id) + rect(0, 86, 250, 14, '#C9B796') + drums +
        path('M146 12 q10 0 12 9 l-2 10 q-5 4 -12 0 Z', C.skin) + circle(151, 35, 4.5, '#E6EEF4', `stroke="${C.ink}" stroke-width="1"`) + path('M151 40 v3', 'none', `stroke="${C.ink}" stroke-width="1.5"`) + f;
    }
    case 'capitol':
      return sky('#C9DCEA', '#EEF3F7', id) + rect(0, 90, 250, 10, '#9AA48E') + `<g transform="translate(125 92) scale(0.78) translate(-125 -92)">${dome(110, 92, 230, '#EDE8DC')}${line(110, 6, 110, -4, C.ink, 1.5)}${rect(111, -4, 14, 9, '#B22234')}${rect(111, -4, 6, 5, '#3C3B6E')}</g>` +
        lectern(200, 92) + person(200, 70, 1.1, '#1F2937') + rect(191, 68, 18, 4, '#9AA7B3') + f;
    case 'ballot-island':
      return sky('#CFE3EE', '#F2F6F8', id) + sea(76) + path('M10 78 Q 60 50 120 60 Q 170 52 236 76 Z', C.sand) + ballotBox(122, 70, 1.05) + f;
    case 'f1-finish':
      return sky('#F2B880', '#3B4E77', id) + rect(0, 70, 250, 30, '#3A3F47') + rect(0, 68, 250, 3, C.white) + chequered(150, 8, 46, 30, 6) + line(150, 8, 150, 70, C.ink, 2) + f1car(96, 78, 1.05) + building(198, 40, 46, 70, '#2B3A55');
    case 'forum':
      return sky('#E8EDF1', '#F8FAFB', id) + rect(0, 86, 250, 14, '#5B6B7A') + rect(20, 16, 210, 40, '#16324F') + `<text x="125" y="42" font-family="Bahnschrift" font-weight="700" font-size="16" fill="#fff" text-anchor="middle">FORUM</text>` + lectern(125, 92) + person(125, 66, 0.95, '#1F2937') + f;
    case 'bus-crash':
      return sky('#D6E4EC', '#EEF2F4', id) + rect(0, 76, 250, 24, '#7A7F86') + [20, 80, 140, 200].map((x) => rect(x, 86, 26, 3, C.white)).join('') + bus(60, 84, 1, -8) + `<g transform="translate(150 84) rotate(14)">${rect(0, -18, 46, 16, C.white, `rx="3" stroke="${C.ink}"`)}${rect(4, -16, 10, 6, C.sky)}${circle(10, 0, 5, C.ink)}${circle(36, 0, 5, C.ink)}</g>` + path('M136 52 l6 10 l8 -12 l2 12 l10 -6 l-6 10', 'none', `stroke="${C.red}" stroke-width="3"`) + f;
    case 'landslide':
      return sky('#C9D9E3', '#E8EEF1', id) + mountains(96) + path('M120 40 Q 150 60 160 96 L 210 96 Q 170 70 150 38 Z', '#9C7A55') + [140, 152, 166, 178].map((x, i) => circle(x, 70 + i * 6, 5, '#6E5A46')).join('') + rect(40, 70, 40, 26, '#E8DCC8') + poly('36,70 60,54 84,70', '#A23E2E') + f;
    case 'memorial':
      return sky('#2E3F5F', '#6E86A8', id) + rect(0, 84, 250, 16, '#C8B98F') + sea(72).replace(/fill="#3E7CA6"/, 'fill="#4C6F94"') + [60, 100, 140, 180].map((x) => rect(x - 3, 58, 6, 16, '#F7F1E1') + path(`M${x} 50 q4 5 0 8 q-4 -3 0 -8`, C.flame)).join('') + crowd(86, 11, 8, 23);
    case 'virus-check':
      return sky('#EAF2F5', '#F8FBFC', id) + virus(70, 50, 20) + rect(140, 20, 70, 58, C.white, `stroke="${C.ink}" stroke-width="2" rx="4"`) + rect(150, 30, 50, 6, C.steel) + rect(150, 42, 40, 6, C.steel) + path('M154 58 l8 8 l18 -18', 'none', `stroke="${C.green}" stroke-width="5"`) + f;
    case 'drill-ships':
      return sky('#C3D6E3', '#E9EFF3', id) + sea(66) + warship(30, 64, 0.95) + warship(150, 70, 0.7) + jet(90, 24, 0.7, -8) + jet(150, 18, 0.6, -8) + f;
    case 'parliament':
      return sky('#DCE6EE', '#F6F8FA', id) + rect(0, 88, 250, 12, '#B8B0A0') + dome(125, 88, 150) + f;
    case 'flood':
      return sky('#7D8B99', '#B9C4CC', id) + [30, 70, 120, 170, 210].map((x) => line(x, 4, x - 8, 30, '#E1E8EE', 1.5)).join('') + building(30, 40, 54, 88, '#B38B6D') + building(150, 52, 62, 88, '#8F9EAB') + waves(72, '#6B8FA8') + rect(96, 70, 30, 8, '#F28C28', `rx="3"`) + f;
    case 'quake':
      return sky('#D8E2EA', '#F3F6F8', id) + rect(0, 84, 250, 16, '#8A7A6A') + `<g transform="rotate(-6 70 84)">${building(40, 50, 64, 84, '#9AA7B3')}</g>` + building(140, 60, 50, 84, '#B1A08B') + path('M0 90 l40 -4 l20 8 l30 -6 l25 7 l35 -8 l30 6 l70 -4', 'none', `stroke="${C.ink}" stroke-width="2.5"`) + [210, 222, 234].map((x, i) => path(`M${x} ${30 - i * 2} a${10 + i * 6} ${10 + i * 6} 0 0 1 0 ${20 + i * 4}`, 'none', `stroke="${C.red}" stroke-width="2"`)).join('') + f;
    case 'oil-price':
      return sky('#F3F6F8', '#FFFFFF', id) + arrowChart(false, C.green) + `<g transform="translate(40 52)">${rect(0, 0, 26, 34, '#1F2937', `rx="3"`)}${rect(0, 8, 26, 3, C.gold)}${rect(0, 22, 26, 3, C.gold)}</g>` + f;
    case 'court':
      return sky('#ECE7DD', '#F7F4EE', id) + rect(0, 86, 250, 14, '#8C7B63') + scales(125, 86) + f;
    case 'missile-intercept':
      return sky('#16213A', '#3C4E72', id) + building(20, 34, 40, 96, '#26324A', '#E8C66A') + building(60, 26, 54, 96, '#2F3D58', '#E8C66A') + building(170, 40, 46, 96, '#26324A', '#E8C66A') + path('M30 100 Q 110 20 150 34', 'none', `stroke="#F4E3A1" stroke-width="2" stroke-dasharray="4 4"`) + path('M240 10 Q 200 20 150 34', 'none', `stroke="#C9CED6" stroke-width="2"`) + circle(150, 34, 12, '#FFB347') + circle(150, 34, 6, '#FFF1B8') + f;
    case 'launch':
      return sky('#0F1B33', '#3A5A8C', id) + rect(0, 88, 250, 12, '#4A4A4A') + rect(150, 30, 6, 58, '#6E7781') + path('M118 88 L118 34 Q123 18 128 34 L128 88 Z', C.white) + rect(112, 72, 6, 16, C.steel) + rect(128, 72, 6, 16, C.steel) + flames(123, 100, 0.8) + f;
    case 'football':
      return sky('#2F6E3B', '#3F8A4B', id) + rect(0, 0, 250, 100, '#3F8A4B') + line(125, 0, 125, 100, '#E5F2E8', 2) + circle(125, 50, 22, 'none', `stroke="#E5F2E8" stroke-width="2"`) + circle(160, 66, 8, C.white, `stroke="${C.ink}"`) + person(84, 90, 1.3, '#C62828') + person(196, 90, 1.3, '#1565C0') + f;
    case 'storm':
      return sky('#5D6B7A', '#9AA7B3', id) + circle(70, 26, 22, '#6C7A89') + circle(100, 20, 26, '#76848F') + circle(132, 28, 20, '#6C7A89') + path('M104 44 l-12 22 h12 l-10 22 l26 -32 h-12 l10 -12 Z', C.flame) + [40, 60, 150, 170, 190].map((x) => line(x, 50, x - 8, 70, '#D8E2EA', 1.5)).join('') + rect(0, 88, 250, 12, '#5A6B4E') + f;
    case 'fire-building':
      return sky('#3B3F4C', '#8A6E5C', id) + building(70, 80, 70, 96, '#6D6A6A', '#F4A261') + flames(100, 30, 1.2) + flames(130, 34, 0.9) + smoke(100, 4, 1.1) + truck(170, 96, 0.9, C.red, C.white) + f;
    case 'protest':
      return sky('#E3EAF0', '#F6F8FA', id) + crowd(96, 11, 8, 23) + [40, 120, 196].map((x, i) => line(x, 70, x, 34, C.ink, 2) + rect(x - 22, 18, 44, 18, [C.red, C.white, C.gold][i]!, `stroke="${C.ink}" stroke-width="1"`)).join('');
    case 'airliner':
      return sky('#9CC3DE', '#E2EEF6', id) + circle(212, 22, 12, '#FFE08A') + airliner(110, 50, 1.4, '#C8102E') + path('M20 80 Q 60 70 100 80 T 180 80 T 260 80 V100 H0 Z', '#B9D2E2') + f;
    case 'handshake':
      return sky('#E9EEF2', '#F7F9FA', id) + rect(0, 86, 250, 14, '#C9D3DB') + flag(30, 14, ['#16324F', '#E8EDF1'], 30, 20) + flag(190, 14, ['#7C2D12', '#E8EDF1'], 30, 20) + path('M60 70 L110 60 L125 66 L140 60 L190 70 L190 80 L140 74 L125 80 L110 74 L60 80 Z', C.skin) + rect(40, 66, 22, 16, '#1F3A5F') + rect(188, 66, 22, 16, '#4B5563') + f;
    case 'aid-trucks':
      return sky('#E8D7B8', '#F4EBDA', id) + rect(0, 80, 250, 20, '#D8C28F') + truck(20, 86, 1) + truck(110, 86, 1) + truck(200, 86, 0.7) + f;
    case 'snow':
      return sky('#B9C8D6', '#E8EEF4', id) + rect(0, 80, 250, 20, '#F5F8FB') + building(40, 50, 40, 82, '#8996A3') + poly('36,42 65,26 94,42', C.white) + Array.from({ length: 24 }, (_, i) => circle((i * 37) % 250, (i * 23) % 76, 2, C.white)).join('') + rect(130, 70, 60, 12, '#C0392B', `rx="4"`) + f;
    case 'chess': {
      let board = '';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) board += rect(65 + c * 15, 50 + r * 12, 15, 12, (r + c) % 2 ? '#7B5E43' : '#EAD7B7');
      return sky('#ECE7DD', '#F7F4EE', id) + board + path('M95 48 v-14 h-4 v-6 h12 v6 h-4 v14 Z', C.ink) + path('M140 48 v-12 q-6 -10 2 -16 q8 6 2 16 v12 Z', C.white, `stroke="${C.ink}"`) + f;
    }
    case 'mine':
      return sky('#E7D2B0', '#F3E6CF', id) + mountains(92, '#B68A5E') + path('M90 92 L120 50 L150 92 Z', '#8A6440') + rect(30, 70, 26, 22, '#D9C9A8') + rect(180, 66, 34, 26, '#A6977C') + truck(60, 96, 0.6, '#E0A526', '#E0A526') + flames(196, 64, 0.6) + smoke(190, 40, 0.6) + f;
    case 'trophy':
      return sky('#1F2F4F', '#3D5A80', id) + path('M100 20 h50 v20 q0 26 -25 30 q-25 -4 -25 -30 Z', C.gold) + rect(119, 70, 12, 12, C.gold) + rect(106, 82, 38, 8, '#A07D1C') + path('M100 26 q-18 0 -14 14 q4 10 16 10', 'none', `stroke="${C.gold}" stroke-width="4"`) + path('M150 26 q18 0 14 14 q-4 10 -16 10', 'none', `stroke="${C.gold}" stroke-width="4"`) + [30, 60, 190, 220].map((x, i) => circle(x, 20 + i * 12, 3, i % 2 ? C.red : C.white)).join('') + f;
    case 'ship-rescue':
      return sky('#90A9BE', '#C8D6E0', id) + sea(58) + `<g transform="rotate(-14 90 70)">${poly('40,60 140,60 130,76 50,76', '#8C6A4A')}</g>` + crowd(64, 4, 60, 18) + rect(170, 62, 50, 10, '#F28C28', `rx="4"`) + person(186, 64, 0.6, '#F28C28') + person(202, 64, 0.6, '#F28C28') + f;
    case 'drone-strike':
      return sky('#1D2A40', '#4A5F80', id) + building(30, 50, 50, 96, '#34425A', '#E8C66A') + building(150, 64, 62, 96, '#2B374D', '#E8C66A') + flames(175, 36, 0.9) + smoke(170, 12, 0.8) + poly('118,96 130,80 146,86 160,74 176,84 196,78 214,96', '#4A4F5A') + [128, 150, 172, 196].map((x, i) => rect(x, 84 + (i % 2) * 4, 10, 6, '#6B7079', `transform="rotate(${i * 17 - 20} ${x} 86)"`)).join('') + f;
    case 'plane-burning':
      return sky('#E9D3AE', '#F4E7CF', id) + rect(0, 74, 250, 26, '#B9A57F') + rect(0, 84, 250, 4, '#8E7C5C') + `<g transform="translate(40 70)">${path('M0 0 L130 0 Q150 0 156 -8 L150 -14 L20 -14 L4 -24 L-6 -24 L2 -8 Z', '#7D8690')}${poly('60,-12 30,-34 44,-34 92,-12', '#68717B')}${circle(40, 6, 5, C.ink)}${circle(120, 6, 5, C.ink)}</g>` + flames(110, 58, 1.2) + flames(150, 60, 0.9) + smoke(104, 26, 1.1) + f;
    case 'deadline':
      return sky('#DCE6EE', '#F4F7F9', id) + rect(0, 88, 250, 12, '#B8B0A0') + rect(20, 46, 140, 42, '#D9D2C3') + [30, 52, 74, 96, 118, 140].map((x) => rect(x, 50, 10, 34, '#BFB6A4')).join('') + rect(14, 40, 152, 8, '#C9C0AE') +
        circle(200, 50, 27, C.white, `stroke="${C.ink}" stroke-width="4"`) + line(200, 50, 200, 30, C.ink, 4) + line(200, 50, 197, 34, C.ink, 4) + circle(200, 50, 3, C.red) + f;
    case 'swim': {
      const lanes = [26, 44, 62, 80].map((y) => line(0, y, 250, y, '#F1F5F9', 2, 'stroke-dasharray="6 4"')).join('');
      return rect(0, 0, 250, 100, '#3FA7D6') + rect(0, 0, 250, 100, '#2C8FBF', 'opacity="0.35"') + lanes + `<g transform="translate(120 52)">${circle(0, 0, 6, C.skin)}${rect(-4, -7, 8, 4, C.red)}${path('M6 2 L40 4 L40 8 L6 6 Z', C.skin)}${path('M-6 -2 L-30 -14 L-28 -18 L-4 -6 Z', C.skin)}</g>` + `<text x="200" y="40" font-family="Bahnschrift" font-weight="700" font-size="20" fill="#fff" text-anchor="middle">WR</text>` + f;
    }
    case 'blackout':
      return sky('#0E1626', '#24314A', id) + building(20, 50, 56, 96, '#1A2436', '#2A3448') + building(80, 40, 70, 96, '#1E2A3E', '#2A3448') + building(130, 54, 48, 96, '#1A2436', '#2A3448') + building(190, 46, 62, 96, '#1E2A3E', '#2A3448') + path('M120 10 l-12 22 h12 l-10 22', 'none', `stroke="${C.flame}" stroke-width="3"`) + f;
  }
}
