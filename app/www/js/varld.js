// Flygplatsens tillstånd och simulering. S = sparfilen, V = det som bara finns medan spelet körs.
// Resenärerna går gatan → incheckningskön → disken (väskan på bandet) → säkerhetskön → kontrollen → (en butik) → sin gate → ombord.
// Väskorna: disken → bandet bakom diskarna → luckan → utloppet på plattan → bagagevagnen → sitt plan.
// Planen: landar på banan → taxar till gaten → avstigning → tankning och lastning → ombordstigning → taxar ut → lyfter.
// Koordinater i bildpunkter på kartan (ritning.js KARTA). Händelser till skärmen går genom pa(namn, data).
import { T as tr } from './i18n.js';
import * as D from './data.js';
import { KARTA as K, gateX, diskX, kontrollX, BUTIK, PLANMATT, BAND, UTLOPP, VAGN, KO, koMitt } from './ritning.js';
import { NYCKEL } from './config.js';
import * as B from './balans.js';
import { nyheter } from './nytt.js';
import { nyResenar, personal, GULDVASKA } from './folk.js';

export const NU = () => Date.now();
export const dagId = (t = NU()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const veckaNr = (t = NU()) => Math.floor((t / 864e5 + 3) / 7);
const LAGER = NYCKEL + '.spar';

// ---------- händelser till skärmen ----------
const lyss = [];
export const nar = (fn) => lyss.push(fn);
const pa = (n, d) => { for(const f of lyss) try { f(n, d); } catch(e){ console.error(e); } };

// ================= sparfilen =================
function ny(){
  return { v: 1, mynt: 20, biljetter: 20, niva: 1, diskar: 1, kontroller: 0, gater: 1, bana: 0, banaB: false,
    stn: { cafe: 0, bagage: 0, taxfree: 0, restaurang: 0, lounge: 0 }, pers: { incheckare: 0, markpersonal: 0, vakter: 0, vardinnor: 0, piloter: 0 },
    klass: [0], pynt: [null, null, null, null, null], rutter: [], farg: 'bla', farger: ['bla'], ager: {},
    avg: 0, res: 0, handla: 0, guide: { steg: 0, klar: false }, dag: { tagen: '', index: 0, svit: 0 },
    uppdrag: { dag: '', lista: [], bonus: false }, charter: '', sist: NU(), takt: 0, sessioner: 0, erbj: {}, turbo: 0,
    dagar: [], forsta: {}, tx: [], notisFragad: false, idag: { d: '', res: 0 }, skapad: NU(), varldKlar: false, ko: [], fp: 0, bal: B.REGEL, kabin: [] };
}
export let S = ny();
B.anvand(S.bal);
export function ladda(){
  let s = null; try { s = JSON.parse(localStorage.getItem(LAGER) || 'null'); } catch { /* trasig */ }
  const forsta = !s;
  const bas = ny();
  S = Object.assign(bas, s || {});
  if(s && !s.bal) S.bal = s.guide?.klar ? 1 : B.REGEL;   // den som redan spelade behåller sina priser, mål och bortapengar
  if(!Array.isArray(S.kabin)) S.kabin = [];
  B.anvand(S.bal);
  for(const k of ['stn', 'pers', 'guide', 'dag', 'uppdrag', 'idag', 'erbj', 'forsta', 'ager']) S[k] = Object.assign(ny()[k], S[k] || {});
  while(S.klass.length < S.gater) S.klass.push(0);
  if(!Array.isArray(S.ko)) S.ko = [];
  if(S.kontroller > 0 && S.ko.length < 2) S.ko = KO_START.map(x => x.slice());
  if(S.ager.helabolaget){ S.ager.fargpaket = true; for(const f of D.FARGVAL) if(f.kop && !S.farger.includes(f.id)) S.farger.push(f.id); }   // Hela flygbolaget = alla köpfärger, även nya (p7)
  return forsta;
}
// Flytta till nästa flygplats (s2): framstegen nollas, köp, färger, biljetter och dagliga saker följer med
export const nastaFlygplats = () => !nyheter() ? null : D.FLYGPLATSER[(S.fp || 0) + 1] || null;
export function flyttaFlygplats(){
  if(!S.varldKlar || !nastaFlygplats()) return false;
  const behall = ['biljetter', 'ager', 'farger', 'farg', 'guide', 'dag', 'uppdrag', 'sessioner', 'dagar', 'forsta', 'tx', 'notisFragad', 'skapad', 'erbj', 'turbo', 'charter', 'ev', 'vk', 'modell', 'bal'];
  const n = ny(); for(const k of behall) n[k] = S[k]; n.fp = (S.fp || 0) + 1; n.mynt = 200;
  if(n.ager.startpaket) n.klass = [0];
  S = n; spara(); pa('stat', 'ny_flygplats'); return true;
}
export function spara(){ S.sist = NU(); try { localStorage.setItem(LAGER, JSON.stringify(S)); } catch { /* fullt */ } }
export function nollstall(){ S = ny(); B.anvand(S.bal); spara(); }

// ================= körtid =================
export const V = { t: 0, folk: [], plan: [], bilar: [], koIn: [], koKon: [], disk: [], kon: [], extra: null,
  bana: { A: null, B: null }, vaskor: [], vagn: { x: VAGN.hem, dir: 2, lage: 'hemma', last: [], gater: [], t: 0 }, koFullT: -99, koVant: [], spawnT: 1.2, flyt: [], tjanatMin: [], lastTakt: 0, startTid: NU(), sparT: 0, nyLayout: 0, guideFolk: 0 };
let nid = 1;

// ================= uträkningar =================
export const plats = (k) => D.PLAN[k];
export const harLounge = () => S.stn.lounge > 0;
export const modellKlass = () => S.modell ?? Math.max(0, ...S.klass.slice(0, S.gater));   // planet i loungens modell (s7)
export const pyntBonus = () => S.pynt.reduce((a, p) => a + (p ? D.PYNTDATA[p].bonus : 0), 0) / 100;
export const forstaKlass = () => !!(S.ager.forstaklass || S.ager.helabolaget);
export const nattflyg = () => !!(S.ager.nattflyg || S.ager.helabolaget);
export const turbo = () => S.turbo > NU();
// Händelsen Veckans resmål (s6): måndag–onsdag, skicka HANDELSE_MAL flyg till veckans resmål och vinn färgen Solnedgång
export function handelse(){
  if(!nyheter() || !S.guide.klar || !S.rutter.length) return null;
  const dag = Math.floor(NU() / 864e5 + 3) % 7; if(dag > 2) return null;
  const v = veckaNr(); if(!S.ev || S.ev.v !== v) S.ev = { v, n: 0, klar: false, sagt: false };
  const slut = (Math.floor(NU() / 864e5 + 3) - dag + 3 - 3) * 864e5;
  return { rutt: veckansRutt(), n: S.ev.n, mal: D.HANDELSE_MAL, klar: S.ev.klar, kvar: (slut - NU()) / 1000 };
}
export const veckansRutt = () => { const o = S.rutter; return o.length ? o[veckaNr() % o.length] : null; };
export function biljettMult(rutt){
  let m = 1 + D.RUTT_BONUS * S.rutter.length + pyntBonus() + 0.08 * S.pers.vardinnor + (harLounge() ? D.STATIONER.lounge.per * S.stn.lounge / 100 : 0);
  if(rutt && rutt === veckansRutt()) m *= 1.5;
  if(forstaKlass()) m *= 2;
  if(turbo()) m *= 2;
  m *= 1 + D.FP_BONUS * (S.fp || 0);   // bonus från flygplatserna man klarat (s2)
  return m;
}
// Natt och väder (rapporten s4): natten följer klockan, vädret byts varannan timme. Regn och snö gör flygen 10 % långsammare.
const VQ = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export function natt(){ if(!nyheter()) return 0; if(VQ.has('natt')) return +VQ.get('natt') || 1; const h = new Date().getHours(); return h >= 21 || h < 6 ? 1 : h >= 19 || h < 7 ? 0.5 : 0; }
export function vader(){
  if(!nyheter()) return 'klart';
  if(VQ.has('vader')) return VQ.get('vader');
  const k = Math.floor(NU() / 7200e3), r = Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1, m = new Date().getMonth();
  const fp = D.FLYGPLATSER[S.fp || 0]?.mark, vinter = m >= 10 || m <= 2 || fp === 'sno';
  if(fp === 'sand') return 'klart';
  if(r < 0.12) return vinter ? 'sno' : 'regn';
  if(r < 0.22) return fp === 'sno' ? 'sno' : 'regn';
  return 'klart';
}
// Finare stolar vid gaten: varje steg höjer biljettpriset för gatens plan, och ett större plan ger plats för fler steg
export const kabinMult = (g) => 1 + B.KABIN.bonus * (S.kabin[g] || 0);
export const kabinMax = (g) => B.KABIN.perKlass * ((S.klass[g] || 0) + 1);
export const prisKabin = (g) => (S.kabin[g] || 0) >= kabinMax(g) ? null : B.KABIN.pris[S.kabin[g] || 0];
export const flygTid = (k) => D.PLAN[k].flyg * (1 - 0.15 * S.pers.piloter) * (vader() === 'klart' ? 1 : 1.1);
export const maxKlass = () => { let m = 0; D.PLAN.forEach((p, i) => { if(S.niva >= p.niva && S.bana >= p.bana) m = i; }); return m; };
export const antalPlan = (k, a) => S.klass.slice(0, S.gater).filter(x => x >= k).length;
export function nastaRutt(){ return D.RUTTER.find(r => !S.rutter.includes(r.id)) || null; }
export function malVarde(m){
  switch(m.t){
    case 'avg': return [S.avg, m.n];
    case 'res': return [S.res, m.n];
    case 'disk': return [S.diskar, m.n];
    case 'kontroll': return [S.kontroller, m.n];
    case 'gate': return [S.gater, m.n];
    case 'station': return [Math.min(m.n, S.stn[m.id] | 0), m.n];
    case 'bana': return [Math.min(S.bana, m.n), m.n];
    case 'banaB': return [S.banaB ? 1 : 0, 1];
    case 'rutt': return [S.rutter.includes(m.id) ? 1 : 0, 1];
    case 'plan': return [Math.min(antalPlan(m.k), m.a), m.a];
  }
  return [0, 1];
}
// vad nivåns byggmål kostar tillsammans (p3): det som fattas, i mynt
export function malKostnad(){
  let sum = 0;
  for(const m of aktuellaMal()){ const [v, n] = malVarde(m); if(v >= n) continue;
    if(m.t === 'disk') for(let i = S.diskar; i < m.n; i++) sum += D.DISKAR[i]?.pris || 0;
    else if(m.t === 'kontroll') for(let i = S.kontroller; i < m.n; i++) sum += D.KONTROLLER[i]?.pris || 0;
    else if(m.t === 'gate') for(let i = S.gater; i < m.n; i++) sum += D.GATER[i]?.pris || 0;
    else if(m.t === 'station') for(let i = S.stn[m.id] | 0; i < m.n; i++) sum += D.STATIONER[m.id].pris[i] || 0;
    else if(m.t === 'bana') for(let i = S.bana + 1; i <= m.n; i++) sum += D.BANA[i]?.pris || 0;
    else if(m.t === 'banaB') sum += D.BANA_B.pris;
    else if(m.t === 'rutt') sum += D.RUTTER.find(r => r.id === m.id)?.pris || 0;
    else if(m.t === 'plan') sum += (n - v) * (D.PLAN[m.k]?.pris || 0);
  }
  return sum;
}
export const malKlart = (m) => { const [v, n] = malVarde(m); return v >= n; };
export const aktuellaMal = () => (D.NIVAER[S.niva] || {}).mal || [];
export function malText(m){
  const nm = (p) => tr(p);
  switch(m.t){
    case 'avg': return tr(['Send off {0} flights', 'Skicka iväg {0} flyg'], m.n);
    case 'res': return tr(['Fly {0} travellers', 'Flyg {0} resenärer'], fmt(m.n));
    case 'disk': return tr(['{0} check-in desks', '{0} incheckningsdiskar'], m.n);
    case 'kontroll': return m.n === 1 ? tr(['Build the security check', 'Bygg säkerhetskontrollen']) : tr(['{0} security lanes', '{0} säkerhetskontroller'], m.n);
    case 'gate': return tr(['{0} gates', '{0} gater'], m.n);
    case 'station': return m.n > 1 ? tr(['{0} at level {1}', '{0} i nivå {1}'], nm(D.STATIONER[m.id].namn), m.n) : tr(['Build: {0}', 'Bygg: {0}'], nm(D.STATIONER[m.id].namn));
    case 'bana': return tr(['Build: {0}', 'Bygg: {0}'], nm(D.BANA[m.n].namn));
    case 'banaB': return tr(['Build: {0}', 'Bygg: {0}'], nm(D.BANA_B.namn));
    case 'rutt': return tr(['Open the route to {0}', 'Öppna rutten till {0}'], nm(D.RUTTER.find(r => r.id === m.id).namn));
    case 'plan': return m.a === 1 ? tr(['A {0}', 'Ett {0}'], nm(D.PLAN[m.k].typ)) : tr(['{0} planes: {1} or bigger', '{0} plan: {1} eller större'], m.a, nm(D.PLAN[m.k].namn));
  }
  return '';
}
export const malIkon = (m) => ({ avg: 'plan', res: 'vaska', disk: 'disk', kontroll: 'skanner', gate: 'gate', station: D.STATIONER[m.id]?.ikon, bana: 'bana', banaB: 'bana', rutt: 'karta', plan: 'plan' })[m.t] || 'stjarna';
export function fmt(n){
  n = Math.floor(n);
  if(n < 10000) return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const e = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']].find(([v]) => n >= v);
  const x = n / e[0]; return (x < 100 ? x.toFixed(1).replace(/\.0$/, '') : Math.floor(x)) + e[1];
}
export const tidText = (s) => { s = Math.max(0, Math.ceil(s)); if(s < 60) return s + ' s'; const m = Math.ceil(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
export const speldagar = () => S.dagar.length;
// veckans siffror till delningsbilden (s8); veckan börjar på måndag
export function vecka(){ const id = Math.floor((Math.floor(NU() / 864e5) + 3) / 7); if(!S.vk || S.vk.id !== id) S.vk = { id, avg: 0, res: 0, mynt: 0 }; return S.vk; }
function tjana(m, x, y){
  m = Math.round(m); S.mynt += m; if(m > 0) vecka().mynt += m; V.tjanatMin.push([NU(), m]);
  if(S.uppdrag.dag === dagId()) uppdragSteg('tjana', m);
  if(x != null) V.flyt.push({ x, y, text: '+' + fmt(m), ikon: 'mynt', t: V.t });
}

// ================= dagens uppdrag =================
export function uppdragIdag(){
  const d = dagId();
  if(S.uppdrag.dag !== d){
    let fro = 0; for(const c of d) fro = (fro * 31 + c.charCodeAt(0)) | 0;
    const pool = D.UPPDRAG.slice(), lista = [];
    for(let i = 0; i < 3; i++){ const j = Math.abs(fro + i * 7919) % pool.length; const u = pool.splice(j, 1)[0]; const skala = u.t === 'bygg' ? 1 : u.t === 'tank' || u.t === 'incheck' ? 1 + (S.niva - 1) * 0.15 : 1 + (S.niva - 1) * 0.6;
      lista.push({ t: u.t, n: Math.max(1, Math.round(u.n * skala)), b: u.b, v: 0, tagen: false }); }
    S.uppdrag = { dag: d, lista, bonus: false };
  }
  return S.uppdrag.lista;
}
export function uppdragSteg(t, n = 1){
  for(const u of uppdragIdag()) if(u.t === t && !u.tagen && u.v < u.n){ u.v = Math.min(u.n, u.v + n); if(u.v >= u.n) pa('uppdragKlart', u); }
}
export const uppdragText = (u) => tr(D.UPPDRAG.find(x => x.t === u.t).text, fmt(u.n));
export function taUppdrag(i){
  const u = uppdragIdag()[i]; if(!u || u.tagen || u.v < u.n) return false;
  u.tagen = true; S.biljetter += u.b;
  if(!S.uppdrag.bonus && S.uppdrag.lista.every(x => x.tagen)){ S.uppdrag.bonus = true; S.biljetter += 25; pa('uppdragBonus'); }
  spara(); return true;
}
export const uppdragVantar = () => uppdragIdag().some(u => u.v >= u.n && !u.tagen);

// ================= resenärerna =================
const utseende = (charter) => nyResenar(charter);
export const LOOK = {
  gate: personal('vard', 2, 1),
  du: personal('pilot', 2, 2),         // flygledaren Siv i menyerna ritas med folk.siv(), på kartan som pilot
  incheck: personal('incheck', 1, 1), vakt: personal('vakt', 3, 2), mark: personal('mark', 0, 0),
  vard: personal('vard', 4, 3), pilot: personal('pilot', 1, 4), cafe: personal('cafe', 2, 5),
};
const koInPos = (i) => i < 8 ? [100 - 11 * i, 284] : [23 + 11 * (i - 8), 292];
// plats i i säkerhetskön: två per ruta, den främre närmast kontrollerna. [x, y, dir]
export function koPlats(i){
  const ko = S.ko, t = Math.min(i >> 1, ko.length - 1), [x, y] = koMitt(ko[t]);
  const [fx, fy] = t === 0 ? [x, y - 12] : koMitt(ko[t - 1]), dx = Math.sign(fx - x), dy = Math.sign(fy - y), o = i & 1 ? -3 : 3;
  return [x + dx * o, y + dy * o, dy < 0 ? 1 : dx < 0 ? 2 : dx > 0 ? 3 : 0];
}
export const koPlatser = () => 2 * S.ko.length;
const kanKo = () => V.koKon.length < koPlatser();
const vantPos = (g, j) => [gateX(g) - 9 + (j % 4) * 6, 155 + (j >> 2) * 7];
function ny_fig(x, y, o){ const f = Object.assign({ id: nid++, x, y, mal: [], lage: 'in', dir: 2, gar: false, t0: V.t, fart: 24, vant: 0 }, o); V.folk.push(f); return f; }
const fig = (id) => V.folk.find(f => f.id === id);
// efterfrågan: platser som saknar resenär, per gate
function behov(g){
  const p = V.plan[g]; if(!p || p.lage === 'taxiUt' || p.lage === 'startar') return 0;
  const har = V.folk.filter(f => f.gate === g && f.lage !== 'ankomst').length + p.ombord;
  return D.PLAN[p.klass].figurer - har;
}
function valjGate(){
  let bast = -1, b = 0;
  for(let g = 0; g < S.gater; g++){ const n = behov(g); if(n > b){ b = n; bast = g; } }
  return bast;
}
function nyttFordon(antal){
  const bus = antal >= 3;
  V.bilar.push({ typ: bus ? 'buss' : 'taxi', x: 210, y: K.GATA + 15, lage: 'kommer', antal, t: V.t });
  if(bus) pa('ljud', 'vaska');
}
function stigAv(bil){
  for(let i = 0; i < bil.antal; i++){
    const g = valjGate(); if(g < 0) break;
    const p = V.plan[g], vikt = D.PLAN[p.klass].pax / D.PLAN[p.klass].figurer;
    const f = ny_fig(bil.x - 4 + i * 3, K.GATA + 10, { gate: g, vikt, look: utseende(p.charter), charter: !!p.charter, vant: i * 0.35 });
    // VIP med guldväska (s5): ×5 om den checkas in inom 25 s från bussen
    if(nyheter() && S.guide.klar && !p.charter && S.niva >= 2 && Math.random() < 0.05 && !V.folk.some(x => x.vip && !x.vipKlar)){ f.vip = true; f.look = { ...f.look, vaska: GULDVASKA, hatt: 2 }; pa('vip', f); }
    f.mal = [[96, K.V3 + 6], [96, K.V3 - 4]];
    f.lage = 'tillKo';
    if(!S.guide.klar) V.guideFolk++;
  }
}
function stallIKo(f){ V.koIn.push(f.id); f.lage = 'koIn'; ordnaKoIn(); }
function ordnaKoIn(){ V.koIn.forEach((id, i) => { const f = fig(id); if(f){ const [x, y] = koInPos(i); f.mal = [[x, y]]; } }); }
// de som inte får plats i säkerhetskön står i rad efter köns slut (rapporten u5/a4), inte i en klunga vid diskarna
export function koVantPos(k){
  const ko = S.ko, [lx, ly] = koMitt(ko[ko.length - 1]), [px, py] = ko.length > 1 ? koMitt(ko[ko.length - 2]) : [lx, ly - 12];
  let dx = Math.sign(lx - px), dy = Math.sign(ly - py), x = lx + dx * (9 + 6 * k), y = ly + dy * (9 + 6 * k);
  if(x < 6 || x > 186){ x = Math.max(6, Math.min(186, x)); y = ly + 9 + 6 * k; }
  return [x, Math.min(300, y)];
}
function ordnaKoVant(){ V.koVant = V.koVant.filter(id => { const f = fig(id); return f && f.lage === 'vantarKo'; }); V.koVant.forEach((id, k) => { const f = fig(id); const [x, y] = koVantPos(k); f.mal = [[x, y]]; }); }
function ordnaKoKon(){ V.koKon.forEach((id, i) => { const f = fig(id); if(f){ const [x, y, d] = koPlats(i); f.mal = [[x, y]]; f.kodir = d; } }); }
const framme = (f) => !f.mal.length;
// incheckningen sköts av personalen vid varje disk; resenärerna ställer sig själva. av = 'du' skyndar på dem som står vid diskarna
export const incheckTid = () => S.guide.klar ? D.INCHECK_TAKT[S.pers.incheckare] ?? 4 : 2;   // guiden: första biljettpengarna inom 30 s
export function checkaIn(av = 'personal'){
  if(av === 'du'){
    let n = 0; for(let i = 0; i < S.diskar; i++){ const x = V.disk[i]; if(x?.fig && x.tid > 0.3){ x.tid = Math.max(0.3, x.tid - 1); n++; } }
    if(n) pa('ljud', 'stampel'); return n > 0;
  }
  if(!V.koIn.length) return false;
  const f = fig(V.koIn[0]); if(!f || !framme(f)) return false;
  let d = -1; for(let i = 0; i < S.diskar; i++) if(!V.disk[i]?.fig){ d = i; break; }
  if(d < 0) return false;
  V.koIn.shift(); ordnaKoIn();
  V.disk[d] = { fig: f.id, tid: incheckTid() };
  f.lage = 'tillDisk'; f.disk = d; f.mal = [[f.x, 270], [diskX(d), 270]];
  return true;
}
// klar vid disken: väskan åker upp på bandet, resenären går till säkerhetskön (eller väntar vid disken om kön är full)
function incheckad(f, i){
  if(f.look.vaska >= 0){
    const b = { id: nid++, agare: f.id, farg: f.look.vaska, gate: f.gate, x: f.x + 4, y: f.y - 4, z: 0 };
    hopp(b, diskX(i) + 4, BAND.y, 0.45, 'band'); V.vaskor.push(b);
    f.look = { ...f.look, vaska: -1 };
  }
  uppdragSteg('incheck');
  if(f.vip && !f.vipKlar){ f.vipKlar = true; if(V.t - f.t0 <= 25){ const pd = D.PLAN[S.klass[f.gate] || 0]; tjana(pd.biljett * biljettMult(null) * 5, f.x, f.y - 20); pa('ljud', 'kassa'); pa('stat', 'vip_ratt'); } }
  if(!S.forsta.incheck){ S.forsta.incheck = 1; pa('stat', 'forsta_incheckning'); }
  if(S.kontroller <= 0){ V.disk[i] = null; f.disk = null; f.lage = 'tillLounge'; f.mal = [[96, 214], [96, 186]]; return; }
  if(kanKo()){ V.disk[i] = null; tillKoKon(f); }
  else { f.lage = 'vantarKo'; f.dir = 2; V.koVant.push(f.id); ordnaKoVant(); if(V.t - V.koFullT > 25){ V.koFullT = V.t; pa('koFull'); } }
}
function tillKoKon(f){ f.disk = null; V.koKon.push(f.id); f.lage = 'koKon'; ordnaKoKon(); }
export function skanna(av = 'du'){
  let n = 0;
  for(let i = 0; i < S.kontroller; i++){ const k = V.kon[i]; if(k?.fig && k.tid > 0.3){ k.tid = 0.25; n++; } }
  if(av === 'du'){ if(n){ pa('ljud', 'skanner'); } else pa('tom', 'kontroll'); }
  return n > 0;
}
function tillLounge(f){
  // en butik på vägen? (öppna butiker, 40 % chans)
  const oppna = Object.keys(BUTIK).filter(k => S.stn[k] > 0 && k !== 'lounge');
  if(S.stn.lounge > 0 && f.charter) oppna.push('lounge');
  if(oppna.length && Math.random() < 0.4){
    const b = oppna[(Math.random() * oppna.length) | 0], [x0, x1] = BUTIK[b];
    f.lage = 'tillButik'; f.butik = b; f.mal = [[96, 167], [(x0 + x1) / 2 + (Math.random() * 10 - 5), 171]]; return;
  }
  tillGate(f);
}
function tillGate(f){
  const vid = V.folk.filter(x => x.gate === f.gate && (x.lage === 'vantar' || x.lage === 'tillGate')).length;
  const [x, y] = vantPos(f.gate, vid % 8);
  f.lage = 'tillGate'; f.mal = [[f.x, 167], [x, 167], [x, y]];
}

// ================= väskorna och bagagevagnen =================
const VAGN_MAX = 6;
export const bagFart = () => (1 + 0.25 * S.pers.markpersonal) * (1 + 0.15 * S.stn.bagage);
const vaska = (id) => V.vaskor.find(b => b.id === id);
// väskan flyger i en båge till (x1, y1) och får sedan läget next
function hopp(b, x1, y1, dur, next){ b.h = { x0: b.x, y0: b.y, x1, y1, t: 0, dur, next }; b.lage = 'hopp'; }
// ägaren har gått ombord (finns inte längre på kartan) eller står vid gaten
const agareOmbord = (b, g) => { const f = fig(b.agare); return !f || (f.gate === g && (f.lage === 'vantar' || f.lage === 'ombordGar')); };
const vidGate = (g) => { const p = V.plan[g]; return !!p && ['avstig', 'service', 'ombord'].includes(p.lage) && !p.vag.length; };
// väskans plats på släpet (tre i bredd, två lager); släpet hänger efter traktorn
export function plockaVaska(id){
  const b = vaska(id); if(!b || b.lage !== 'tappad') return false;
  S.biljetter += 3; V.flyt.push({ x: b.x, y: b.y - 8, text: '+3', ikon: 'biljett', t: V.t }); hopp(b, UTLOPP.x, UTLOPP.y1, 0.4, 'ute');
  pa('ljud', 'kassa'); pa('stat', 'vaska_plockad'); spara(); return true;
}
export function vagnPlats(v, k){
  const sl = v.x + (v.dir === 3 ? -14 : 14);
  return [sl + ((k % 3) - 1) * 4, VAGN.y - 3 - (k >= 3 ? 3 : 0)];
}
export const utPlats = (k) => k < 3 ? [UTLOPP.x, UTLOPP.y0 + 4 * k] : [UTLOPP.x - 7 - ((k - 3) % 3) * 5, UTLOPP.y1 - ((k - 3) / 3 | 0) * 3];
function uppdateraVaskor(dt){
  for(const b of V.vaskor){
    if(b.lage === 'hopp'){
      const h = b.h; h.t += dt; const a = Math.min(1, h.t / h.dur);
      b.x = h.x0 + (h.x1 - h.x0) * a; b.y = h.y0 + (h.y1 - h.y0) * a; b.z = Math.sin(Math.PI * a) * 8;
      if(a >= 1){ b.lage = h.next; b.h = null; b.z = 0;
        if(b.lage === 'ombord'){ b.bort = true; pa('ljud', 'vaska'); } }
    } else if(b.lage === 'tappad'){ b.t -= dt; if(b.t <= 0) hopp(b, UTLOPP.x, UTLOPP.y1, 0.5, 'ute');
    } else if(b.lage === 'tunnel'){ b.t -= dt; if(b.t <= 0){ b.lage = 'ute'; b.x = UTLOPP.x; b.y = UTLOPP.y1 + 4; } }
  }
  // bandet: den främsta går först, de andra stannar bakom
  const fart = 14 * bagFart();
  let fram = BAND.x1 + 6;
  for(const b of V.vaskor.filter(x => x.lage === 'band').sort((a, c) => c.x - a.x)){
    const mal = fram - 6; if(b.x < mal) b.x = Math.min(mal, b.x + fart * dt);
    if(b.x >= BAND.x1){ b.lage = 'tunnel'; b.t = 1.2 / bagFart(); fram = BAND.x1 + 6; } else fram = b.x;
  }
  // utloppet: väskorna glider upp till sin plats
  V.vaskor.filter(x => x.lage === 'ute').forEach((b, k) => { const [x, y] = utPlats(k);
    b.x += Math.sign(x - b.x) * Math.min(Math.abs(x - b.x), 20 * dt); b.y += Math.sign(y - b.y) * Math.min(Math.abs(y - b.y), 12 * dt); });
  V.vaskor = V.vaskor.filter(b => !b.bort);
}
// bagagevagnen: hämtar väskorna vid utloppet, kör till planen och lastar dem, kör tillbaka
function uppdateraVagn(dt){
  const v = V.vagn, fart = 42 * bagFart();
  v.t -= dt;
  switch(v.lage){
    case 'hemma': {
      if(v.t > 0) break;
      if(v.last.length){ const b = vaska(v.last.pop()); if(b){ hopp(b, UTLOPP.x, UTLOPP.y1, 0.3, 'ute'); } v.t = 0.25; break; }   // det som inte kom fram
      if(V.vaskor.some(b => b.lage === 'ute' && vidGate(b.gate))){ v.lage = 'lastar'; v.t = 0.2; }
      break; }
    case 'lastar': {
      if(v.t > 0) break;
      const b = V.vaskor.find(x => x.lage === 'ute' && vidGate(x.gate));
      if(b && v.last.length < VAGN_MAX){ const [x, y] = vagnPlats(v, v.last.length); hopp(b, x, y, 0.3, 'vagn'); v.last.push(b.id); v.t = 0.22 / bagFart(); }
      else if(!S.guide.klar && v.last.length < VAGN_MAX && (v.vant = (v.vant || 0) + 0.2) < 12 && V.vaskor.some(x => x.lage === 'band' || x.lage === 'tunnel' || (x.lage === 'hopp' && x.h.next !== 'vagn'))){ v.t = 0.2; }   // guiden: alla väskor på en vända (m3)
      else if(!V.vaskor.some(x => x.lage === 'hopp' && x.h.next === 'vagn')){
        v.gater = [...new Set(v.last.map(id => vaska(id)?.gate).filter(g => g != null))].sort((a, c) => c - a);
        v.lage = 'kor'; v.vant = 0; v.tappat = false;
      }
      break; }
    case 'kor': {
      if(!v.gater.length){ v.lage = 'tillbaka'; break; }
      const mx = gateX(v.gater[0]) + 4;
      if(Math.abs(v.x - mx) < 0.5){ v.x = mx; v.lage = 'lossar'; v.t = 0.3; }
      else { v.dir = mx < v.x ? 2 : 3; v.x += Math.sign(mx - v.x) * Math.min(Math.abs(mx - v.x), fart * dt);
        // ibland trillar en väska av (s3): spelaren trycker på den för biljetter, annars går den tillbaka till utloppet
        if(nyheter() && !v.tappat && S.guide.klar && v.last.length >= 2 && Math.random() < dt * 0.1){ v.tappat = true; const b = vaska(v.last.pop());
          if(b){ b.lage = 'hopp'; b.h = { x0: b.x, y0: b.y, x1: v.x + (v.dir === 3 ? -18 : 18), y1: VAGN.y + 2, t: 0, dur: 0.4, next: 'tappad' }; b.t = 10; pa('tappad', b); } } }
      break; }
    case 'lossar': {
      if(v.t > 0) break;
      const g = v.gater[0], i = v.last.findIndex(id => vaska(id)?.gate === g);
      if(i >= 0 && vidGate(g)){ const b = vaska(v.last.splice(i, 1)[0]); hopp(b, gateX(g) + 2, K.STAND + 6, 0.35, 'ombord'); v.t = 0.22 / bagFart(); }
      else { v.gater.shift(); v.lage = 'kor'; }
      break; }
    case 'tillbaka':
      if(Math.abs(v.x - VAGN.hem) < 0.5){ v.x = VAGN.hem; v.dir = 2; v.lage = 'hemma'; v.t = 0.3; }
      else { v.dir = VAGN.hem < v.x ? 2 : 3; v.x += Math.sign(VAGN.hem - v.x) * Math.min(Math.abs(VAGN.hem - v.x), fart * dt); }
      break;
  }
  v.last.forEach((id, k) => { const b = vaska(id); if(b && b.lage === 'vagn'){ const [x, y] = vagnPlats(v, k); b.x = x; b.y = y; } });
}

// ================= säkerhetskön som spelaren drar =================
export const KO_START = [[7, 0], [7, 1]];
export const KO_MAX = KO.kol * KO.rad;
const rund = (p) => { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(p)) - 1)); return Math.round(p / e) * e; };
export const prisKo = (n = S.ko.length) => n >= KO_MAX ? null : rund(60 * Math.pow(1.32, n - 2));
export function koGrannar(){
  if(!S.ko.length) return [];
  const [c, r] = S.ko[S.ko.length - 1];
  return [[c - 1, r], [c + 1, r], [c, r + 1], [c, r - 1]].filter(([x, y]) => x >= 0 && x < KO.kol && y >= 0 && y < KO.rad && !S.ko.some(([a, b]) => a === x && b === y));
}
export function koLagg(c, r){
  if(S.kontroller <= 0 || !koGrannar().some(([x, y]) => x === c && y === r)) return false;
  const p = prisKo(); if(p == null) return false;
  if(S.mynt < p){ pa('saknar', 'mynt'); return false; }
  S.mynt -= p; S.ko.push([c, r]); V.nyLayout++; ordnaKoKon(); spara(); return true;
}
// ta bort sista rutan (mynten tillbaka), om ingen står där
export function koTaBort(){
  if(S.ko.length <= KO_START.length || V.koKon.length > 2 * (S.ko.length - 1)) return false;
  S.ko.pop(); S.mynt += prisKo(); V.nyLayout++; ordnaKoKon(); spara(); return true;
}

// ================= planen =================
const BANA_Y = { A: K.A0 + (K.AH >> 1), B: K.B0 + (K.BH >> 1) };
export function nyttPlan(g, borta = 3){
  V.plan[g] = { g, klass: S.klass[g] || 0, lage: 'borta', t: borta, x: 260, y: BANA_Y.A, z: 40, dir: 2, vag: [], service: 0, ombord: 0, last: 5, charter: false, rutt: null, bana: null };
}
const standY = () => K.STAND;
function satVag(p, punkter){ p.vag = punkter.map(q => ({ ...q })); }
function startaLandning(p, bana){
  p.bana = bana; V.bana[bana] = p; const y = BANA_Y[bana];
  p.klass = S.klass[p.g] || 0;
  if(!S.guide.klar && S.avg === 0) p.last = 5;
  p.charter = S.guide.klar && S.charter !== dagId() && p.klass >= 0 && !V.plan.some(q => q && q.charter);
  if(p.charter){ S.charter = dagId(); pa('charter', p); }
  p.lage = 'landar'; p.x = 250; p.y = y; p.z = 34; p.dir = 2;
  satVag(p, [{ x: 150, y, z: 0, f: 70 }, { x: 44, y, z: 0, f: 46 }, { x: 44, y: K.TAXI, z: 0, f: 18, slapp: 1 }, { x: gateX(p.g), y: K.TAXI, z: 0, f: 22 }, { x: gateX(p.g), y: standY(), z: 0, f: 14, dir: 0 }]);
  pa('ljud', 'landa');
}
function startaUt(p){
  p.lage = 'taxiUt'; p.dir = 0;
  satVag(p, [{ x: gateX(p.g), y: K.TAXI, z: 0, f: 12, dir: 0 }, { x: 22, y: K.TAXI, z: 0, f: 24 }]);
}
function startaStart(p, bana){
  p.bana = bana; V.bana[bana] = p; p.lage = 'startar'; const y = BANA_Y[bana];
  satVag(p, [{ x: 22, y, z: 0, f: 18 }, { x: 30, y, z: 0, f: 20 }, { x: 128, y, z: 0, f: 62 }, { x: 260, y: y - 30, z: 40, f: 95 }]);
  // biljettintäkten när planet lyfter
  const r = S.rutter.length ? S.rutter[(S.avg) % S.rutter.length] : null;
  p.rutt = r;
  const pd = D.PLAN[p.klass], fyllt = p.vikter || 0;
  let m = fyllt * pd.biljett * biljettMult(r) * kabinMult(p.g);
  if(p.charter) m *= 4;
  tjana(m, p.x, p.y - 10); pa('intakt', { x: p.x, y: p.y - 10, m: Math.round(m) });
  if(p.charter){ S.biljetter += 15; V.flyt.push({ x: p.x + 10, y: p.y - 24, text: '+15', ikon: 'biljett', t: V.t }); }
  const ev = handelse(); if(ev && !ev.klar && r === ev.rutt){ S.ev.n++; if(S.ev.n >= D.HANDELSE_MAL){ S.ev.klar = true;
    if(!S.farger.includes('sol')){ S.farger.push('sol'); S.farg = 'sol'; } else S.biljetter += 50; pa('handelseKlar'); pa('stat', 'handelse_klar'); } }
  S.avg++; S.res += Math.round(fyllt); { const vk = vecka(); vk.avg++; vk.res += Math.round(fyllt); } uppdragSteg('avg'); uppdragSteg('res', Math.round(fyllt));
  if(S.idag.d !== dagId()) S.idag = { d: dagId(), res: 0 }; S.idag.res += Math.round(fyllt);
  p.last = p.ombord; p.ombord = 0; p.vikter = 0; p.charter = false;
  pa('ljud', 'lyft'); pa('avgang', { p, m, rutt: r });
  if(!S.forsta.avg){ S.forsta.avg = 1; pa('stat', 'forsta_vinst'); }
}
// spelaren trycker på planet: tankning och lastning går fortare
export function tanka(g){
  const p = V.plan[g]; if(!p) return false;
  if(p.lage === 'service'){ p.service = Math.min(1, p.service + 0.34); pa('ljud', 'tanka'); uppdragSteg('tank'); if(!S.forsta.tank){ S.forsta.tank = 1; pa('stat', 'forsta_tankning'); } return true; }
  if(p.lage === 'ombord'){ p.vantat = Math.max(p.vantat, 30); return true; }
  return false;
}
function uppdateraPlan(p, dt){
  // rörelse längs vägen
  if(p.vag.length){
    const m = p.vag[0], dx = m.x - p.x, dy = m.y - p.y, dz = (m.z ?? p.z) - p.z, d = Math.hypot(dx, dy), steg = m.f * dt * (turbo() ? 1.3 : 1);
    const od = p.dir;
    if(m.dir != null) p.dir = m.dir; else if(Math.abs(dx) > Math.abs(dy)) p.dir = dx < 0 ? 2 : 3; else if(Math.abs(dy) > 0.5) p.dir = dy < 0 ? 1 : 0;
    if(p.dir !== od) p.svang = { t: V.t, fran: od };   // en sned bildruta i svängen (a6)
    if(d <= steg){ p.x = m.x; p.y = m.y; p.z = m.z ?? p.z; p.vag.shift(); if(m.slapp && p.bana){ V.bana[p.bana] = null; p.bana = null; } }
    else { const k = steg / d; p.x += dx * k; p.y += dy * k; p.z += dz * k; }
    if(p.vag.length) return;
  }
  switch(p.lage){
    case 'borta': p.t -= dt; if(p.t <= 0){ const b = !V.bana.A ? 'A' : S.banaB && !V.bana.B ? 'B' : null; if(b) startaLandning(p, b); else p.t = 0.5; } break;
    case 'landar': p.lage = 'avstig'; p.t = 0; p.kvar = Math.min(6, p.last | 0); p.service = 0; break;
    case 'avstig':
      p.t -= dt;
      if(p.kvar > 0 && p.t <= 0){ p.kvar--; p.t = 0.45; const f = ny_fig(gateX(p.g), 128, { lage: 'ankomst', look: utseende(false), vikt: 0 }); f.mal = [[gateX(p.g), 140], [3, 152]]; }
      if(p.kvar <= 0 && p.t <= 0){ p.lage = 'service'; pa('ljud', 'dingdong'); }
      break;
    case 'service': {
      const fart = D.MARK_FART[S.pers.markpersonal] * (1 + D.STATIONER.bagage.per / 100 * S.stn.bagage);
      p.service = Math.min(1, p.service + fart * dt);
      if(p.service >= 1){ p.lage = 'ombord'; p.vantat = 0; p.bordT = 0; pa('klarForOmbord', p); }
      break; }
    case 'ombord': {
      p.vantat += dt; p.bordT -= dt;
      const full = p.ombord >= D.PLAN[p.klass].figurer;
      if(p.bordT <= 0){
        const f = V.folk.find(x => x.gate === p.g && x.lage === 'vantar');
        if(f && !full){ f.lage = 'ombordGar'; f.mal = [[gateX(p.g), 140], [gateX(p.g), 128]]; p.bordT = 0.4 / (1 + 0.35 * S.pers.vardinnor); }
      }
      const pavag = V.folk.some(x => x.gate === p.g && x.lage !== 'ankomst' && x.lage !== 'ombordGar');
      const gar = V.folk.some(x => x.gate === p.g && x.lage === 'ombordGar');
      const vaskorKvar = V.vaskor.some(b => b.gate === p.g && agareOmbord(b, p.g));   // planet väntar på väskorna till dem som är ombord (högst 20 s)
      if(!gar && (full || (p.ombord > 0 && (!pavag && p.vantat > 3 || p.vantat > 16))) && (!vaskorKvar || p.vantat > 20)) startaUt(p);
      break; }
    case 'taxiUt': { const b = !V.bana.A ? 'A' : S.banaB && !V.bana.B ? 'B' : null; if(b) startaStart(p, b); break; }
    case 'startar': V.bana[p.bana] = null; p.bana = null; p.lage = 'borta'; p.t = flygTid(p.klass); p.x = 260; p.z = 40; break;
  }
}
// Startpaketets extra propellerplan: landar och lyfter igen («touch and go») var 45:e sekund
function uppdateraExtra(dt){
  if(!S.ager.startpaket || !S.guide.klar) return;
  const e = V.extra || (V.extra = { lage: 'borta', t: 20, x: 260, y: BANA_Y.A, z: 40, dir: 2, vag: [], klass: 0 });
  if(e.vag.length){ const m = e.vag[0], dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy) || 1, steg = m.f * dt; e.dir = dx < 0 ? 2 : 3;
    if(d <= steg){ e.x = m.x; e.y = m.y; e.z = m.z; e.vag.shift(); if(m.tjana){ tjana(D.PLAN[0].pax * D.PLAN[0].biljett * biljettMult(null), e.x, e.y - 8); pa('ljud', 'lyft'); } if(m.slapp){ V.bana.A = null; } }
    else { e.x += dx / d * steg; e.y += dy / d * steg; e.z += (m.z - e.z) * Math.min(1, steg / d); } return; }
  if(e.lage === 'borta'){ e.t -= dt; if(e.t <= 0 && !V.bana.A){ V.bana.A = e; e.lage = 'tng'; e.x = 250; e.z = 34; const y = BANA_Y.A;
    e.vag = [{ x: 140, y, z: 0, f: 70 }, { x: 70, y, z: 0, f: 40 }, { x: -60, y: y - 26, z: 36, f: 80, tjana: 0 }, { x: -70, y: y - 30, z: 40, f: 80, slapp: 1 }]; e.vag[2].tjana = 1; pa('ljud', 'landa'); } }
  else if(e.lage === 'tng'){ e.lage = 'borta'; e.t = 45; e.x = 260; }
}

// ================= uppdateringen varje bildruta =================
export function uppdatera(dt){
  V.t += dt;
  // plan till nya gater
  for(let g = 0; g < S.gater; g++) if(!V.plan[g]) nyttPlan(g, g === 0 && !S.guide.klar ? 1.2 : 4 + g * 3);
  // bilar med resenärer
  V.spawnT -= dt;
  if(V.spawnT <= 0){
    const behovet = Array.from({ length: S.gater }, (_, g) => Math.max(0, behov(g))).reduce((a, b) => a + b, 0);
    const iKo = V.koIn.length + V.folk.filter(f => f.lage === 'tillKo').length;
    if(behovet > 0 && iKo < 10 && V.bilar.length < 2 && (S.guide.klar || (V.guideFolk < 3 && !V.bilar.length))){
      const n = S.guide.klar ? Math.min(behovet, 1 + ((Math.random() * Math.min(5, 1 + S.niva * 0.6)) | 0)) : 3;
      nyttFordon(n);
    }
    V.spawnT = S.guide.klar ? Math.max(1.4, 4.6 - S.niva * 0.3 - S.rutter.length * 0.12) : 1;
  }
  for(const b of V.bilar){
    if(b.lage === 'kommer'){ b.x -= 60 * dt; if(b.x <= 112){ b.x = 112; b.lage = 'star'; b.t = V.t; stigAv(b); } }
    else if(b.lage === 'star'){ if(V.t - b.t > 1.6) b.lage = 'aker'; }
    else { b.x -= 70 * dt; if(b.x < -40) b.bort = true; }
  }
  V.bilar = V.bilar.filter(b => !b.bort);
  // personerna går
  for(const f of V.folk){
    if(f.vant > 0){ f.vant -= dt; continue; }
    const m = f.mal[0];
    if(m){
      const dx = m[0] - f.x, dy = m[1] - f.y, d = Math.hypot(dx, dy), steg = f.fart * dt;
      if(Math.abs(dx) > Math.abs(dy)) f.dir = dx < 0 ? 2 : 3; else if(Math.abs(dy) > 0.3) f.dir = dy < 0 ? 1 : 0;
      f.gar = true;
      if(d <= steg){ f.x = m[0]; f.y = m[1]; f.mal.shift(); } else { f.x += dx / d * steg; f.y += dy / d * steg; }
      if(f.mal.length) continue;
    }
    f.gar = false;
    switch(f.lage){
      case 'tillKo': stallIKo(f); break;
      case 'koIn': f.dir = 1; break;
      case 'tillDisk': f.lage = 'vidDisk'; f.dir = 1; break;
      case 'koKon': f.dir = f.kodir ?? 1; break;
      case 'tillKontroll': f.lage = 'iKontroll'; f.dir = 1; break;
      case 'genom': tillLounge(f); break;
      case 'tillLounge': tillLounge(f); break;
      case 'tillButik': f.lage = 'iButik'; f.dir = 0; f.handlaT = 1.3; break;
      case 'iButik': f.handlaT -= dt; if(f.handlaT <= 0){ const st = D.STATIONER[f.butik], lv = S.stn[f.butik];
        if(f.butik !== 'lounge'){ tjana(st.per * lv * (1 + 0.5 * (S.niva - 1)) * (turbo() ? 2 : 1), f.x, f.y - 30); S.handla++; uppdragSteg('handla'); pa('ljud', 'mynt'); }
        tillGate(f); } break;
      case 'tillGate': f.lage = 'vantar'; f.dir = 0; break;
      case 'ombordGar': { const p = V.plan[f.gate]; if(p){ p.ombord++; p.vikter = (p.vikter || 0) + f.vikt; } f.bort = true; break; }
      case 'ankomst': f.bort = true; break;
    }
  }
  V.folk = V.folk.filter(f => !f.bort);
  // diskarna
  for(let i = 0; i < S.diskar; i++){
    const d = V.disk[i];
    if(d?.fig){ const f = fig(d.fig); if(!f){ V.disk[i] = null; continue; }
      if(f.lage === 'vidDisk'){ d.tid -= dt; if(d.tid <= 0) incheckad(f, i); }
      else if(f.lage === 'vantarKo'){ if(S.kontroller <= 0 || kanKo()){ V.disk[i] = null; V.koVant = V.koVant.filter(x => x !== f.id); ordnaKoVant(); if(S.kontroller <= 0){ f.disk = null; f.lage = 'tillLounge'; f.mal = [[96, 214], [96, 186]]; } else tillKoKon(f); } } }
  }
  for(let i = 0; i < S.diskar; i++){ if(!V.disk[i]?.fig){ if(!checkaIn('personal')) break; } }
  // säkerhetskontrollen
  for(let i = 0; i < S.kontroller; i++){
    const k = V.kon[i];
    if(k?.fig){ const f = fig(k.fig); if(!f){ V.kon[i] = null; continue; }
      if(f.lage === 'iKontroll'){ k.tid -= dt; if(k.tid <= 0){ V.kon[i] = null; f.lage = 'genom'; f.mal = [[kontrollX[i], 186]]; } } }
    else if(V.koKon.length){ const f = fig(V.koKon[0]); if(f && framme(f)){ V.koKon.shift(); ordnaKoKon(); V.kon[i] = { fig: f.id, tid: D.KONTROLL_TID[S.pers.vakter] };
      f.lage = 'tillKontroll'; f.mal = [[kontrollX[i] + 6, 222], [kontrollX[i], 214]]; } }
  }
  // planen
  for(let g = 0; g < S.gater; g++) if(V.plan[g]) uppdateraPlan(V.plan[g], dt);
  uppdateraExtra(dt);
  uppdateraVaskor(dt);
  uppdateraVagn(dt);
  // flytande texter
  V.flyt = V.flyt.filter(f => V.t - f.t < 1.5);
  // intäkten per minut (till tiden borta)
  const nu = NU(); V.tjanatMin = V.tjanatMin.filter(([t]) => nu - t < 300000);
  if(nu - V.lastTakt > 30000){ V.lastTakt = nu; const sum = V.tjanatMin.reduce((a, [, m]) => a + m, 0), min = Math.min(5, (nu - V.startTid) / 60000); if(min > 0.5) S.takt = Math.round((S.takt || 0) * 0.6 + sum / Math.max(1, min) * 0.4); }
  // nästa nivå
  if(S.guide.klar && aktuellaMal().length && aktuellaMal().every(malKlart) && !S.varldKlar) nyNiva();
  V.sparT += dt; if(V.sparT > 5){ V.sparT = 0; spara(); }
}
function nyNiva(){
  if(S.niva >= D.MAXNIVA){ S.varldKlar = true; pa('varldKlar'); spara(); return; }
  S.niva++; S.biljetter += 20; pa('niva', S.niva); spara();
}

// ================= byggen och köp med mynt =================
function betala(p){ if(S.mynt < p){ pa('saknar', 'mynt'); return false; } S.mynt -= p; uppdragSteg('bygg'); V.nyLayout++; return true; }
export const prisDisk = () => D.DISKAR[S.diskar]?.pris ?? null;
export const prisKontroll = () => D.KONTROLLER[S.kontroller]?.pris ?? null;
export const prisGate = () => D.GATER[S.gater]?.pris ?? null;
export const prisBana = () => D.BANA[S.bana + 1]?.pris ?? null;
export const prisStation = (id) => D.STATIONER[id].pris[S.stn[id]] ?? null;
export const prisPersonal = (id) => D.PERSONAL[id].pris[S.pers[id] + 1] ?? null;
export const guideDiskGratis = () => !S.guide.klar && S.guide.steg === 5 && S.diskar === 1;   // Siv bjuder på den andra disken (rapporten m5)
export function byggDisk(){ const d = D.DISKAR[S.diskar]; if(!d || S.niva < d.niva || !(guideDiskGratis() || betala(d.pris))) return false; S.diskar++; pa('byggt', 'disk'); spara(); return true; }
export function byggKontroll(){ const d = D.KONTROLLER[S.kontroller]; if(!d || S.niva < d.niva || !betala(d.pris)) return false; S.kontroller++; if(S.ko.length < 2) S.ko = KO_START.map(x => x.slice()); pa('byggt', 'kontroll'); spara(); return true; }
export function byggGate(){ const d = D.GATER[S.gater]; if(!d || S.niva < d.niva || !betala(d.pris)) return false; S.klass[S.gater] = 0; S.gater++; pa('byggt', 'gate'); spara(); return true; }
export function byggBana(){ const d = D.BANA[S.bana + 1]; if(!d || S.niva < d.niva || !betala(d.pris)) return false; S.bana++; pa('byggt', 'bana'); spara(); return true; }
export function byggBanaB(){ if(S.banaB || S.niva < D.BANA_B.niva || !betala(D.BANA_B.pris)) return false; S.banaB = true; pa('byggt', 'banaB'); spara(); return true; }
export function byggStation(id){ const st = D.STATIONER[id], p = st.pris[S.stn[id]]; if(p == null || S.niva < st.niva || !betala(p)) return false; S.stn[id]++; pa('byggt', id); spara(); return true; }
export function anstall(id){ const pd = D.PERSONAL[id], p = pd.pris[S.pers[id] + 1]; if(p == null || S.niva < pd.niva || !betala(p)) return false; S.pers[id]++; pa('anstallt', id); spara(); return true; }
export function nyttPlanKlass(g, k){
  const pd = D.PLAN[k]; if(!pd || k <= (S.klass[g] || 0) || k > maxKlass() || !betala(pd.pris)) return false;
  S.klass[g] = k; pa('byggt', 'plan'); spara(); return true;
}
// finns det något att köpa på den här nivån, oavsett om mynten räcker? (händelsen inget_kop i balans8.js)
export const finnsAttKopa = () => [D.DISKAR[S.diskar], D.KONTROLLER[S.kontroller], D.GATER[S.gater], D.BANA[S.bana + 1], S.banaB ? null : D.BANA_B, nastaRutt()].some(x => x && S.niva >= x.niva)
  || Object.keys(D.STATIONER).some(k => S.niva >= D.STATIONER[k].niva && prisStation(k) != null) || Object.keys(D.PERSONAL).some(k => S.niva >= D.PERSONAL[k].niva && prisPersonal(k) != null)
  || S.klass.slice(0, S.gater).some((k, g) => k < maxKlass() || prisKabin(g) != null);
export function byggKabin(g){ const p = prisKabin(g); if(p == null || !betala(p)) return false; S.kabin[g] = (S.kabin[g] || 0) + 1; pa('byggt', 'kabin'); spara(); return true; }
export function stallUt(plats, typ){
  const pd = D.PYNTDATA[typ]; if(!pd || S.niva < pd.niva || !betala(pd.pris)) return false;
  S.pynt[plats] = typ; pa('byggt', 'pynt'); spara(); return true;
}
// rutten: med mynt, eller resten med biljetter (hela rutten kostar 40 + 40 × nivån biljetter, mynten man har räknas av)
export function oppnaRutt(id, medBiljetter = false){
  const r = D.RUTTER.find(x => x.id === id); if(!r || S.rutter.includes(id) || S.niva < r.niva) return false;
  if(medBiljetter){ const b = biljettRest(r); if(S.biljetter < b){ pa('saknar', 'biljetter'); return false; } S.biljetter -= b; S.mynt = Math.max(0, S.mynt - r.pris); }
  else if(!betala(r.pris)) return false;
  S.rutter.push(id); pa('rutt', r); if(!S.forsta.rutt){ S.forsta.rutt = 1; pa('stat', 'forsta_rutt'); } spara(); return true;
}
export const biljettRest = (r) => Math.max(1, Math.ceil(Math.max(0, r.pris - S.mynt) / r.pris * (40 + 40 * r.niva)));

// ================= köp i App Store =================
export function geKop(k){
  if(k === 'startpaket'){ S.ager.startpaket = true; S.biljetter += 500; if(!S.farger.includes('rod')) S.farger.push('rod'); S.farg = 'rod'; }
  else if(k === 'forstaklass') S.ager.forstaklass = true;
  else if(k === 'nattflyg') S.ager.nattflyg = true;
  else if(k === 'fargpaket'){ S.ager.fargpaket = true; for(const f of D.FARGVAL) if(f.kop === 'fargpaket' && !S.farger.includes(f.id)) S.farger.push(f.id); S.farg = 'midnatt'; }
  else if(k === 'biljettbunt') S.biljetter += 5000;
  else if(k === 'biljettficka') S.biljetter += 300;
  else if(k === 'helabolaget'){ S.ager.helabolaget = S.ager.forstaklass = S.ager.nattflyg = S.ager.fargpaket = true; S.biljetter += 8000; for(const f of D.FARGVAL) if(!S.farger.includes(f.id)) S.farger.push(f.id); }
  else return false;
  spara(); return true;
}

// ================= tiden borta och dagens gåva =================
export function tidBorta(){
  const borta = (NU() - (S.sist || NU())) / 1000;
  if(borta < 120 || !S.guide.klar) return null;
  const tak = (nattflyg() ? 24 : 8) * 3600;
  const eff = B.bortaAndel(S.bal, S.pers.markpersonal);
  const perS = Math.max(S.takt || 0, S.gater * 20) / 60;
  const fick = Math.floor(perS * Math.min(borta, tak) * eff), miste = borta - tak;
  if(fick < 5) return null;
  const natt = miste > 0 && !nattflyg() && NU() - (S.erbj.natt || 0) > 7 * 864e5; if(natt) S.erbj.natt = NU();   // Nattflyg visas högst en gång i veckan
  S.mynt += fick; spara();
  return { fick, borta, natt };
}
export const gavaIdag = () => S.dag.tagen !== dagId();
export function taGava(){
  if(!gavaIdag()) return null;
  S.dag.svit = (S.dag.svit || 0) + 1;   // bonusen växer för varje hämtad gåva och nollas aldrig av en missad dag
  const k = D.DAGKORT[S.dag.index % 7], f = (1 + (S.niva - 1) * 1.5) * (1 + Math.min(1, (S.dag.svit - 1) * 0.1));
  const m = Math.round((k.m || 0) * f), b = k.b || 0;
  S.mynt += m; S.biljetter += b; S.dag.tagen = dagId(); S.dag.index++;
  spara(); return { m, b, dag: ((S.dag.index - 1) % 7) + 1 };
}
export const gavaVarde = (i) => { const k = D.DAGKORT[i], f = 1 + (S.niva - 1) * 1.5; return { m: Math.round((k.m || 0) * f), b: k.b || 0, k }; };
export { PLANMATT };
