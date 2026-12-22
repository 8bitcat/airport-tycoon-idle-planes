// Före- och efterbilder till omritningen: node tools/omritning.cjs <fore|efter> [regex på scennamn]
// Spelar spelet i 390×844 med fasta slumptal och sparar tools/out/omritning/<scen>-<fore|efter>.png. Skriver ut sidfel.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const SPEL = path.resolve(__dirname, '..', 'spel'), UT = path.join(__dirname, 'out', process.env.UTX || 'omritning');
const [lage = 'efter', re = '.'] = process.argv.slice(2), RE = new RegExp(re);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 900000);
function spar(o = {}) {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return Object.assign({ v: 1, mynt: 642500, biljetter: 1850, niva: 8, diskar: 4, kontroller: 3, gater: 5, bana: 2, banaB: true, klass: [3, 2, 3, 2, 1],
    stn: { cafe: 3, bagage: 2, taxfree: 2, restaurang: 1, lounge: 0 }, pers: { incheckare: 3, markpersonal: 3, vakter: 2, vardinnor: 2, piloter: 2 },
    pynt: ['bank', 'vaxt', 'tavla', 'fontan', 'modell'], rutter: ['solvik', 'norrhamn', 'kvarnby', 'lovo', 'palmvik', 'bergstad', 'isfjord'],
    farg: 'bla', farger: ['bla'], ager: {}, avg: 2400, res: 61000, handla: 0, guide: { steg: 9, klar: true }, dag: { tagen: idag, index: 4, svit: 5 },
    sist: nu, takt: 900, sessioner: 30, erbj: { startpaket: nu - 4e8, fk3: 1, fk5: 1 }, turbo: 0, dagar: [idag], forsta: { vip: 1, tappad: 1 }, tx: [], notisFragad: true,
    idag: { d: idag, res: 1240 }, skapad: nu - 9 * 864e5, varldKlar: false }, o);
}
const L1 = { mynt: 60, biljetter: 10, niva: 1, diskar: 2, kontroller: 0, gater: 1, bana: 0, banaB: false, klass: [0], stn: { cafe: 0, bagage: 0, taxfree: 0, restaurang: 0, lounge: 0 }, pers: { incheckare: 0, markpersonal: 0, vakter: 0, vardinnor: 0, piloter: 0 }, pynt: [null, null, null, null, null], rutter: [], takt: 20 };
const L3 = { ...L1, mynt: 2100, niva: 3, diskar: 3, kontroller: 1, gater: 2, bana: 1, klass: [1, 0], stn: { ...L1.stn, cafe: 1 }, pynt: ['bank', 'vaxt', null, null, null], rutter: ['solvik', 'norrhamn'], takt: 160 };
const L10 = { mynt: 5e7, niva: 10, gater: 6, bana: 3, klass: [4, 3, 4, 2, 4, 3], stn: { cafe: 5, bagage: 5, taxfree: 5, restaurang: 4, lounge: 3 }, pers: { incheckare: 4, markpersonal: 4, vakter: 4, vardinnor: 3, piloter: 3 }, farg: 'guld', farger: ['bla', 'guld'] };
const M = (namn, js, o) => ({ namn: 'meny-' + namn, o: o || {}, js, meny: 1 });
const SCENER = [
  { namn: 'guide', ny: 1 }, { namn: 'niva1', o: L1 }, { namn: 'niva3', o: L3 }, { namn: 'niva8-topp', o: {}, topp: 1 }, { namn: 'niva8', o: {} }, { namn: 'niva10-topp', o: L10, topp: 1 }, { namn: 'niva10', o: L10 },
  { namn: 'sno', o: { ...L3, fp: 1 }, q: '&vader=sno', topp: 1 }, { namn: 'oken', o: { fp: 2 }, topp: 1 }, { namn: 'palmo', o: { ...L10, fp: 3 }, topp: 1 },
  { namn: 'natt', o: {}, q: '&natt=1&vader=klart', topp: 1 }, { namn: 'regn', o: L3, q: '&vader=regn', topp: 1 },
  { namn: 'ko', o: L3, js: "SPEL.kn; document.title='x'; SPEL.T.koLage=true;" },
  M('bygg', "SPEL.oppna('bygg')"), M('bygg-tidig', "SPEL.oppna('bygg')", L3), M('personal', "SPEL.oppna('personal')"), M('karta', "SPEL.oppna('karta')"),
  M('butik', "SPEL.oppna('butik',null,'kop')"), M('butik-biljetter', "SPEL.oppna('butik',null,'biljetter')"), M('butik-farger', "SPEL.oppna('butik',null,'farger')"),
  M('meny', "SPEL.oppna('meny')"), M('sprak', "SPEL.oppna('sprak')"), M('fler', "SPEL.oppna('fler')"), M('kompisar', "SPEL.oppna('kompisar')"),
  M('gava', "SPEL.S().dag.tagen='';SPEL.oppna('gava')"), M('uppdrag', "SPEL.oppna('uppdrag')"), M('mal', "SPEL.oppna('mal')"),
  M('rontgen', "SPEL.oppna('rontgen',{saker:['bok','sko','kamera','nalle','klocka','sax'],mal:'sax',t0:SPEL.T.t,fel:['bok']})"),
  M('rontgen2', "SPEL.oppna('rontgen',{saker:['troja','flaska','kamera','nalle','sko','bok'],mal:'flaska',t0:SPEL.T.t,fel:[]})"),
  M('valkommen', "SPEL.oppna('valkommen',{borta:30600,fick:184000,miste:42000,tak:28800})"), M('startpaket', "SPEL.S().erbj.startpaket=Date.now();SPEL.oppna('erbj',{k:'startpaket'})"), M('forstaklass', "SPEL.oppna('erbj',{k:'forstaklass'})"),
  M('niva', "SPEL.oppna('niva',{niva:8})"), M('varldklar', "SPEL.oppna('varldKlar')", L10), M('beloning', "SPEL.oppna('belon',{ikon:'gava',titel:'Dag 5: gåvan hämtad!',text:'+300 mynt  ·  +30 biljetter'})"), M('notis', "SPEL.oppna('notis')"),
  M('gate', "SPEL.oppna('gate',{g:0})"), M('pynt', "SPEL.oppna('pynt',{plats:1})"), M('station', "SPEL.oppna('station',{id:'cafe'})"), M('hangar', "SPEL.oppna('hangar')"), M('dela', "SPEL.T.delaVantar=true"),
];
const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const fel = [], br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const ko = SCENER.filter((x) => RE.test(x.namn));
  const arbetare = async () => { for (let sc; (sc = ko.shift());) { let t = Date.now(); const T = [], tid = (n) => { if (process.env.TID) T.push(n + ' ' + (Date.now() - t)); t = Date.now(); };
    const pg = await br.newPage({ viewport: { width: +process.env.W || 390, height: +process.env.H || 844 }, deviceScaleFactor: 2 });
    pg.on('pageerror', (e) => fel.push(`${sc.namn}: ${e.stack || e}`)); pg.on('console', (m) => { if (m.type() === 'error' && !/503|404/.test(m.text())) fel.push(`${sc.namn}: ${m.text()}`); });
    await pg.route(/^https:/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript((s) => { let a = 7; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      Date.prototype.getHours = () => 12; localStorage.clear(); if (s) localStorage.setItem('idleplanes.spar', JSON.stringify(s)); }, sc.ny ? null : spar(sc.o));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${process.env.LANGX || 'sv'}&notch=1&testkop=1${sc.q || '&vader=klart'}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    tid('start'); await pg.waitForTimeout(500);
    if (!sc.ny) await pg.evaluate(() => { SPEL.stang(); const V = SPEL.V, n = SPEL.S().gater, vid = () => V.plan.filter((p) => p && ['ombord', 'service'].includes(p.lage)).length; for (let i = 0; i < 900; i++) SPEL.W.uppdatera(0.1); for (let i = 0; i < 3000 && vid() < Math.max(1, n - 1); i++) SPEL.W.uppdatera(0.1); SPEL.stang(); SPEL.T.toast = null; SPEL.T.konf = []; SPEL.T.myntFlyg = []; });
    tid('sim'); if (sc.topp) await pg.evaluate(() => { SPEL.T.cam = 0; });
    if (sc.js) await pg.evaluate(sc.js);
    await pg.waitForTimeout(sc.meny ? 350 : 500);
    await pg.evaluate(() => { SPEL.T.toast = null; });
    await pg.waitForTimeout(80);
    tid('vanta'); const fil = { path: path.join(UT, `${sc.namn}-${lage}.png`) }; await pg.screenshot(fil).catch(() => pg.waitForTimeout(300).then(() => pg.screenshot(fil)));
    tid('bild'); await pg.close(); tid('stang'); if (process.env.TID) console.log(T.join(' · ')); process.stdout.write(sc.namn + ' ');
  } };
  await Promise.all(Array.from({ length: +process.env.N || 5 }, arbetare));   // fem sidor samtidigt (N=3 när två skript körs på en gång)
  await br.close(); srv.close(); console.log(fel.length ? '\nFEL:\n' + [...new Set(fel)].join('\n') : '\ninga fel'); process.exit(fel.length ? 1 : 0);
});
