// node animations/render.mjs [name ...]           renders images/animations/<name>.mp4 and a poster
// node animations/render.mjs --stills <dir> <name> 3 8 12    saves single frames to check
import { createRequire } from 'node:module';
import { execFileSync, execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, BROWSERS = 3;
const POSTERS = { overview: 9, insights: 18.5, 'deal-matching': 11.5 };
const require = createRequire(import.meta.url);
let puppeteer;
try { puppeteer = require('puppeteer'); } // the Mintlify CLI already includes it
catch { puppeteer = require(path.join(execSync('npm root -g').toString().trim(), 'mintlify/node_modules/puppeteer')); }

const args = process.argv.slice(2);
// One browser per worker: tabs in the same browser take turns when capturing.
const browsers = [];
async function launch() { const b = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--allow-file-access-from-files'] }); browsers.push(b); return b; }
async function open(name) {
  const page = await (await launch()).newPage();
  page.on('pageerror', e => { throw e; });
  await page.setViewport({ width: 960, height: 540, deviceScaleFactor: 1.5 });
  await page.goto(pathToFileURL(path.join(here, 'index.html')).href + '?' + name);
  await page.waitForFunction('window.READY', { timeout: 15000 });
  if (!await page.evaluate("document.fonts.check('600 20px Sora') && [...document.fonts].some(f => f.family.includes('Sora') && f.status === 'loaded')")) throw new Error('Sora did not load');
  return page;
}
async function shot(page, t, file) { await page.evaluate(t => window.draw(t), t); await page.screenshot({ path: file, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') && { quality: 88 }), optimizeForSpeed: !file.endsWith('.jpg') }); }

async function render(name) {
  const out = path.join(here, '../images/animations'), dir = mkdtempSync(path.join(tmpdir(), 'frames-'));
  mkdirSync(out, { recursive: true });
  const pages = await Promise.all(Array.from({ length: BROWSERS }, () => open(name)));
  const total = Math.round(await pages[0].evaluate('window.DURATION') * FPS);
  await Promise.all(pages.map(async (page, k) => { for (let i = k; i < total; i += BROWSERS) await shot(page, i / FPS, path.join(dir, String(i).padStart(5, '0') + '.png')); }));
  await shot(pages[0], POSTERS[name], path.join(out, name + '.jpg'));
  if (readdirSync(dir).length !== total) throw new Error('Missing frames');
  const video = path.join(dir, name + '.mp4');
  execFileSync(encoder, [dir, video, String(FPS)], { stdio: 'inherit' });
  copyFileSync(video, path.join(out, name + '.mp4'));
  rmSync(dir, { recursive: true });
}
let encoder;
try {
  if (args[0] === '--stills') {
    const page = await open(args[2]);
    for (const t of args.slice(3)) await shot(page, Number(t), path.join(args[1], `${args[2]}-${t.padStart(5, '0')}.jpg`));
  } else {
    encoder = path.join(tmpdir(), 'hindsight-encode');
    execFileSync('swiftc', ['-O', path.join(here, 'encode.swift'), '-o', encoder]);
    await Promise.all((args.length ? args : Object.keys(POSTERS)).map(render));
  }
} catch (error) { console.error(error); process.exitCode = 1; }
await Promise.race([Promise.all(browsers.map(b => b.close())), new Promise(r => setTimeout(r, 5000))]);
process.exit(); // Chrome can leave a handle open after it closes
