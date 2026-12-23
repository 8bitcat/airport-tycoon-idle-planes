// Släpp en ny spelversion till iPhone-appen som självuppdatering (inget nytt App Store-bygge):
//   node tools/slapp.mjs 1.0.1 "Vad som är nytt"
// Bara prova att paketet går att bygga, utan att publicera: node app/paket.mjs --prova 1.0.1
// 0. Stannar om appen inte är ute (READY_FOR_SALE), om en version väntar på granskning, om grenen inte är master eller
//    om något är ocommittat.
// 1. VERSION i spel/js/config.js.  2. app/paket.mjs bygger app/www och packar app-paket/airport-<version>.zip.
// 3. version.json i repots rot: {version, title, zip, sha256}. Appen (spel/js/appupdate.js) läser WEB + version.json,
//    hämtar paketet och byter vid nästa start.  4. commit, tagg v<version>, push (tools/push.sh) → GitHub Pages (~1 min).
// Ett nytt App Store-bygge behövs bara när något i app/ (Capacitor, tillägg, Info.plist, appikonen) ändrats.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [V, title = ''] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(V || '') || title.startsWith('--')) { console.log('använd: node tools/slapp.mjs 1.0.1 "Vad som är nytt"'); process.exit(1); }
const las = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const cfgF = path.join(ROOT, 'spel', 'js', 'config.js'), nu = fs.readFileSync(cfgF, 'utf8').match(/VERSION = '([^']+)'/)[1];
const tal = v => v.split('.').reduce((s, n) => s * 1000 + Number(n), 0);

const hinder = [];
if (tal(V) <= tal(nu)) hinder.push(`${V} är inte nyare än ${nu}`);
if (las('git', ['branch', '--show-current']).trim() !== 'master') hinder.push('grenen är inte master');
if (las('git', ['status', '--porcelain']).trim()) hinder.push('det finns ändringar som inte är committade');
const lagen = [...las(process.execPath, [path.join(ROOT, 'asc', 'asc-app.mjs'), 'laget']).matchAll(/^\s*version (\S+) ([A-Z_]+)/gm)].map(m => ({ v: m[1], s: m[2] }));
console.log('App Store:', lagen.map(l => `${l.v} ${l.s}`).join(', ') || 'inget svar');
if (!lagen.some(l => /^READY_FOR_(SALE|DISTRIBUTION)$/.test(l.s))) hinder.push('ingen version är ute i App Store än');
if (lagen.some(l => /^(WAITING_FOR_REVIEW|IN_REVIEW)$/.test(l.s))) hinder.push('en version väntar på Apples granskning');
if (hinder.length) { console.log('STOPP: ' + hinder.join('; ')); process.exit(1); }

fs.writeFileSync(cfgF, fs.readFileSync(cfgF, 'utf8').replace(/export const VERSION = '[^']*';/, `export const VERSION = '${V}';`));
const ut = las(process.execPath, [path.join(ROOT, 'app', 'paket.mjs')]);
process.stdout.write(ut);
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
git('add', '-A', 'spel', 'app', 'app-paket', 'version.json');
git('commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`);
git('tag', `v${V}`);
execFileSync('bash', [path.join(ROOT, 'tools', 'push.sh'), 'origin', 'HEAD', `v${V}`], { cwd: ROOT, stdio: 'inherit' });
console.log(`✓ ${V} släppt: Pages om ~1 min, appen hämtar det och byter vid nästa start`);
