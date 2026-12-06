// Review aid: every scene at the crop the side tiles show it at (246 x 70), so a scene whose subject falls outside
// the crop shows here before it shows on the page.  node edition/sheet.ts && open out/sheet.png
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scene, type Scene } from './art.ts';

const kinds: Scene[] = ['tankers-burning', 'jet-down', 'ballot', 'marbles', 'ballot-island', 'f1-finish', 'forum', 'bus-crash', 'landslide',
  'memorial', 'virus-check', 'drill-ships', 'parliament', 'capitol', 'flood', 'quake', 'oil-price', 'court', 'missile-intercept', 'launch',
  'football', 'storm', 'fire-building', 'protest', 'airliner', 'handshake', 'aid-trucks', 'snow', 'chess', 'mine', 'trophy', 'ship-rescue',
  'drone-strike', 'blackout', 'plane-burning', 'deadline', 'swim'];
const cells = kinds.map((k, i) => `<figure><svg viewBox="0 0 250 100" preserveAspectRatio="xMidYMid slice" width="246" height="70">${scene(k, String(i))}</svg><figcaption>${k}</figcaption></figure>`).join('');
const html = fileURLToPath(new URL('../out/sheet.html', import.meta.url));
writeFileSync(html, `<html><body style="margin:6px;display:grid;grid-template-columns:repeat(4,250px);gap:6px;font:12px sans-serif">${cells}</body></html>`);
const chrome = join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
execFileSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1024,1000', `--screenshot=${fileURLToPath(new URL('../out/sheet.png', import.meta.url))}`, `file://${html}`], { stdio: 'ignore' });
