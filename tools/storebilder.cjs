// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Bilderna: 1 hotellet fullt med gäster, 2 byggmenyn, 3 personalen, 4 dagens gåva, 5 välkommen tillbaka med intjäningen.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 440, h: 956 };   // × 3 = 1206×2622 / 1320×2868
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1200000);

// en spelare som kommit långt: fyra stjärnor, nästan alla rum på olika nivåer, restaurang, pool och spa, personal
function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const rum = {}; for (const [id, n] of Object.entries({ 101: 4, 102: 4, 201: 3, 202: 4, 203: 3, 301: 3, 302: 2, 401: 4, 402: 3, 501: 2, 502: 1 })) rum[id] = { niva: n };
  return { v: 1, mynt: 48250, dia: 85, stj: 4, rum, anl: { restaurang: { klar: true }, pool: { klar: true }, spa: { klar: true } },
    pers: { rec: 3, stad: 3, stadfart: 2, kock: 2, bo: 1 }, gaster: 412, nojda: 380, ager: {}, tema: {},
    guide: { steg: 9, klar: true }, dag: { senast: idag, index: 4, svit: 5, tagen: idag }, vip: { dag: idag }, sist: nu,
    takt: 0, sessioner: 30, erbj: { start: nu - 4e8, sedd: true }, turbo: 0, skapad: nu - 9 * 864e5, dagar: [idag], forsta: {}, tx: [],
    notisFragad: true, vipKlar: 3, gIdag: { d: idag, n: 46 } };
}

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|hotel\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); localStorage.setItem('idleplanes.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar());
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.T.modal = null; window.SPEL.T.mdata = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).find((k) => re.test(k.id || '')); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1500); await stang(); await pg.waitForTimeout(400);
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^navbutik$/); await pg.waitForTimeout(500);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    let n = 0; const bild = async (vanta) => { await pg.waitForTimeout(vanta); n++; await pg.screenshot({ path: path.join(mapp, `iphone69-${n}.png`) }); };
    // låt hotellet gå en stund så att bussen kommer, kön fylls och rummen får gäster
    await pg.waitForTimeout(14000); await stang();
    await bild(200);                                                          // 1 hotellet med gäster
    await tryck(/^navbygg$/); await bild(300); await stang(); await pg.waitForTimeout(300);        // 2 byggmenyn
    await tryck(/^navpersonal$/); await bild(300); await stang(); await pg.waitForTimeout(300);    // 3 personalen
    await ev(() => { window.SPEL.T.modal = 'gava'; window.SPEL.T.mscroll = 0; }); await bild(500); await stang();   // 4 dagens gåva
    await ev(() => { window.SPEL.T.modal = 'valkommen'; window.SPEL.T.mdata = { borta: 30600, fick: 18400, miste: 0, tak: 28800 }; }); await bild(600);   // 5 välkommen tillbaka
    console.log(`✓ ${lang}: ${n} bilder`);
    await pg.close();
  }
  await br.close(); srv.close();
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
