// Snabbspelning: kör simuleringen i webbläsaren utan att vänta på klockan och skriver ut när varje nivå nås.
// node tools/balans.cjs [timmar] [tryck per sekund]
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel');
const [timmar = '3', tps = '1'] = process.argv.slice(2);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL);
  const ut = await p.evaluate(({ timmar, tps }) => {
    const { W, S } = window.SPEL; const D = {}; const logg = [];
    S().guide.klar = true; S().guide.steg = 9;
    const dt = 0.1, steg = timmar * 3600 / dt; let t = 0, tapp = 0;
    const kop = () => {
      const s = S(), mal = W.aktuellaMal().filter(m => !W.malKlart(m));
      const forsok = [];
      for(const m of mal){
        if(m.t === 'disk') forsok.push([W.prisDisk(), W.byggDisk]);
        if(m.t === 'kontroll') forsok.push([W.prisKontroll(), W.byggKontroll]);
        if(m.t === 'gate') forsok.push([W.prisGate(), W.byggGate]);
        if(m.t === 'station') forsok.push([W.prisStation(m.id), () => W.byggStation(m.id)]);
        if(m.t === 'bana') forsok.push([W.prisBana(), W.byggBana]);
        if(m.t === 'banaB') forsok.push([300000, W.byggBanaB]);
        if(m.t === 'rutt') forsok.push([0, () => W.oppnaRutt(m.id)]);
        if(m.t === 'plan') for(let g = 0; g < s.gater; g++) if((s.klass[g] || 0) < m.k) forsok.push([0, () => W.nyttPlanKlass(g, Math.min(W.maxKlass(), (s.klass[g] || 0) + 1))]);
      }
      for(const [, f] of forsok) if(f()) return true;
      // personal och annat: billigast först, högst 30 % av mynten
      const extra = [['incheckare', () => W.anstall('incheckare'), W.prisPersonal('incheckare')], ['markpersonal', () => W.anstall('markpersonal'), W.prisPersonal('markpersonal')],
        ['vakter', () => W.anstall('vakter'), W.prisPersonal('vakter')], ['vardinnor', () => W.anstall('vardinnor'), W.prisPersonal('vardinnor')], ['piloter', () => W.anstall('piloter'), W.prisPersonal('piloter')],
        ['disk', W.byggDisk, W.prisDisk()], ['gate', W.byggGate, W.prisGate()], ['kontroll', W.byggKontroll, W.prisKontroll()],
        ...Object.keys({ cafe: 1, bagage: 1, taxfree: 1, restaurang: 1, lounge: 1 }).map(id => [id, () => W.byggStation(id), W.prisStation(id)]),
        ...[0, 1, 2, 3, 4].map(i => ['pynt' + i, () => !s.pynt[i] && W.stallUt(i, ['bank', 'vaxt', 'tavla', 'fontan', 'modell'].filter(x => true).reverse().find(x => { try { return W.S.niva >= 1; } catch { return true; } }) ), 1e18])]
        .filter(x => x[2] != null).sort((a, b) => a[2] - b[2]);
      for(const [, f, pr] of extra) if(pr < s.mynt * 0.3 && f()) return true;
      return false;
    };
    let nivaT = { 1: 0 }, lastNiva = 1;
    for(let i = 0; i < steg; i++){
      W.uppdatera(dt); t += dt; tapp += dt * tps;
      while(tapp >= 1){ tapp -= 1; W.checkaIn('du'); W.skanna('du'); for(let g = 0; g < S().gater; g++) W.tanka(g); }
      if(i % 10 === 0) while(kop());
      if(S().niva !== lastNiva){ lastNiva = S().niva; nivaT[lastNiva] = Math.round(t / 60); }
      if(i % 6000 === 0) logg.push(`${Math.round(t / 60)} min: nv ${S().niva} mynt ${W.fmt(S().mynt)} avg ${S().avg} res ${S().res} gater ${S().gater} diskar ${S().diskar} kon ${S().kontroller} klass ${S().klass.join('')} pers ${JSON.stringify(S().pers)} folk ${window.SPEL.V.folk.length} ko ${window.SPEL.V.koIn.length}/${window.SPEL.V.koKon.length} mål ${W.aktuellaMal().map(m => W.malText(m) + ':' + W.malVarde(m).join('/')).join(' | ')}`);
    }
    return { nivaT, logg };
  }, { timmar: +timmar, tps: +tps });
  console.log('nivå → minut:', JSON.stringify(ut.nivaT));
  console.log(ut.logg.join('\n'));
  if(fel.length) console.log('FEL:\n' + fel.join('\n'));
  await b.close(); srv.close(); process.exit(0);
});
