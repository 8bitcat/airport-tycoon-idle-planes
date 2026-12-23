// Prov av självuppdateringen: node tools/uppdprov.cjs <paket.zip>
// 1. 1.0-spelet (459fb84, det Apple granskade) spelar en stund och sparar. 2. Paketet öppnas med samma sparfil i en låtsad
// iPhone-app: bygge 1 (nyheterna ska vara dolda) och 1.0.1 (nyheterna ska synas). Bilder i tools/out/uppd/.
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), UT = path.join(__dirname, 'out', 'uppd'), zip = path.resolve(process.argv[2]);
fs.rmSync(UT, { recursive: true, force: true }); fs.mkdirSync(path.join(UT, 'ny'), { recursive: true });
const PY = "import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])";
execFileSync('git', ['archive', '--format=zip', '-o', path.join(UT, 'g.zip'), '459fb84:app/www'], { cwd: ROT });
execFileSync('python', ['-I', '-c', PY, path.join(UT, 'g.zip'), path.join(UT, 'gammal')]); execFileSync('python', ['-I', '-c', PY, zip, path.join(UT, 'ny')]);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const server = (m) => new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(m, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(m) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ a.writeHead(404); return a.end(); }
  a.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); }).listen(0, '127.0.0.1', () => r(s)); });
(async () => {
  const LJUD = /AI_LJUD = true/.test(fs.readFileSync(path.join(UT, 'ny', 'js', 'config.js'), 'utf8')), ljud = fs.readdirSync(path.join(UT, 'ny'), { recursive: true }).filter(f => /\.(m4a|mp3|wav|ogg|aac)$/i.test(f)); const ljudhamtning = [];
  const fel = [], koll = (n, ok) => { console.log((ok ? '✓ ' : '✗ ') + n); if(!ok) fel.push(n); };
  const sg = await server(path.join(UT, 'gammal')), sn = await server(path.join(UT, 'ny')), b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const sida = async (srv, info, spar, q = '') => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage();
    p.on('request', r => { if(srv === sn && /\/audio\//.test(r.url())) ljudhamtning.push(r.url()); }); p.on('pageerror', e => fel.push(`${info?.version || 'webb'}: ${e.message}`)); await p.route(/8bitcat\.(io|github\.io)|github\.io/, r => r.fulfill({ status: 503, body: '' }));
    await p.addInitScript(([info, spar]) => { if(spar && !sessionStorage.x){ sessionStorage.x = 1; localStorage.setItem('idleplanes.spar', spar); }
      if(info) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { App: { getInfo: async () => info, addListener: async () => ({ remove(){} }) } } }; }, [info, spar]);
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=sv${q}`); await p.waitForFunction(() => window.SPEL, null, { timeout: 30000 }); return p; };
  const g = await sida(sg, null, null);
  const spar = await g.evaluate(async () => { const s = SPEL.S(); Object.assign(s, { niva: 8, diskar: 4, kontroller: 3, gater: 5, bana: 2, banaB: true, klass: [3, 2, 3, 2, 1], pers: { incheckare: 3, markpersonal: 3, vakter: 2, vardinnor: 2, piloter: 2 }, mynt: 781000, biljetter: 1865, rutter: ['solvik', 'norrhamn', 'kvarnby', 'lovo', 'palmvik', 'bergstad', 'isfjord'], sessioner: 5 });
    s.ager.forstaklass = true; s.guide.klar = true; s.guide.steg = 9; for(let i = 0; i < 900; i++) SPEL.W.uppdatera(0.1); SPEL.W.spara(); return localStorage.getItem('idleplanes.spar'); });
  await g.close(); const G = JSON.parse(spar);
  for(const [info, ny] of [[{ version: '1.0', build: '1' }, false], [{ version: '1.0.1', build: '6' }, true]]){
    const n = info.version, p = await sida(sn, info, spar); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => { const s = SPEL.S(); return { niva: s.niva, mynt: s.mynt, rutter: s.rutter.length, fk: s.ager.forstaklass, avg: s.avg }; });
    koll(`${n}: sparfilen följer med (nivå ${s.niva}, ${Math.round(s.mynt)} mynt, ${s.avg} flyg)`, s.niva === G.niva && s.mynt >= G.mynt - 1 && s.rutter === 7 && s.fk && s.avg >= G.avg);
    await p.evaluate(() => { SPEL.T.modal = null; SPEL.T.toast = null; }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(UT, `${n}-karta.png`) });
    await p.mouse.click(195, 500); await p.waitForTimeout(300);   // väcker ljudet
    const ids = async (m, flik) => { await p.evaluate(([m, f]) => { SPEL.oppna(m); if(f) SPEL.T.mflik = f; }, [m, flik]); await p.waitForTimeout(400); await p.screenshot({ path: path.join(UT, `${n}-${m}${flik || ''}.png`) });
      return (await p.evaluate(() => SPEL.kn())).map(k => k.id || ''); };
    koll(`${n}: Färgpaketet i butiken ${ny ? 'syns' : 'dolt'}`, (await ids('butik', 'kop')).includes('iapfargpaket') === ny);
    const f = await ids('butik', 'farger'); koll(`${n}: färgerna ur paketet ${ny ? 'syns' : 'dolda'}`, ny || !f.some(x => /^fk(midnatt|rosa|koppar)$/.test(x)));
    const m = await ids('meny'); koll(`${n}: Hangaren och delningsbilden ${ny ? 'syns' : 'dolda'}`, m.includes('mhangar') === ny && m.includes('mdelabild') === ny);
    const w = await p.evaluate(() => { SPEL.T.modal = null; const r = { vip: 0, tapp: 0, vader: SPEL.W.vader(), ev: !!SPEL.W.handelse(), nasta: !!SPEL.W.nastaFlygplats() }; for(let i = 0; i < 9000; i++){ SPEL.W.uppdatera(0.1); if(SPEL.V.folk.some(f => f.vip)) r.vip = 1; if(SPEL.V.vaskor.some(v => v.lage === 'tappad')) r.tapp = 1; } return r; });
    koll(`${n}: VIP, tappad väska och nästa flygplats ${ny ? 'finns' : 'dolda'} ${JSON.stringify(w)}`, ny ? w.vip && w.tapp && w.nasta : !w.vip && !w.tapp && !w.nasta && !w.ev && w.vader === 'klart');
    await p.waitForTimeout(500); const skylt = await p.evaluate(() => SPEL.S().niva); koll(`${n}: spelet rullar vidare (nivå ${skylt})`, skylt >= 8);
    await p.close();
  }
  koll(`ljud: ${ljud.length} ljudfiler i paketet, ${ljudhamtning.length} hämtningar (AI-ljudet ${LJUD ? 'på' : 'av'})`, LJUD || (!ljud.length && !ljudhamtning.length));
  await b.close(); sg.close(); sn.close(); console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
})();
