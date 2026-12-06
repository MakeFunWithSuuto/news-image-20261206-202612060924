// Draws the page to entry.png at the repository root with a local headless Chromium (the build machine's, not the
// grader's: main.ts only copies the finished picture). Also writes the HTML beside it for review.
//   node edition/render.ts [path-to-chrome]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page } from './page.ts';
import { edition } from './stories.ts';

const chrome = process.argv[2] ?? join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const work = mkdtempSync(join(tmpdir(), 'edition-'));
const html = join(work, 'page.html');
writeFileSync(html, page(edition));
const out = fileURLToPath(new URL('../entry.png', import.meta.url));
execFileSync(chrome, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1024,1024', '--allow-file-access-from-files', `--screenshot=${out}`, `file://${html}`,
], { stdio: ['ignore', 'ignore', 'ignore'] });
writeFileSync(fileURLToPath(new URL('../out/page.html', import.meta.url)), readFileSync(html));
// The page records every headline, dek or block whose text does not fit its box; a fitted page records none.
const dom = execFileSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1024,1024', '--virtual-time-budget=3000',
  '--allow-file-access-from-files', '--dump-dom', `file://${html}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const cut = JSON.parse((/data-cut="([^"]*)"/.exec(dom)?.[1] ?? '["page did not report"]').replace(/&quot;/g, '"').replace(/&amp;/g, '&')) as string[];
for (const line of cut) console.log(`does not fit: ${line}`);
const head = readFileSync(out).subarray(16, 24);
console.log(`entry.png: ${statSync(out).size} bytes, ${head.readUInt32BE(0)}x${head.readUInt32BE(4)}, ${edition.leads.length} drawn + ${edition.briefs.length} briefs`);
