// Balansprovet: gamla sparfiler ger exakt samma priser, mål och bortapengar som i live-koden, och de nya rutorna fotas.
//   node tools/balansprov.cjs <mapp med live-koden (spel/)> <sparfil.json> [fler …]     bilder i tools/foto/balans-*.png
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const [live, ...filer] = process.argv.slice(2), NY = path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'foto');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = (rot) => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(rot, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(path.resolve(rot)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${s.address().port}/index.html`)); });
(async () => {
  fs.mkdirSync(UT, { recursive: true }); const fel = [], b = await PW.chromium.launch({ channel: 'msedge' });
  const oppna = async (url, spar, lang = 'sv') => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => fel.push(String(e.stack || e)));
    await c.addInitScript(([s]) => { if(s && !localStorage.getItem('idleplanes.spar')) localStorage.setItem('idleplanes.spar', s); }, [spar]); await p.goto(`${url}?notch=1&lang=${lang}`); await p.waitForFunction(() => window.SPEL); await p.waitForTimeout(1500); return p; };
  const U = { live: await server(path.resolve(live)), ny: await server(NY) };
  const ta = (p) => p.evaluate(async () => { const D = await import('./js/data.js'), { W, S, T } = SPEL, s = S(); return { bal: s.bal, borta: T.modal === 'valkommen' ? T.mdata.fick : null,
    lika: JSON.stringify({ niva: s.niva, bilj: s.biljetter, klass: s.klass, rutter: s.rutter, stn: s.stn, pers: s.pers, pynt: s.pynt, mal: D.NIVAER.map(n => n && n.mal), pris: [D.GATER, D.DISKAR, D.KONTROLLER, D.BANA, D.BANA_B, D.PLAN, D.RUTTER, D.STATIONER, D.PERSONAL, D.PYNTDATA], bm: W.biljettMult(null) }) }; });
  for(const f of filer) for(const kopt of [{}, { nattflyg: true, forstaklass: true }]){ const o = JSON.parse(fs.readFileSync(f, 'utf8')); o.sist = Date.now() - 20 * 3600e3; o.ager = kopt; o.turbo = 0; const r = {};
    for(const k of ['live', 'ny']){ const p = await oppna(U[k], JSON.stringify(o)); r[k] = await ta(p); if(k === 'ny' && f === filer[0] && !kopt.nattflyg) await p.screenshot({ path: path.join(UT, 'balans-valkommen.png') }); await p.context().close(); }
    const ok = r.live.lika === r.ny.lika && r.ny.borta >= r.live.borta && r.ny.borta <= r.live.borta * 1.001;   // den nya laddas några sekunder senare
    console.log(ok ? 'LIKA' : 'OLIKA', path.basename(f), JSON.stringify(kopt), 'regel', r.ny.bal, 'borta', r.live.borta, r.ny.borta); if(!ok) fel.push('olika: ' + f); }
  // de nya rutorna på en ny spelare (regel 2) på nivå 3
  const nyS = JSON.stringify({ v: 1, bal: 2, mynt: 900, biljetter: 40, niva: 3, diskar: 2, kontroller: 1, gater: 2, klass: [0, 0], kabin: [8, 3], ko: [[7, 0], [7, 1]], guide: { steg: 9, klar: true }, dag: { tagen: '2026-12-01', index: 4, svit: 4 }, sist: Date.now(), sessioner: 1, avg: 40, res: 240, takt: 300, rutter: ['solvik', 'norrhamn'] });
  for(const lang of (process.env.SPRAK || 'sv,de,fr,pl,tr,ms').split(',')){ const p = await oppna(U.ny, nyS, lang); const foto = async (n, m, d) => { await p.evaluate(([m, d]) => { SPEL.stang(); SPEL.oppna(m, d, m === 'butik' ? 'kop' : undefined); }, [m, d]); await p.waitForTimeout(250); await p.screenshot({ path: path.join(UT, `balans-${lang}-${n}.png`) }); };
    await foto('gate1', 'gate', { g: 0 }); await foto('gate2', 'gate', { g: 1 }); await foto('bygg', 'bygg'); await foto('gava', 'gava'); await foto('butik', 'butik'); await p.context().close(); }
  { const p = await oppna(U.ny, nyS); await p.evaluate(() => { SPEL.stang(); SPEL.oppna('gate', { g: 1 }); }); await p.waitForTimeout(250); const k = await p.evaluate(() => SPEL.kn().find(k => k.id === 'gkabin')); await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(200);
    const s = await p.evaluate(() => ({ kabin: SPEL.S().kabin, mynt: SPEL.S().mynt })); console.log('tryck på Finare stolar', JSON.stringify(s)); if(s.kabin[1] !== 4) fel.push('stolarna köptes inte'); }
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); process.exit(fel.length ? 1 : 0);
})();
