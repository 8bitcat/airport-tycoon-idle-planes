// Genomspelning med riktiga tryck: guiden och sedan spel i MIN minuter (5): planen och disken trycks på, allt som går att köpa i Bygg köps. Skriver läget varje minut.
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
  const MIN = +(process.env.MIN || 5), t1 = Date.now(), logg = []; let minut = 0, nastaKop = 0;
  const ids = () => p.evaluate(() => SPEL.kn().map(k => k.id)), stang = async () => { const m = await p.evaluate(() => SPEL.T.modal); if(m){ if(!sett.has(m)){ sett.add(m); console.log('ruta', m, Math.round((Date.now() - t0) / 1000) + ' s'); await bild('s_' + m); } if(m === 'gava'){ console.log('gåvan hämtad', await tryck('tagava')); await p.waitForTimeout(300); } await p.evaluate(() => SPEL.stang()); } }, sett = new Set();
  while(Date.now() - t1 < MIN * 6e4){
    await stang();
    for(const id of ['incheck', 'plan0', 'plan1']) await tryck(id);
    if(Date.now() > nastaKop){ nastaKop = Date.now() + 12000; if(Date.now() - t1 > 15000 && await p.evaluate(() => SPEL.W.gavaIdag())) await p.evaluate(() => SPEL.oppna('gava')), await p.waitForTimeout(300), await stang();
      const r = await p.evaluate(() => { const r = SPEL.W.nastaRutt(), s = SPEL.S(); return r && s.niva >= r.niva ? [r.pris, s.mynt] : null; });   // rutten är nivåns mål: spara till den först
      if(r){ if(r[1] < r[0]) continue; await tryck('navkarta'); await p.waitForTimeout(400); if(await tryck('rutt')) logg.push(`${Math.round((Date.now() - t0) / 1000)}s rutt -${r[0]}`); await p.waitForTimeout(400); await stang(); }
      await tryck('navbygg'); await p.waitForTimeout(500);
      if(!sett.has('ids')){ sett.add('ids'); console.log('knappar i Bygg', (await ids()).join(' ')); }
      for(const id of (await ids()).filter(x => /^(b[a-z]|kab|stol|s_|ph)/.test(x || ''))){ const f = await p.evaluate(() => SPEL.S().mynt); if(await tryck(id)){ await p.waitForTimeout(150); const e = await p.evaluate(() => [SPEL.S().mynt, SPEL.T.modal]); if(e[0] < f - 5) logg.push(`${Math.round((Date.now() - t0) / 1000)}s ${id} -${Math.round(f - e[0])}`); if(e[1] !== 'bygg') break; } }
      await p.evaluate(() => SPEL.stang()); }
    if(Math.floor((Date.now() - t0) / 6e4) > minut){ minut++; console.log('min', minut, await p.evaluate(() => { const s = SPEL.S(); return `nivå ${s.niva} mynt ${Math.round(s.mynt)} takt ${Math.round(s.takt)} avg ${s.avg} res ${s.res} diskar ${s.diskar} stolar ${s.kabin} regel ${s.bal}`; })); }
    await p.waitForTimeout(500);
  }
  console.log('köp', logg.join(' · ')); await bild('s_slut');
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
});
