// Flera skärmbilder i rad i samma session: node tools/fotoserie.cjs <serie.json>
// serie.json: [{ "namn": "bygg", "js": "SPEL.oppna('bygg')", "vanta": 600 }, …]. Första posten kan sätta upp läget.
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'foto');
const serie = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: +(process.env.BREDD || 390), height: +(process.env.HOJD || 844) }, deviceScaleFactor: +(process.env.DSF || 2) });
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/ERR_NAME_NOT_RESOLVED|Failed to load resource/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=${process.env.LANGX || 'sv'}&testkop=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 20000 });
  for(const s of serie){
    if(s.js) await p.evaluate(s.js).catch(e => fel.push(s.namn + ': ' + e.message));
    if(s.klick) for(const [x, y] of s.klick){ await p.mouse.click(x, y); await p.waitForTimeout(150); }
    await p.waitForTimeout(s.vanta || 500);
    if(s.namn) await p.screenshot({ path: path.join(UT, s.namn + '.png') });
  }
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
});
