// Tar bild av provarken: node tools/ark.cjs plan folk ikoner … → tools/out/ark-<vy>.png (alla vyer samtidigt)
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..');
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'text/javascript' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  await Promise.all(process.argv.slice(2).map(async v => { const p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); p.on('pageerror', e => console.log(v, String(e.stack))); await p.goto(`http://127.0.0.1:${srv.address().port}/tools/ark.html?vy=${v}`); await p.waitForFunction(() => document.title === 'klar', null, { timeout: 15000 }).catch(() => {}); await p.screenshot({ path: path.join(__dirname, 'out', `ark-${v}.png`) }); }));
  await b.close(); process.exit(0); });
