// Prov av incheckningen, bagaget och säkerhetskön: node tools/koprov.cjs
// En spelare på nivå 3 med säkerhetskontroll. Spelet går en stund, kön dras ut med fingret och bilder sparas i tools/foto/ko-*.png
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'foto');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e))); p.on("console", m => { if(m.type() === "error") fel.push(m.text()); }); p.on("response", r => { if(r.status() >= 400) fel.push("404 " + r.url()); });
  const url = `http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=${process.env.LANGX || 'sv'}`;
  await p.goto(url);
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload(); await p.waitForFunction(() => window.SPEL);
  await p.evaluate(() => { const s = SPEL.S(); Object.assign(s, { niva: 3, diskar: 2, kontroller: 1, gater: 3, klass: [0, 0, 0], mynt: 60000, ko: [[7, 0], [7, 1]], sessioner: 1 });
    s.guide.klar = true; s.guide.steg = 9; s.dag.tagen = SPEL.W.dagId(); SPEL.W.spara(); });
  await p.reload(); await p.waitForFunction(() => window.SPEL); await p.evaluate(() => SPEL.stang());
  const bild = (n, clip) => p.screenshot({ path: path.join(UT, 'ko-' + n + '.png'), clip });
  const lage = () => p.evaluate(() => ({ folk: SPEL.V.folk.length, koIn: SPEL.V.koIn.length, koKon: SPEL.V.koKon.length, platser: SPEL.W.koPlatser(), vaskor: SPEL.V.vaskor.map(b => b.lage).join(','), vagn: SPEL.V.vagn.lage, vagnLast: SPEL.V.vagn.last.length,
    vantarKo: SPEL.V.folk.filter(f => f.lage === 'vantarKo').length, avg: SPEL.S().avg, plan: SPEL.V.plan.map(q => q && q.lage).join(','), mynt: Math.round(SPEL.S().mynt) }));
  for(let i = 0; i < 8; i++){
    await p.waitForTimeout(4000);
    // tanka planen som en spelare gör
    for(let g = 0; g < 3; g++) await p.evaluate((g) => { for(let k = 0; k < 3; k++) SPEL.W.tanka(g); }, g);
    console.log('t' + (i + 1) * 4, JSON.stringify(await lage()));
    if(i === 3) await bild('spel');
    if(i === 5){ await bild('spel2'); }
  }
  // dra ut kön: tryck på kön, dra från slutet (7,1) åt vänster och ner
  const ko = await p.evaluate(() => SPEL.kn().find(k => k.id === 'ko'));
  if(!ko) fel.push('ingen tryckyta för kön');
  else {
    await p.mouse.click(ko.x + ko.w / 2, ko.y + ko.h / 2); await p.waitForTimeout(400);
    const ko2 = await p.evaluate(() => { const T = SPEL.T; return { lage: T.koLage, cam: T.cam }; });
    console.log('kö-läge', JSON.stringify(ko2));
    await bild('lage');
    const pt = await p.evaluate(() => SPEL.punkt(SPEL.R.KO.x0 + 7 * 12 + 6, SPEL.R.KO.y0 + 12 + 6));
    const cell = (c, r) => ({ x: pt.x + (c - 7) * 24, y: pt.y + (r - 1) * 24 });
    const vag = [[7, 1], [7, 2], [7, 3], [6, 3], [5, 3], [5, 2], [5, 1], [5, 0], [4, 0], [3, 0]];
    await p.mouse.move(cell(7, 1).x, cell(7, 1).y); await p.mouse.down();
    for(const [c, r] of vag.slice(1)){ const q = cell(c, r); await p.mouse.move(q.x, q.y, { steps: 4 }); await p.waitForTimeout(60); }
    await p.mouse.up(); await p.waitForTimeout(300);
    console.log('kön efter dragning', JSON.stringify(await p.evaluate(() => ({ ko: SPEL.S().ko, platser: SPEL.W.koPlatser(), mynt: Math.round(SPEL.S().mynt) }))));
    await bild('dragen');
    // dra tillbaka en ruta (fingret på rutan före slutet) och tryck på slutet
    await p.mouse.move(cell(3, 0).x, cell(3, 0).y); await p.mouse.down(); await p.mouse.move(cell(4, 0).x, cell(4, 0).y, { steps: 4 }); await p.mouse.up();
    console.log('efter tillbaka', JSON.stringify(await p.evaluate(() => SPEL.S().ko.length)));
    const klar = await p.evaluate(() => SPEL.kn().find(k => k.id === 'koklar'));
    await p.mouse.click(klar.x + klar.w / 2, klar.y + klar.h / 2); await p.waitForTimeout(300);
    console.log('kö-läge efter Klar', await p.evaluate(() => SPEL.T.koLage));
  }
  for(let i = 0; i < 6; i++){ await p.waitForTimeout(4000); for(let g = 0; g < 3; g++) await p.evaluate((g) => { for(let k = 0; k < 3; k++) SPEL.W.tanka(g); }, g); console.log('u' + (i + 1) * 4, JSON.stringify(await lage())); }
  await bild('efter');
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
});
