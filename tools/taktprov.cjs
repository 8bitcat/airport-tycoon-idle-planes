// Jämför takten: node tools/taktprov.cjs <spelmapp> — nivå 3-spelare, trycker på planen och incheckningen varje sekund i 90 s
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'spel'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=sv`);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.SPEL);
  await p.evaluate(() => { const s = SPEL.S(); Object.assign(s, { niva: 3, diskar: 2, kontroller: 1, gater: 3, klass: [0, 0, 0], mynt: 1000, ko: [[7, 0], [7, 1], [7, 2], [6, 2]], sessioner: 1 }); s.guide.klar = true; s.guide.steg = 9; s.dag.tagen = SPEL.W.dagId(); SPEL.W.spara(); });
  await p.reload(); await p.waitForFunction(() => window.SPEL); await p.evaluate(() => SPEL.stang());
  for(let i = 0; i < 90; i++){ await p.waitForTimeout(1000); await p.evaluate(() => { for(let g = 0; g < 3; g++) SPEL.W.tanka(g); SPEL.W.checkaIn('du'); }); }
  console.log(path.basename(path.dirname(ROT)), JSON.stringify(await p.evaluate(() => ({ avg: SPEL.S().avg, res: SPEL.S().res, mynt: Math.round(SPEL.S().mynt) }))));
  await b.close(); srv.close(); process.exit(0);
});
