// Spelar guiden som en ny spelare med riktiga tryck (Playwright) och sparar en bild per steg i tools/foto/g<steg>.png
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'foto');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=${process.env.LANGX || 'sv'}&testnotis=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL);
  const steg = () => p.evaluate(() => SPEL.S().guide.klar ? 99 : SPEL.S().guide.steg);
  const tryck = async (id) => { const k = await p.evaluate((id) => SPEL.kn().find(k => k.id === id), id); if(!k) return false; await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); return true; };
  const bild = (n) => p.screenshot({ path: path.join(UT, n + '.png') });
  const t0 = Date.now(); let sista = -1, varv = 0;
  while(Date.now() - t0 < 120000){
    const s = await steg(); if(s === 99) break;
    if(s !== sista){ await p.waitForTimeout(400); await bild('g' + s); console.log('steg', s, Math.round((Date.now() - t0) / 1000) + ' s'); sista = s; }
    varv++;
    if(s === 0 || s === 3 || s === 7 || s === 8) await tryck('gnasta');
    else if(s === 1) await tryck('incheck');
    else if(s === 2) await tryck('plan0');
    else if(s === 4) await tryck('navbygg');
    else if(s === 5) await tryck('bdisk');
    else if(s === 6) await tryck('navkarta');
    await p.waitForTimeout(s === 1 || s === 2 ? 350 : 500);
  }
  await p.waitForTimeout(2200); await bild('g_klar');
  console.log('mynt', await p.evaluate(() => SPEL.S().mynt), 'diskar', await p.evaluate(() => SPEL.S().diskar));
  console.log('klar efter', Math.round((Date.now() - t0) / 1000), 's, steg', await steg(), 'modal', await p.evaluate(() => SPEL.T.modal));
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
});
