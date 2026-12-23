// Flygplatsens skärm: kartan med planen och resenärerna, HUD, menyerna (boardingkort), guiden och tryck.
// Allt ritas på en canvas i bildpunkter ×2. Simuleringen finns i varld.js, grafiken i ritning.js och folk.js.
import { T as tr, SPRAK, SPRAKEN, sprakNamn, bytSprak, liten as gemen } from './i18n.js';
import * as D from './data.js';
import * as R from './ritning.js';
import * as W from './varld.js';
import { KABIN } from './balans.js';
import { liten as figur, siv, vaska as vaskBild, FOT, SIVFOT } from './folk.js';
import * as shop from './shop.js';
import * as rate from './rate.js';
import * as notis from './notify.js';
import { startaUppdatering } from './appupdate.js';
import { nyheter, farg10 } from './nytt.js';
import { vakna, spela, spelaMusik, ljudVal, sattLjud } from './ljud.js';
import { VERSION, APPNAMN, STATS_APP, AI_LJUD } from './config.js';

const cv = document.getElementById('spel'), g = cv.getContext('2d');
const K = R.KARTA;
const Q = new URLSearchParams(location.search);
const NU = W.NU, S = () => W.S, V = W.V;
const st8 = () => window.stats8 || null;
const h = (n, f) => { try { st8()?.h(n, f); } catch { /* inget */ } };
const fmt = W.fmt;
const INK = '#2b2238', INK2 = '#5a4c6e', ROD = '#c23e3a', GRON = '#4c8a36';
const sivRita = (anim, fi, x, y) => rit(siv(anim, fi), x - SIVFOT[0] * 2, y - SIVFOT[1] * 2); // Siv med fötterna i (x, y)
const flygplats = () => tr((D.FLYGPLATSER[S().fp || 0] || D.FLYGPLATSER[0]).namn);

// ================= skärmens mått =================
let Wd = 390, Hd = 844, DPR = 2, ST = 47, SB = 34, OX = 0, VY0 = 100, VY1 = 700, NAVY = 760, MALY = 720, Y0 = 100;
const T = { koLage: false, t: 0, cam: 0, maxCam: 0, modal: null, mdata: null, mscroll: 0, mmax: 0, mflik: 'kop', toast: null, konf: [], dt: 0, myntFlyg: [], visMynt: null, studs: -9, tryck: null, guideKop: null, fi: 0, sessionStart: NU(), moln: [[20, 12], [120, 30]] };
const saDiv = document.createElement('div');
saDiv.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden';
document.body.appendChild(saDiv);
const jamn = (v) => Math.round(v / 2) * 2;
function storlek(){
  Wd = window.innerWidth; Hd = window.innerHeight; DPR = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
  cv.width = Math.round(Wd * DPR); cv.height = Math.round(Hd * DPR); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
  const cs = getComputedStyle(saDiv);
  ST = Math.max(parseFloat(cs.paddingTop) || 0, Q.has('notch') ? 47 : 0) | 0; SB = Math.max(parseFloat(cs.paddingBottom) || 0, Q.has('notch') ? 34 : 0) | 0;
  OX = Math.max(0, Math.floor((Math.ceil(Wd / 2) - K.W) / 2));
  VY0 = jamn(ST + 56); NAVY = jamn(Hd - SB - 8 - 52); MALY = NAVY - 38; VY1 = MALY - 4;
  const synligt = (VY1 - VY0) / 2;
  T.maxCam = Math.max(0, Math.ceil(K.H - synligt));
  Y0 = T.maxCam > 0 ? VY0 : jamn(VY1 - K.H * 2);
  T.cam = Math.min(T.cam, T.maxCam);
}
const sx = (xb) => (OX + xb) * 2, sy = (yb) => Y0 + Math.round(yb - T.cam) * 2;
function rit(c, x, y, a = 1){ if(!c) return; if(a < 1) g.globalAlpha = Math.max(0, a); g.drawImage(c, jamn(x), jamn(y), c.width * 2, c.height * 2); if(a < 1) g.globalAlpha = 1; }
const ritK = (c, xb, yb, a) => rit(c, sx(xb), sy(yb), a);       // rita på kartan (bildpunkter)
const ritF = (c, x, y) => ritK(c, x - FOT[0], y - FOT[1]);      // en figur med fötterna i (x, y)
const FONT = '"Pix", ui-rounded, system-ui, sans-serif';
function txt(s, x, y, o = {}){
  const size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  s = String(s).replace(/f(?=[lfi])/g, 'f\u200c');     // Pixelify har trasiga fl/fi-ligaturer
  if(o.max){ while(s.length > 2 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; }
  if(o.kant){ g.fillStyle = o.kant; for(const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.fillText(s, Math.round(x + dx), Math.round(y + dy)); }
  g.fillStyle = o.farg || INK; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
function brytRader(s, max, size, bold){ s = String(s).replace(/f(?=[lfi])/g, 'f\u200c'); g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; const ut = []; let r = ''; for(const w of String(s).split(' ')){ const t = r ? r + ' ' + w : w; if(g.measureText(t).width > max && r){ ut.push(r); r = w; } else r = t; } if(r) ut.push(r); return ut; }
function txtBryt(s, x, y, max, o = {}){ const size = o.size || 13, rad = o.rad || size + 4; const rr = brytRader(s, max, size, o.bold); rr.forEach((r, i) => txt(r, x, y + i * rad, o)); return rr.length * rad; }
const antalRader = (s, max, size) => brytRader(s, max, size).length;
const textBredd = (s, size = 14, bold) => { g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return g.measureText(String(s)).width; };

// ================= tryckytor och knappar =================
let KN = [];
function yta(x, y, w, h, fn, id){ KN.push({ x, y, w, h, fn, id }); }
function knapp(x, y, w, h, text, fn, o = {}){
  const id = o.id || text, nere = T.tryck && T.tryck.id === id && T.tryck.inne;
  if(T.skak && T.skak.id === id && T.t - T.skak.t < 0.4) x = jamn(x + Math.sin((T.t - T.skak.t) * 50) * 6 * (1 - (T.t - T.skak.t) / 0.4));   // grå knapp skakar (a11)
  const farg = o.av ? 'gra' : (o.farg || 'gron');
  rit(R.platta(w >> 1, h >> 1, farg, nere), x, y);
  const dy = nere ? 4 : 0, cy = y + (h >> 1) - 2 + dy, mork = farg === 'gul' || farg === 'gra';
  let tx = x + (w >> 1);
  if(o.ikon){ const tw = text ? Math.min(textBredd(text, o.size || 15, true), w - 46) : 0, tot = 32 + (text ? 4 + tw : 0), ix = x + (w - tot) / 2; rit(R.ikon(o.ikon), ix, cy - 16); tx = ix + 36 + tw / 2; }
  if(text) txt(text, tx, cy, { size: o.size || 15, bold: true, align: 'center', farg: o.av ? '#6e6a80' : mork ? INK : '#fff8ec', kant: mork || o.av ? null : 'rgba(43,34,56,.55)', max: w - (o.ikon ? 46 : 8) });
  if(!o.av || o.alltid) yta(x, y, w, h, () => { spela('klick'); fn(); }, id);
  else yta(x, y, w, h, () => { spela('oj'); T.skak = { id, t: T.t }; if(o.varfor) toast(o.varfor); }, id);
  return { x, y, w, h };
}
function ritaMyntFlyg(){
  const mal = T.hudMynt; if(!mal) return;
  T.myntFlyg = T.myntFlyg.filter(c => { const a = (T.t - c.t) / 0.7; if(a < 0) return true; if(a >= 1){ T.studs = T.t; if(c.m) spela('mynt'); return false; }
    const e = a * a * (3 - 2 * a), x = c.x + (mal.x - c.x) * e, y = c.y + (mal.y - c.y) * e - Math.sin(a * Math.PI) * 60;
    rit(R.mini('mynt'), x - 10, y - 10); return true; });
}
const charterToast = () => toast(tr(['Today\'s charter plane is landing! Its tickets pay four times as much.', 'Dagens charterplan landar! Biljetterna ger fyra gånger så mycket.']), 'charter');
function toast(text, ikon){ T.toast = { text, t: T.t, ikon }; }
function konfetti(n = 60){ for(let i = 0; i < n; i++){ const v = i & 1; T.konf.push({ x: v ? Wd + 8 : -8, y: Hd * (0.45 + Math.random() * 0.3), vx: (v ? -1 : 1) * (120 + Math.random() * 260), vy: -Math.random() * 420 - 160, i, t: T.t }); } }   // från kanterna (a5)
const fattasMynt = (pris) => tr(['{0} more coins needed.', 'Det fattas {0} mynt.'], fmt(Math.max(1, pris - S().mynt)));   // a11
const ingaMynt = () => tr(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']);
function oppna(m, data, flik){ T.modal = m; T.mdata = data || null; T.mscroll = 0; if(flik) T.mflik = flik; }
function stang(){ T.modal = null; T.mdata = null; T.mscroll = 0; const f = T.efterStang; T.efterStang = null; if(f) f(); }

// ================= händelser från simuleringen =================
let sistToast = 0;
W.nar((n, d) => {
  if(n === 'ljud') spela(d);
  else if(n === 'tom'){ if(T.t - sistToast > 2.5){ sistToast = T.t; toast(d === 'incheck' ? tr(['Nobody is waiting at check-in right now.', 'Ingen står i incheckningskön just nu.']) : tr(['Nobody is in the security check right now.', 'Ingen är i säkerhetskontrollen just nu.']), d === 'incheck' ? 'disk' : 'skanner'); } }
  else if(n === 'fullt'){ if(T.t - sistToast > 3){ sistToast = T.t; toast(tr(['All desks are busy. Build another check-in desk!', 'Alla diskar är upptagna. Bygg en disk till!']), 'disk'); } }
  else if(n === 'stat') h(d);
  else if(n === 'handelseKlar'){ spela('fanfar'); konfetti(80); toast(tr(['Event complete! Your planes now fly in the Sunset colour.', 'Händelsen klar! Dina plan flyger nu i färgen Solnedgång.']), 'stjarna'); }
  else if(n === 'vip'){ if(!S().forsta.vip){ S().forsta.vip = 1; toast(tr(['A VIP with a golden suitcase! Check them in within 25 s (tap the desk) for 5× the ticket.', 'En VIP med guldväska! Checka in inom 25 s (tryck på disken) så betalar hen 5 gånger biljetten.']), 'stjarna'); } }
  else if(n === 'tappad'){ if(!S().forsta.tappad){ S().forsta.tappad = 1; toast(tr(['A bag fell off the baggage cart! Tap it for tickets.', 'En väska trillade av bagagevagnen! Tryck på den för biljetter.']), 'vaska'); } }
  else if(n === 'intakt'){ if(!S().guide.klar && !T.forstaIntakt) T.forstaIntakt = d.m;
    const k = Math.max(3, Math.min(5, Math.round(Math.log10(Math.max(10, d.m)) + 1))); for(let i = 0; i < k; i++) T.myntFlyg.push({ x: sx(d.x), y: sy(d.y), t: T.t + i * 0.08, m: i === k - 1 ? d.m : 0 }); }
  else if(n === 'charter'){ if(T.modal) T.charterVantar = true; else charterToast(); }   // väntar tills rutan är stängd (a5)
  else if(n === 'avgang'){ spela('kassa'); }
  else if(n === 'uppdragKlart'){ toast(tr(['Mission complete! Collect the tickets at the control tower.', 'Uppdraget är klart! Hämta biljetterna i flygledartornet.']), 'uppdrag'); }
  else if(n === 'uppdragBonus'){ toast(tr(['All three missions done: +25 tickets!', 'Alla tre uppdragen klara: +25 biljetter!']), 'biljett'); }
  else if(n === 'niva'){ spela('fanfar'); konfetti(90); oppna('niva', { niva: d }); h('niva_upp', { plats: 'niva' + d }); window.balans8?.niva(d); rate.gladStund('niva' + d, W.speldagar()); }
  else if(n === 'varldKlar'){ spela('fanfar'); konfetti(120); oppna('varldKlar'); h('varld_klar'); }
  else if(n === 'saknar'){ if(d === 'biljetter'){ window.balans8?.valutaSlut(); toast(tr(['Not enough tickets.', 'Inte tillräckligt med biljetter.']), 'biljett'); oppna('butik', null, 'biljetter'); } else { spela('oj'); toast(ingaMynt(), 'mynt'); } }
  else if(n === 'byggt'){ spela('bygg'); konfetti(24);
    if(d === 'kontroll' && S().kontroller === 1 && S().guide.klar){ startaKoLage(); toast(tr(['The security queue has room for 4. Drag from its end to build it out!', 'Säkerhetskön har plats för 4. Dra från slutet för att bygga ut den!']), 'skanner'); } }
  else if(n === 'koFull'){ if(!T.koLage && S().guide.klar) T.koLapp = true; }   // lappen sitter vid kön tills spelaren tryckt (u5)
  else if(n === 'anstallt'){ spela('kop'); }
  else if(n === 'rutt'){ spela('fanfar'); konfetti(60); toast(tr(['New route: {0}! All tickets pay more now.', 'Ny rutt: {0}! Alla biljetter ger mer nu.'], tr(d.namn)), 'karta'); rate.gladStund('rutt', W.speldagar()); }
});

// ================= kartan =================
const PYNT_PLATS = [[32, 152], [64, 152], [96, 152], [128, 152], [160, 152]];
const DISK_Y = 252;
const bokstav = (i) => 'ABCDEF'[i];
function lay(){ const s = S(); return { banaA: s.bana, banaB: s.banaB ? 2 : -1, gater: s.gater, kontroller: s.kontroller, mark: (D.FLYGPLATSER[s.fp || 0] || D.FLYGPLATSER[0]).mark }; }
function ritaKarta(){
  const s = S(), fi = T.fi;
  const la = lay(); g.fillStyle = R.markfarg(la.mark); g.fillRect(0, 0, Wd, Hd);
  ritK(R.mark(la), -R.KANT.x, -R.KANT.y);
  // golvsaker (under allt annat): säkerhetskön och bandet bakom incheckningen
  if(s.kontroller > 0 && s.ko.length) ritK(R.koGolv(s.ko), R.KO.x0 - 1, R.KO.y0 - 4);
  if(T.koLage) ritaKoLage();
  ritK(R.incheckBand(Math.floor(T.t * 7 * W.bagFart())), R.BAND.x0 - 2, R.BAND.y - 7);
  const lista = [];   // [y, fn] sorteras på y
  const L = (y, fn) => lista.push([y, fn]);
  L(42, () => ritK(R.torn(s.niva), 149, -6));
  L(42, () => ritK(R.vindstrut(fi >> 3), 4, 18));
  // gaterna med diskar och bryggor
  for(let i = 0; i < s.gater; i++){
    const p = V.plan[i], vid = p && ['avstig', 'service', 'ombord'].includes(p.lage);
    L(K.LO + 17, () => ritK(R.gatedisk(bokstav(i), vid), R.gateX(i) - 10, K.LO));
    L(K.LO + 12, () => ritF(figur(W.LOOK.gate, 0, p && p.lage === 'ombord' ? 'vinka' : 'sta', (fi >> 2) + i), R.gateX(i) + 13, K.LO + 14));   // personalen vid boardingdisken
    if(vid){ const Lp = R.PLANMATT[p.klass][0], top = K.STAND + (Lp >> 1) - 3, len = Math.max(4, K.V1 - top); L(Math.max(top + 1, R.VAGN.y + 4), () => ritK(R.brygga(len), R.gateX(i) - 6, top)); }   // vagnen kör under bryggan (a7)
  }
  // pynten i loungen
  PYNT_PLATS.forEach(([x, y], i) => { const t = s.pynt[i];
    if(t){ const c = R.pynt(t, fi >> 2, W.modellKlass(), s.farg); L(y, () => ritK(c, x - (c.width >> 1), y - c.height + 2)); }
    else if(s.guide.klar) L(y - 6, () => plus(sx(x), sy(y - 5))); });   // tom pyntplats: ett litet gräddvitt + (rapporten u2)
  // butikerna
  for(const [id, [x0, x1]] of Object.entries(R.BUTIK)){
    if(s.stn[id] > 0) L(198, () => ritK(R.butik(id, fi >> 3), x0, 170));
    else if(s.niva >= D.STATIONER[id].niva && s.guide.klar) L(172, () => ritK(R.byggplats(x1 - x0, 22), x0 + 1, 174, 0.8));
  }
  // säkerhetskontrollen
  for(let i = 0; i < s.kontroller; i++){
    L(226, () => ritK(R.kontroll(V.kon[i]?.fig ? fi >> 2 : 0), R.kontrollX[i] - 9, 204));
    if(s.pers.vakter > 0) L(224, () => ritF(figur(W.LOOK.vakt, 3, 'sta', 0), R.kontrollX[i] - 13, 224));
  }
  if(s.kontroller === 0 && s.niva >= D.KONTROLLER[0].niva && s.guide.klar) L(224, () => ritK(R.byggplats(18, 14), 87, 210));
  // incheckningsdiskarna med personal
  for(let i = 0; i < s.diskar; i++){
    L(DISK_Y + 4, () => ritF(figur(W.LOOK.incheck, 0, vidDisken(i) ? 'vinka' : 'sta', fi >> 3), R.diskX(i), DISK_Y + 3));
    L(DISK_Y + 12, () => ritK(R.disk(i + 1), R.diskX(i) - 10, DISK_Y - 1));
  }
  const nd = D.DISKAR[s.diskar];
  if(nd && s.diskar < 4 && s.niva >= nd.niva && (s.guide.klar || s.guide.steg >= 4)) L(DISK_Y + 12, () => ritK(R.byggplats(20, 12), R.diskX(s.diskar) - 10, DISK_Y));
  // fordonen på gatan
  for(const b of V.bilar){
    if(b.typ === 'buss') L(K.GATA + 26, () => ritK(R.buss(2, fi >> 2), b.x - 18, K.GATA + 7));
    else L(K.GATA + 26, () => ritK(R.taxi(2, fi >> 2), b.x - 13, K.GATA + 11));
  }
  // väskorna (de på släpet ritas med vagnen), utloppet och bagagevagnen
  for(const b of V.vaskor){
    if(b.lage === 'tunnel' || b.lage === 'vagn') continue;
    const c = vaskBild(b.farg), z = b.z || 0;
    L(b.lage === 'band' ? R.BAND.y : b.lage === 'ute' ? 125 : b.y + 2, () => ritK(c, b.x - 4, b.y - 4 - z));
  }
  L(124, () => ritK(R.utlopp(Math.floor(T.t * 6 * W.bagFart())), R.UTLOPP.x - 5, R.UTLOPP.y0 - 4));
  const v = V.vagn;
  L(R.VAGN.y + 3, () => {
    const sl = v.x + (v.dir === 3 ? -14 : 14);
    ritK(R.slap(), sl - 9, R.VAGN.y - 5);
    v.last.forEach((id, k) => { const b = V.vaskor.find(x => x.id === id); if(b && b.lage === 'vagn'){ const [x, y] = W.vagnPlats(v, k); ritK(vaskBild(b.farg), x - 4, y - 5); } });
    ritK(R.traktor(v.dir), v.x - 9, R.VAGN.y - 11);
  });
  if(v.lage === 'lossar' || v.lage === 'lastar'){   // bagagekillen kastar väskorna
    const x = v.lage === 'lastar' ? R.UTLOPP.x - 8 : v.x + (v.dir === 3 ? -6 : 6);
    L(R.VAGN.y + 8, () => ritF(figur(W.LOOK.mark, 1, 'vinka', fi >> 1), x, R.VAGN.y + 8));
  }
  // resenärerna
  for(const f of V.folk){
    if(f.y < K.LO - 2 && (f.lage === 'ombordGar' || f.lage === 'ankomst')) continue;
    const anim = f.gar ? 'ga' : 'sta';
    L(f.y, () => ritF(figur(f.look, f.dir, anim, (fi >> 1) + f.id), f.x, f.y));
    if(f.vip && !f.vipKlar){ const kvar = 25 - (V.t - f.t0); if(kvar > 0) L(f.y + 0.5, () => {   // VIP: stjärna och tid kvar (s5)
      const x = sx(f.x), y = sy(f.y - 24); rit(R.mini('stjarna'), x - 10, y - 22);
      R.matare(g, x - 14, y, 14, 3, kvar / 25, 'gul'); }); }
  }
  // planen på marken
  const iLuften = [];
  const allaPlan = V.plan.slice(0, s.gater).filter(Boolean);
  if(V.extra && V.extra.lage === 'tng'){ V.extra.extra = true; allaPlan.push(V.extra); }
  for(const p of allaPlan){
    if(p.lage === 'borta') continue;
    if(p.z > 0.5){ iLuften.push(p); continue; }
    L(p.y + 6, () => ritaPlan(p));
  }
  lista.sort((a, b) => a[0] - b[0]);
  for(const [, fn] of lista) fn();
  for(const v of V.vaskor) if(v.lage === 'tappad'){ const bb = Math.abs(Math.sin(T.t * 6)) * 4; skylt('!', sx(v.x), sy(v.y - 6) - bb, '#ffd24a'); }   // väskan som trillade av (s3)
  if(rontgenRedo() && !T.koLage){ const bb = Math.abs(Math.sin(T.t * 3)) * 4; skylt(tr(['X-ray!', 'Röntgen!']), sx(R.kontrollX[0]), sy(204) - bb, '#9cf0ff', 'skanner'); }
  // skylten vid köns slut (rapporten u2): de första gångerna och när kön har varit full
  const pk = W.prisKo();
  if(s.kontroller > 0 && s.ko.length && s.guide.klar && !T.koLage && pk != null && (T.koLapp || s.ko.length <= W.KO_START.length + 2 || V.t - V.koFullT < 20)){
    const [c, r] = s.ko[s.ko.length - 1];
    T.koTurbo = null;
    const ex = sx(R.KO.x0 + c * R.KO.r + R.KO.r / 2), ey = sy(R.KO.y0 + r * R.KO.r) - 4;
    if(T.koLapp && !W.turbo()) T.koTurbo = skylt(tr(['Rush hour · {0}', 'Rusningstid · {0}'], 30), ex, ey - 30, '#9cc8f0', 'turbo', 'biljett');   // ⚡ när det är trångt (u5/p4)
    skylt(T.koLapp ? tr(['Queue full! Drag it out · {0}', 'Kön är full! Dra ut den · {0}'], fmt(pk)) : tr(['Drag out the queue · {0}', 'Dra ut kön · {0}'], fmt(pk)), sx(R.KO.x0 + c * R.KO.r + R.KO.r / 2), sy(R.KO.y0 + r * R.KO.r) - 4, '#fff8ec', 'mynt');
  }
  // planen i luften, molnen och flytande siffror
  for(const p of iLuften) ritaPlan(p);
  ritaNattVader();
  ritaNyPil();
  for(const [i, m] of T.moln.entries()){ m[0] -= 7.2 * (i + 1) * T.dt; if(m[0] < -60) m[0] = 200; ritK(R.molnskugga(i), m[0] + 6, m[1] + 14); ritK(R.moln(i), m[0], m[1]); }
  for(const f of V.flyt){ const a = 1 - (V.t - f.t) / 1.5, x = sx(f.x), y = Math.max(VY0 + 18, sy(f.y) - (V.t - f.t) * 30);   // stiger inte in i toppraden (a2)
    g.globalAlpha = Math.max(0, a); if(f.ikon) rit(R.ikon(f.ikon), x - 34, y - 16); txt(f.text, x, y, { size: 15, bold: true, farg: '#fff0a0', kant: INK }); g.globalAlpha = 1; }
}
function startaTurbo(plats){ const s = S(); s.turbo = Math.max(NU(), s.turbo) + 600000; spela('kop'); h('turbo', { plats }); }
// En liten skylt med pil nedåt mot (cx, y): text, bakgrund, valfri ikon (skärmpunkter)
function skylt(text, cx, y, bg, ikon, ikon2){
  const tw = textBredd(text, 12, true), iw = ikon ? 22 : 0, i2 = ikon2 ? 22 : 0, w = jamn(tw + 14 + iw + i2), h = 24, x = jamn(Math.max(4, Math.min(Wd - 4 - (tw + 14 + iw + i2), cx - w / 2))), y0 = jamn(y - h - 6);
  g.fillStyle = '#2a1c1e'; g.fillRect(x, y0, w, h); g.fillRect(jamn(cx) - 6, y0 + h, 12, 2); g.fillRect(jamn(cx) - 4, y0 + h + 2, 8, 2); g.fillRect(jamn(cx) - 2, y0 + h + 4, 4, 2);
  g.fillStyle = bg; g.fillRect(x + 2, y0 + 2, w - 4, h - 4); g.fillRect(jamn(cx) - 4, y0 + h - 2, 8, 2); g.fillRect(jamn(cx) - 2, y0 + h, 4, 2);
  if(ikon) rit(R.mini(ikon), x + 4, y0 + 2);
  txt(text, x + 7 + iw, y0 + h / 2, { size: 12, bold: true, farg: INK });
  if(ikon2) rit(R.mini(ikon2), x + w - 24, y0 + 2);
  return { x, y: y0, w, h: h + 6 };
}
function plus(cx, cy){
  cx = jamn(cx); cy = jamn(cy);
  g.fillStyle = 'rgba(42,28,30,.45)'; g.fillRect(cx - 8, cy - 4, 16, 8); g.fillRect(cx - 4, cy - 8, 8, 16);
  g.fillStyle = '#fff8ec'; g.fillRect(cx - 6, cy - 2, 12, 4); g.fillRect(cx - 2, cy - 6, 4, 12);
}
function ritaPlan(p){
  const s = S(), cx = p.x, cy = p.y - (p.z || 0);
  const sv = p.svang && V.t - p.svang.t < 0.14 ? p.svang : null, VINK = [90, 270, 180, 0];
  let d = sv ? ((VINK[sv.fran] - VINK[p.dir] + 540) % 360) - 180 : 0;
  const sned = Math.abs(d) === 90 ? d / 2 : 0, c = R.plan(p.klass, p.dir, p.extra ? 'rod' : s.farg, T.fi >> 1, sned), sk = R.planSkugga(p.klass, p.dir, sned);   // svängen ritas i rena bildpunkter
  ritK(sk, p.x - (sk.width >> 1) + 3 + (p.z || 0) * 0.5, p.y - (sk.height >> 1) + 3);
  ritK(c, cx - (c.width >> 1), cy - (c.height >> 1));
  if(p.lage === 'service'){
    ritK(R.tankbil(), R.gateX(p.g) + 5, K.STAND - 4);
    const w = 26, x = sx(R.gateX(p.g) - 13), y = sy(K.STAND - (R.PLANMATT[p.klass][0] >> 1) - 9);
    R.matare(g, x, y, w, 4, p.service, 'orange');
    { const hx0 = sx(R.gateX(p.g) + 8), hx1 = sx(R.gateX(p.g) + 1), hy = sy(K.STAND + 2);   // slangen och bränslebubblor (a9)
      g.fillStyle = '#2a1c1e'; for(let xx = hx1; xx <= hx0; xx += 2){ const sag = Math.round(Math.sin((xx - hx1) / Math.max(2, hx0 - hx1) * Math.PI) * 2) * 2; g.fillRect(xx, hy + sag, 2, 2); }
      for(let k = 0; k < 3; k++){ const a = (T.t * 1.2 + k / 3) % 1, bx = sx(R.gateX(p.g) + 12 + k * 3), by = sy(K.STAND - 2) - Math.round(a * 14) * 2;
        g.globalAlpha = 1 - a; g.fillStyle = k === 1 ? '#f8c050' : '#fff8ec'; g.fillRect(jamn(bx), jamn(by), 4, 4); g.globalAlpha = 1; } }
    if(s.pers.markpersonal === 0 || !s.guide.klar){ const b = Math.abs(Math.sin(T.t * 5)) * 6; rit(R.ikon('tanka'), sx(R.gateX(p.g)) - 16, y - 38 - b); }
    else ritF(figur(W.LOOK.mark, 2, 'vinka', T.fi >> 3), R.gateX(p.g) + 13, K.STAND + 16);
  }
  if(p.charter && p.z < 1) skylt(tr(['Charter ×4', 'Charter ×4']), sx(cx), sy(cy - 16), '#ffd24a');   // en skylt, inte en ikon som ser ut som ett plan till (u2)
}
// tryckytor på kartan (läggs innan HUD så att HUD vinner)
function kartYtor(){
  const s = S(), Z = (xb, yb, wb, hb, fn, id) => yta(sx(xb), sy(yb), wb * 2, hb * 2, fn, id);
  Z(R.BAND.x0 - 2, 244, 192 - R.BAND.x0 + 2, 52, () => W.checkaIn('du'), 'incheck');
  if(s.kontroller > 0) Z(56, 200, 90, 24, () => { if(rontgenRedo()) startaRontgen(); else W.skanna('du'); }, 'kontroll');
  if(s.kontroller > 0 && s.guide.klar) Z(R.KO.x0, R.KO.y0, R.KO.kol * R.KO.r, R.KO.rad * R.KO.r, () => startaKoLage(), 'ko');
  else if(s.guide.klar) Z(80, 204, 34, 24, () => oppna('bygg'), 'byggkontroll');
  if(s.guide.klar){
    if(s.stn.bagage > 0 || s.niva >= D.STATIONER.bagage.niva) Z(R.BAND.x0 - 2, R.BAND.y - 6, 192 - R.BAND.x0 + 2, 12, () => oppna('station', { id: 'bagage' }), 'band');
    for(let i = s.diskar; i < Math.min(4, s.diskar + 1); i++) if(D.DISKAR[i] && s.niva >= D.DISKAR[i].niva) Z(R.diskX(i) - 11, DISK_Y - 2, 22, 16, () => oppna('bygg'), 'byggdisk');
    for(const [id, [x0, x1]] of Object.entries(R.BUTIK)) if(s.stn[id] > 0 || s.niva >= D.STATIONER[id].niva) Z(x0, 172, x1 - x0, 26, () => oppna('station', { id }), 'butik' + id);
    PYNT_PLATS.forEach(([x, y], i) => Z(x - 7, y - 10, 14, 20, () => oppna('pynt', { plats: i }), 'pynt' + i));   // mellan gatediskarna, inte under dem
    for(let i = 0; i < s.gater; i++) Z(R.gateX(i) - 9, K.LO, 18, 18, () => oppna('gate', { g: i }), 'gatedisk' + i);
  }
  for(let i = 0; i < s.gater; i++) Z(R.gateX(i) - 16, K.TAXI + 6, 32, K.V1 - K.TAXI - 6, () => { if(!W.tanka(i) && s.guide.klar) oppna('gate', { g: i }); }, 'plan' + i);
  for(const v of V.vaskor) if(v.lage === 'tappad') Z(v.x - 10, v.y - 14, 20, 20, () => W.plockaVaska(v.id), 'tappad' + v.id);   // s3
  const kt = T.koTurbo; if(kt) yta(kt.x - 4, kt.y - 6, kt.w + 8, kt.h + 8, () => {
    if(s.biljetter < 30){ spela('oj'); toast(tr(['Not enough tickets.', 'Inte tillräckligt med biljetter.']), 'biljett'); oppna('butik', null, 'biljetter'); return; }
    s.biljetter -= 30; startaTurbo('ko'); T.koLapp = false; T.koTurbo = null; W.spara(); toast(tr(['Rush hour! Double income for 10 minutes.', 'Rusningstid! Dubbla intäkter i 10 minuter.']), 'turbo'); }, 'koturbo');
}

const vidDisken = (i) => { const d = V.disk[i], f = d?.fig && V.folk.find(x => x.id === d.fig); return !!f && f.lage === 'vidDisk'; };

// ================= säkerhetskön: spelaren drar den längre =================
function startaKoLage(){
  T.koLapp = false;
  const s = S(); if(s.kontroller <= 0) return;
  stang(); T.koLage = true;
  const mitt = R.KO.y0 + R.KO.rad * R.KO.r / 2, synligt = (VY1 - VY0) / 2;
  T.cam = Math.max(0, Math.min(T.maxCam, mitt - synligt / 2));
}
function ritaKoLage(){
  const s = S(), p = 0.55 + 0.35 * Math.abs(Math.sin(T.t * 4));
  for(const [c, r] of W.koGrannar()) ritK(R.byggplats(12, 12), R.KO.x0 + c * R.KO.r, R.KO.y0 + r * R.KO.r, p);
  if(s.ko.length > W.KO_START.length){ const [c, r] = s.ko[s.ko.length - 1]; g.strokeStyle = `rgba(255,240,160,${p})`; g.lineWidth = 2; g.strokeRect(sx(R.KO.x0 + c * R.KO.r) + 1, sy(R.KO.y0 + r * R.KO.r) + 1, R.KO.r * 2 - 2, R.KO.r * 2 - 2); }
}
function ritaKoPanel(){
  const s = S(), y0 = MALY - 6, mw = Wd - 16, pris = W.prisKo();
  rit(R.panel(Math.ceil(Wd / 2), Math.ceil((Hd - y0) / 2) + 1), 0, y0);
  rit(R.lapp(mw >> 1, 16, false), 8, MALY);
  rit(R.ikon('skanner'), 12, MALY);
  txt(tr(['Drag from the end of the queue to make it longer.', 'Dra från köns slut för att göra den längre.']), 48, MALY + 10, { size: 12, bold: true, max: mw - 46 });
  txt((pris != null ? tr(['Next square: {0} coins', 'Nästa ruta: {0} mynt'], fmt(pris)) : tr(['The queue is as long as it gets.', 'Kön är så lång den kan bli.'])) + ' · ' + tr(['Room for {0}', 'Plats för {0}'], W.koPlatser()), 48, MALY + 24, { size: 11, farg: INK2, max: mw - 46 });
  knapp(8, NAVY, Wd - 16, 52, tr(['Done', 'Klar']), () => { T.koLage = false; }, { farg: 'gron', id: 'koklar' });
}
const kartPunkt = (x, y) => [x / 2 - OX, (y - Y0) / 2 + T.cam];
function koRuta(x, y){
  const [xb, yb] = kartPunkt(x, y), c = Math.floor((xb - R.KO.x0) / R.KO.r), r = Math.floor((yb - R.KO.y0) / R.KO.r);
  return c >= 0 && c < R.KO.kol && r >= 0 && r < R.KO.rad ? [c, r] : null;
}
// fingret på en ruta: bredvid slutet = bygg den, på rutan före slutet = dra tillbaka (ta bort sista)
function koDra(rr){
  const ko = S().ko, n = ko.length, lika = (a) => a && a[0] === rr[0] && a[1] === rr[1];
  if(W.koGrannar().some(lika)){ if(W.koLagg(rr[0], rr[1])){ spela('bygg'); return true; } return false; }
  if(n > W.KO_START.length && lika(ko[n - 2])){ if(W.koTaBort()){ spela('klick'); return true; } }
  return false;
}

// ================= HUD, målet och knappraden =================
function ritaHUD(){
  const s = S(), y = ST + 6, hh = 44;
  // nivån
  const nw = 84; rit(R.bricka(nw >> 1, hh >> 1), 8, y);
  rit(R.ikon('plan'), 12, y + 1);
  txt(tr(['Lv {0}', 'Nv {0}'], s.niva), 48, y + 16, { size: 15, bold: true, farg: '#fff0a0' });
  const m = W.aktuellaMal(); R.matare(g, 16, y + 32, 34, 4, m.length ? m.filter(W.malKlart).length / m.length : 1, 'gul');
  yta(8, y, nw, hh, () => { spela('klick'); oppna('mal'); }, 'hudniva');
  // mynt och biljetter
  const rest = Wd - 16 - 16 - 96 - nw, mw = jamn(rest * 0.56), bw = jamn(rest - mw - 4);
  const mx = 8 + nw + 4; rit(R.bricka(mw >> 1, hh >> 1), mx, y); rit(R.ikon('mynt'), mx + 4, y + 6);
  T.hudMynt = { x: mx + 20, y: y + 22 };
  if(T.visMynt == null || T.visMynt > s.mynt || s.mynt - T.visMynt > 1e7) T.visMynt = s.mynt; else T.visMynt += Math.max(1, (s.mynt - T.visMynt) * 0.12); if(T.visMynt > s.mynt) T.visMynt = s.mynt;
  const st = T.t - T.studs, dy = st < 0.3 ? -Math.round(Math.sin(st / 0.3 * Math.PI) * 4) : 0;
  txt(fmt(Math.round(T.myntFlyg.length ? T.visMynt : (T.visMynt = s.mynt))), mx + 40, y + 22 + dy, { size: 16, bold: true, farg: '#fff8ec', max: mw - 44 });
  yta(mx, y, mw, hh, () => { spela('klick'); oppna('butik', null, 'biljetter'); h('butik_oppnad', { plats: 'hud_mynt' }); }, 'hudmynt');
  const bx = mx + mw + 4; rit(R.bricka(bw >> 1, hh >> 1), bx, y); rit(R.ikon('biljett'), bx + 2, y + 6);
  { const bt = fmt(s.biljetter); let bs = 16; while(bs > 11 && textBredd(bt, bs, true) > bw - 42) bs--; txt(bt, bx + 36, y + 22, { size: bs, bold: true, farg: '#fff8ec' }); }
  yta(bx, y, bw, hh, () => { spela('klick'); oppna('butik', null, 'biljetter'); h('butik_oppnad', { plats: 'hud_biljetter' }); }, 'hudbilj');
  const gx = Wd - 8 - 48 - 4 - 48;
  knapp(gx, y, 48, 44, '', () => oppna('gava'), { ikon: 'gava', farg: W.gavaIdag() ? 'gul' : 'natt', id: 'hudgava' });
  if(prickPa() === 'gava') rit(R.prick(), gx + 36, y - 2);
  knapp(Wd - 8 - 48, y, 48, 44, '', () => oppna('meny'), { ikon: 'meny', farg: 'natt', id: 'hudmeny' });
  // andra raden: uppdragen och turbon
  if(s.guide.klar){
    const uy = y + hh + 6;
    knapp(8, uy, 48, 40, '', () => oppna('uppdrag'), { ikon: 'uppdrag', farg: W.uppdragVantar() ? 'gul' : 'natt', id: 'hudupp' });
    if(prickPa() === 'uppdrag') rit(R.prick(), 8 + 36, uy - 2);
    txt(tr(['Missions', 'Uppdrag']), 8 + 24, uy + 50, { size: 11, bold: true, align: 'center', farg: '#fff8ec', kant: 'rgba(43,34,56,.75)' });
    if(W.turbo()){ const kvar = (s.turbo - NU()) / 1000; rit(R.bricka(52, 20), 62, uy); rit(R.ikon('turbo'), 64, uy + 4); txt('×2  ' + W.tidText(kvar), 100, uy + 20, { size: 13, bold: true, farg: '#fff0a0' }); }
    else if(W.forstaKlass()){ rit(R.bricka(40, 20), 62, uy); rit(R.ikon('stol'), 64, uy + 4); txt('×2', 100, uy + 20, { size: 13, bold: true, farg: '#fff0a0' }); }
  }
}
const navRuta = (i) => { const w = Math.floor((Wd - 16 - 24) / 4 / 2) * 2; return { x: 8 + i * (w + 8), y: NAVY, w, h: 52 }; };
const NAV = [['hammare', ['Build', 'Bygg'], 'bygg', 'gron'], ['personal', ['Staff', 'Personal'], 'personal', 'gron'], ['karta', ['Map', 'Karta'], 'karta', 'bla'], ['butik', ['Shop', 'Butik'], 'butik', 'gul']];
function ritaBotten(){
  const s = S(), y0 = MALY - 6;
  rit(R.panel(Math.ceil(Wd / 2), Math.ceil((Hd - y0) / 2) + 1), 0, y0);
  // målet
  const m = W.aktuellaMal(), ej = m.find(x => !W.malKlart(x)), mw = Wd - 16;
  rit(R.lapp(mw >> 1, 16, false), 8, MALY);
  if(s.varldKlar){ rit(R.ikon('krona'), 12, MALY); txt(W.nastaFlygplats() ? tr(['World Airport complete! Tap to move to a new airport.', 'Världsflygplatsen är klar! Tryck för att flytta till en ny flygplats.']) : tr(['Every airport is complete! More is coming in an update.', 'Alla flygplatser är klara! Mer kommer i en uppdatering.']), 48, MALY + 16, { size: 13, bold: true, max: mw - 50 }); }
  else if(ej){
    const [v, n] = W.malVarde(ej);
    rit(R.ikon(W.malIkon(ej)), 14, MALY);
    txt(W.malText(ej), 50, MALY + 16, { size: 13, bold: true, max: mw - 150 });
    R.matare(g, 8 + mw - 98, MALY + 10, 26, 6, v / n, 'gron');
    txt(`${fmt(Math.min(v, n))}/${fmt(n)}`, 8 + mw - 8, MALY + 16, { size: 12, bold: true, align: 'right', farg: INK2 });
    const klara = m.filter(W.malKlart).length; for(let i = 0; i < m.length; i++){ g.fillStyle = i < klara ? '#8cc96b' : '#d8c4a0'; g.fillRect(8 + mw - 98 + i * 12, MALY + 26, 10, 2); }
  }
  yta(8, MALY, mw, 32, () => { spela('klick'); oppna(s.varldKlar ? 'varldKlar' : 'mal'); if(!s.guide.klar && s.guide.steg === 8) guideKlar(); }, 'malrad');
  NAV.forEach(([ik, t, mod, farg], i) => { const r = navRuta(i), id = 'nav' + mod, nere = T.tryck && T.tryck.id === id && T.tryck.inne;
    rit(R.platta(r.w >> 1, r.h >> 1, farg, nere), r.x, r.y);
    const dy = nere ? 4 : 0;
    rit(R.ikon(ik), r.x + (r.w >> 1) - 16, r.y + 2 + dy);
    txt(tr(t), r.x + r.w / 2, r.y + 38 + dy, { size: 12, bold: true, align: 'center', farg: farg === 'gul' ? INK : '#fff8ec', kant: farg === 'gul' ? null : 'rgba(43,34,56,.55)', max: r.w - 6 });
    yta(r.x, r.y, r.w, r.h, () => { spela('klick');
      oppna(mod, null, mod === 'butik' ? 'kop' : null);
      if(mod === 'butik') h('butik_oppnad', { plats: 'nav' });
      if(!s.guide.klar && ((s.guide.steg === 4 && mod === 'bygg') || (s.guide.steg === 6 && mod === 'karta'))) guideNasta();
    }, id);
    if(prickPa() === mod) rit(R.prick(), r.x + r.w - 14, r.y - 2);
  });
}
// Bara en röd prick åt gången (rapporten u1): det som för spelet framåt går först.
function prickPa(){
  const s = S();
  if(s.guide.klar){ if(kanOppnaRutt()) return 'karta'; if(nagotAttBygga()) return 'bygg'; if(W.uppdragVantar()) return 'uppdrag'; if(W.gavaIdag()) return 'gava'; }
  if(startpaketAktivt()) return 'butik';
  return null;
}
function nagotAttBygga(){
  const s = S();
  return [W.prisDisk() != null && D.DISKAR[s.diskar]?.niva <= s.niva && W.prisDisk(), W.prisKontroll() != null && D.KONTROLLER[s.kontroller]?.niva <= s.niva && W.prisKontroll(),
    W.prisGate() != null && D.GATER[s.gater]?.niva <= s.niva && W.prisGate(),
    ...Object.keys(D.STATIONER).map(id => s.niva >= D.STATIONER[id].niva && W.prisStation(id))].some(p => p && s.mynt >= p);
}
const kanOppnaRutt = () => { const r = W.nastaRutt(); return r && S().niva >= r.niva && S().mynt >= r.pris; };

// ================= menyerna =================
let MR = null;
function ruta(titel, hojd, o = {}){
  g.fillStyle = 'rgba(43,34,56,.6)'; g.fillRect(0, 0, Wd, Hd);
  yta(0, 0, Wd, Hd, () => { if(!o.lasa) stang(); }, 'bakom');
  const w = jamn(Math.min(Wd - 16, 384)), maxH = Hd - ST - SB - 28;
  const hh = jamn(Math.min(maxH, hojd)), x = jamn((Wd - w) / 2), y = jamn(Math.max(ST + 14, (Hd - hh) / 2));
  rit(R.kort(w >> 1, hh >> 1), x, y);
  yta(x, y, w, hh, () => {}, 'ruta');
  txt(titel, x + 14, y + 12, { size: 15, bold: true, farg: '#fff8ec', max: w - 70 });
  if(!o.lasa) knapp(x + w - 46, y - 10, 40, 34, '', stang, { ikon: 'stang', farg: 'natt', id: 'stang' });
  MR = { x, y, w, h: hh, inre: { x: x + 12, y: y + 30, w: w - 44, h: hh - 40 } };
  return MR;
}
function rad(x, y, w, ikon, titel, text, knTxt, fn, o = {}){
  const hh = o.h || 70;
  rit(R.lapp(w >> 1, hh >> 1, !!o.markera), x, y);
  if(ikon) { rit(R.fack(hh >= 46 ? 20 : 18), x + (hh >= 46 ? 6 : 8), y + (hh >> 1) - (hh >= 46 ? 20 : 18)); rit(R.ikon(ikon), x + (hh >= 46 ? 10 : 10), y + (hh >> 1) - 16); }
  const tx = x + (ikon ? 52 : 12), kbw = knTxt != null ? (o.kbw || 100) : 0;
  const tmax = w - (tx - x) - kbw - 12; let ts = 14; while(ts > 11 && textBredd(titel, ts, true) > tmax) ts--;
  txt(titel, tx, text ? y + 16 : y + (hh >> 1), { size: ts, bold: true, max: tmax });
  if(text){ const mx = w - (tx - x) - kbw - 12, ryms = Math.max(1, Math.floor((hh - 43) / 13) + 1); let sz = 12; while(sz > 10 && antalRader(text, mx, sz) > ryms) sz--;
    txtBryt(text, tx, y + 33, mx, { size: sz, farg: INK2, rad: sz + 1 }); }
  if(knTxt != null) return knapp(x + w - kbw - 6, y + (hh >> 1) - 20, kbw, 40, knTxt, fn, { farg: o.farg || 'gron', av: o.av, varfor: o.varfor, id: o.id || titel + knTxt, ikon: o.kIkon, size: 14 });
  return null;
}
function lista(rader, radH = 70){
  const Ri = MR.inre, hs = rader.map(r => r.h || radH), tot = hs.reduce((a, h) => a + h, 0);
  T.mmax = Math.max(0, tot - Ri.h); T.mscroll = Math.max(0, Math.min(T.mmax, T.mscroll));
  g.save(); g.beginPath(); g.rect(Ri.x - 4, Ri.y, Ri.w + 8, Ri.h); g.clip();
  const klipp = KN.length;
  let yy = Ri.y - T.mscroll;
  rader.forEach((r, i) => { const y = yy; yy += hs[i]; if(y + hs[i] < Ri.y || y > Ri.y + Ri.h) return; r(Ri.x, y, Ri.w); });
  KN = KN.slice(0, klipp).concat(KN.slice(klipp).filter(k => k.y + k.h / 2 > Ri.y && k.y + k.h / 2 < Ri.y + Ri.h));
  g.restore();
  if(T.mmax > 0){ const sh = Ri.h * Ri.h / tot; g.fillStyle = '#b09878'; g.fillRect(Ri.x + Ri.w + 4, Ri.y + (Ri.h - sh) * T.mscroll / T.mmax, 4, sh); }
}
const prisKn = (p) => p == null ? null : fmt(p);
function ritaModal(){
  const m = T.modal; if(!m) return;
  KN = [];
  ({ bygg: mBygg, personal: mPersonal, karta: mKarta, butik: mButik, meny: mMeny, sprak: mSprak, fler: mFler, kompisar: mKompisar, gava: mGava, uppdrag: mUppdrag,
    mal: mMal, rontgen: mRontgen, valkommen: mValkommen, erbj: mErbj, niva: mNiva, varldKlar: mVarldKlar, belon: mBelon, notis: mNotis, gate: mGate, pynt: mPynt, station: mStation, hangar: mHangar, dela: mDela })[m]?.();
}
// en rad för en sak som byggs med mynt
function byggRad(ikon, titel, text, pris, niva, fn, id, markera){
  return (x, y, w) => {
    const s = S();
    if(pris == null) return rad(x, y, w, 'bock', titel, tr(['Fully built.', 'Färdigbyggt.']), null, null, { h: 64 });
    if(s.niva < niva) return rad(x, y, w, 'las', titel, tr(['Opens at level {0}.', 'Öppnas på nivå {0}.'], niva), null, null, { h: 64 });
    const k = pris === 0 ? rad(x, y, w, ikon, titel, text, tr(['Free', 'Gratis']), fn, { id, markera, farg: 'gul' }) : rad(x, y, w, ikon, titel, text, fmt(pris), fn, { av: s.mynt < pris, varfor: fattasMynt(pris), kIkon: 'mynt', id, markera });
    if(id === 'bdisk') T.guideKop = k;
    return k;
  };
}
const arMal = (t, id) => W.aktuellaMal().some(m => m.t === t && (!id || m.id === id) && !W.malKlart(m));
function mBygg(){
  ruta(tr(['Build', 'Bygg']), Hd);
  const s = S(), poster = [];
  const P = (ikon, titel, text, pris, niva, fn, id, mal) => poster.push({ ikon, titel, text, pris, niva, fn, id, mal });
  const d = D.DISKAR[s.diskar], kn = D.KONTROLLER[s.kontroller], ga = D.GATER[s.gater];
  P('disk', tr(['Check-in desk {0}', 'Incheckningsdisk {0}'], Math.min(4, s.diskar + 1)), tr(['More travellers checked in at the same time.', 'Fler resenärer checkas in samtidigt.']), d ? (W.guideDiskGratis() ? 0 : d.pris) : null, d ? d.niva : 0, () => { if(W.byggDisk() && !s.guide.klar && s.guide.steg === 5){ guideNasta(); stang(); } }, 'bdisk', arMal('disk'));
  P('skanner', s.kontroller ? tr(['Security lane {0}', 'Säkerhetskontroll {0}'], s.kontroller + 1) : tr(['Security check', 'Säkerhetskontroll']), tr(['Bigger planes need a security check. More lanes, shorter queues.', 'Större plan kräver säkerhetskontroll. Fler kontroller, kortare köer.']), kn ? kn.pris : null, kn ? kn.niva : 0, () => W.byggKontroll(), 'bkon', arMal('kontroll'));
  if(s.kontroller > 0){ const pk = W.prisKo(); P('skanner', tr(['Security queue', 'Säkerhetskö']), tr(['Room for {0}. Drag the queue longer: more travellers can wait.', 'Plats för {0}. Dra ut kön: fler resenärer kan vänta.'], W.koPlatser()), pk, 0, () => startaKoLage(), 'bko'); }
  P('gate', tr(['Gate {0}', 'Gate {0}'], bokstav(Math.min(5, s.gater))), tr(['One more plane flying at the same time.', 'Ett plan till som flyger samtidigt.']), ga ? ga.pris : null, ga ? ga.niva : 0, () => W.byggGate(), 'bgate', arMal('gate'));
  for(const [id, st] of Object.entries(D.STATIONER)){
    const lv = s.stn[id], p = W.prisStation(id);
    P(st.ikon, lv ? tr(['{0}, level {1}', '{0}, nivå {1}'], tr(st.namn), lv + 1) : tr(st.namn), tr(st.text, st.per * Math.max(1, lv + 1)), p, st.niva, () => W.byggStation(id), 'bst' + id, arMal('station', id));
  }
  const nb = D.BANA[s.bana + 1];
  P('bana', nb ? tr(nb.namn) : tr(D.BANA[s.bana].namn), tr(['Bigger planes need a longer runway.', 'Större plan kräver en längre bana.']), nb ? nb.pris : null, nb ? nb.niva : 0, () => W.byggBana(), 'bbana', arMal('bana'));
  P('bana', tr(D.BANA_B.namn), tr(['Two planes can land and take off at the same time.', 'Två plan kan landa och lyfta samtidigt.']), s.banaB ? null : D.BANA_B.pris, D.BANA_B.niva, () => W.byggBanaB(), 'bbanab', arMal('banaB'));
  const pyntRad = ((x, y, w) => rad(x, y, w, 'bank', tr(['Decorate the lounge', 'Ställ ut i loungen']), tr(['Benches, plants and more: every item raises ticket prices.', 'Bänkar, växter och mer: varje sak höjer biljettpriset.']), '›', () => oppna('pynt', { plats: Math.max(0, s.pynt.indexOf(null)) }), { farg: 'bla', kbw: 60, id: 'bpynt' }));
  pyntRad.h = 76;
  for(let i = 0; i < s.gater; i++){ const k = s.klass[i] || 0, pd = D.PLAN[k + 1];
    poster.push({ rad: planRad(i), titel: tr((pd || D.PLAN[k]).namn), pris: pd ? pd.pris : null, niva: pd ? pd.niva : 0, krav: !!pd && s.bana < pd.bana, mal: arMal('plan') }); }
  { const kab = Array.from({ length: s.gater }, (_, i) => [W.prisKabin(i), i]).filter(([p]) => p != null).sort((a, b) => a[0] - b[0])[0];   // den billigaste gatens stolar
    if(kab) P('stol', kabinTitel(kab[1]), kabinText(kab[1]), kab[0], 0, () => W.byggKabin(kab[1]), 'bkabin'); }
  // Grupperna (rapporten u3): det som går att köpa överst med nivåns mål först, sedan det man sparar till, de låsta ihopfällda
  const nu = [], spara = [], last = [], klar = [], ord = (a, b) => (b.mal - a.mal) || (a.pris - b.pris);
  for(const p of poster){ if(p.pris == null) klar.push(p); else if(p.krav || s.niva < p.niva) last.push(p); else if(s.mynt >= p.pris) nu.push(p); else spara.push(p); }
  nu.sort(ord); spara.sort(ord); last.sort((a, b) => a.niva - b.niva);
  const radAv = (p, text) => p.rad || byggRad(p.ikon, p.titel, text || p.text, p.pris, p.niva, p.fn, p.id, p.mal);
  const rader = [];
  if(nu.length){ rader.push(rubrik(tr(['You can build now', 'Kan byggas nu']))); for(const p of nu) rader.push(radAv(p)); }
  if(spara.length){ rader.push(rubrik(tr(['Save up for', 'Spara till'])));
    for(const p of spara){ const fattas = p.pris - s.mynt, tid = s.takt > 0 ? W.tidText(fattas / s.takt * 60) : null;
      rader.push(radAv(p, tid ? tr(['{0} more coins · about {1}', 'Fattas {0} mynt · ungefär {1}'], fmt(fattas), tid) : tr(['{0} more coins', 'Fattas {0} mynt'], fmt(fattas)))); } }
  rader.push(pyntRad);
  if(last.length){ const n0 = Math.min(...last.map(p => p.niva)), n1 = Math.max(...last.map(p => p.niva)), oppen = T.byggLas;
    const lr = (x, y, w) => rad(x, y, w, 'las', n0 === n1 ? tr(['Coming at level {0} ({1})', 'Kommer på nivå {0} ({1})'], n0, last.length) : tr(['Coming at levels {0}–{1} ({2})', 'Kommer på nivå {0}–{1} ({2})'], n0, n1, last.length),
      last.map(p => p.titel).join(', '), oppen ? '–' : '+', () => { T.byggLas = !T.byggLas; }, { farg: 'natt', kbw: 52, id: 'blast' });
    lr.h = 76; rader.push(lr); if(oppen) for(const p of last) rader.push(radAv(p)); }
  for(const p of klar) rader.push(radAv(p));
  lista(rader, 76);
}
const rubrik = (t) => { const f = (x, y) => txt(t, x + 4, y + 16, { size: 13, bold: true, farg: INK2 }); f.h = 30; return f; };

function planRad(i){
  return (x, y, w) => {
    const s = S(), k = s.klass[i] || 0, n = k + 1, pd = D.PLAN[n];
    const titel = tr(['Gate {0}: {1}', 'Gate {0}: {1}'], bokstav(i), tr(D.PLAN[k].namn));
    if(!pd) return rad(x, y, w, 'plan', titel, tr(['The biggest plane there is.', 'Det största planet som finns.']), null, null, { h: 64 });
    if(s.niva < pd.niva) return rad(x, y, w, 'las', titel, tr(['{0} ({1}) at level {2}.', '{0} ({1}) på nivå {2}.'], tr(pd.namn), tr(pd.typ), pd.niva), null, null, { h: 64 });
    if(s.bana < pd.bana) return rad(x, y, w, 'las', titel, tr(['{0} needs: {1}.', '{0} kräver: {1}.'], tr(pd.namn), gemen(tr(D.BANA[pd.bana].namn))), null, null, { h: 64 });
    return rad(x, y, w, 'plan', tr(['Gate {0}: {1}', 'Gate {0}: {1}'], bokstav(i), tr(pd.namn)), tr(['{0}, {1} seats (now {2}).', '{0}, {1} platser (nu {2}).'], tr(pd.typ), pd.pax, D.PLAN[k].pax), fmt(pd.pris), () => W.nyttPlanKlass(i, n), { av: s.mynt < pd.pris, varfor: fattasMynt(pd.pris), kIkon: 'mynt', id: 'bplan' + i, markera: arMal('plan') });
  };
}
// Finare stolar vid en gate: knappen finns i Bygg (den billigaste gaten) och i gatens egen ruta
const kabinText = (i) => tr(['Step {0} of {1} · +{2}% on tickets from this gate.', 'Steg {0} av {1} · +{2} % på biljetterna från den här gaten.'], (S().kabin[i] || 0) + 1, W.kabinMax(i), Math.round(KABIN.bonus * 100));
const kabinTitel = (i) => tr(['Nicer seats, gate {0}', 'Finare stolar, gate {0}'], bokstav(i));
function mGate(){
  const i = T.mdata.g, s = S(), p = V.plan[i], k = s.klass[i] || 0;
  ruta(tr(['Gate {0}', 'Gate {0}'], bokstav(i)), forstaKlassVinst() ? 524 : 452);
  const Ri = MR.inre;
  const c = R.planSida(k, s.farg, T.fi >> 1); rit(R.himmel(Ri.w >> 1, 39), Ri.x, Ri.y); rit(c, jamn(Ri.x + Ri.w / 2 - c.width), Ri.y + 66 - c.height * 2);
  txt(tr(D.PLAN[k].namn) + ' · ' + tr(D.PLAN[k].typ), Ri.x + Ri.w / 2, Ri.y + 92, { size: 15, bold: true, align: 'center', max: Ri.w });
  txt(tr(['{0} seats · {1} coins per seat', '{0} platser · {1} mynt per plats'], D.PLAN[k].pax, fmt(D.PLAN[k].biljett * W.biljettMult(null) * W.kabinMult(i))), Ri.x + Ri.w / 2, Ri.y + 114, { size: 12, align: 'center', farg: INK2, max: Ri.w });
  const lage = !p ? '' : { borta: tr(['In the air: back in {0}', 'I luften: tillbaka om {0}'], W.tidText(p.t)), landar: tr(['Landing', 'Landar']), avstig: tr(['Travellers getting off', 'Resenärerna stiger av']), service: tr(['Refuelling and loading bags', 'Tankas och lastas']), ombord: tr(['Boarding', 'Ombordstigning']), taxiUt: tr(['Taxiing out', 'Taxar ut']), startar: tr(['Taking off', 'Lyfter']) }[p.lage] || '';
  txt(lage, Ri.x + Ri.w / 2, Ri.y + 136, { size: 13, align: 'center', farg: GRON, max: Ri.w });
  planRad(i)(Ri.x, Ri.y + 156, Ri.w);
  const pk = W.prisKabin(i);
  if(pk != null) rad(Ri.x, Ri.y + 228, Ri.w, 'stol', kabinTitel(i), kabinText(i), fmt(pk), () => W.byggKabin(i), { av: s.mynt < pk, varfor: fattasMynt(pk), kIkon: 'mynt', id: 'gkabin', h: 64 });
  else rad(Ri.x, Ri.y + 228, Ri.w, 'bock', kabinTitel(i), k + 1 < D.PLAN.length ? tr(['A bigger plane has room for even nicer seats.', 'Ett större plan har plats för ännu finare stolar.']) : tr(['Fully built.', 'Färdigbyggt.']), null, null, { h: 64 });
  if(forstaKlassVinst()) rad(Ri.x, Ri.y + 300, Ri.w, 'stol', tr(shop.PRODUKTER.forstaklass.namn), forstaKlassVinst(), shop.pris('forstaklass'), () => kopIAP('forstaklass', 'gate'), { farg: 'gul', id: 'gatefk', h: 64, kbw: 92 });
}
function mStation(){
  const id = T.mdata.id, st = D.STATIONER[id], s = S();
  ruta(tr(st.namn), 300);
  const Ri = MR.inre;
  rit(R.ikon(st.ikon), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 8);
  txt(s.stn[id] ? tr(['Level {0} of 5', 'Nivå {0} av 5'], s.stn[id]) : tr(['Not built yet', 'Inte byggd än']), Ri.x + Ri.w / 2, Ri.y + 56, { size: 14, bold: true, align: 'center' });
  byggRad(st.ikon, s.stn[id] ? tr(['Upgrade', 'Uppgradera']) : tr(['Build', 'Bygg']), tr(st.text, st.per * Math.max(1, s.stn[id] + 1)), W.prisStation(id), st.niva, () => W.byggStation(id), 'sst' + id)(Ri.x, Ri.y + 80, Ri.w);
}
function mPynt(){
  const plats = T.mdata.plats, s = S();
  ruta(tr(['Decorate the lounge', 'Ställ ut i loungen']), 520);
  const Ri = MR.inre;
  txtBryt(tr(['Spot {0} of 5. Each item makes every ticket a little more expensive.', 'Plats {0} av 5. Varje sak gör varje biljett lite dyrare.'], plats + 1), Ri.x + 4, Ri.y + 8, Ri.w - 8, { size: 12, farg: INK2 });
  MR.inre = { x: Ri.x, y: Ri.y + 36, w: Ri.w, h: Ri.h - 36 };
  lista(R.PYNT.map(t => (x, y, w) => { const pd = D.PYNTDATA[t], har = s.pynt[plats] === t;
    if(s.niva < pd.niva) return rad(x, y, w, 'las', tr(pd.namn), tr(['Opens at level {0}.', 'Öppnas på nivå {0}.'], pd.niva), null, null);
    if(har) return rad(x, y, w, t, tr(pd.namn), tr(['+{0}% on tickets', '+{0} % på biljetterna'], pd.bonus), '', () => {}, { av: true, kIkon: 'bock', kbw: 60, id: 'ph' + t });
    rad(x, y, w, t, tr(pd.namn), tr(['+{0}% on tickets', '+{0} % på biljetterna'], pd.bonus) + (s.pynt[plats] ? ' · ' + tr(['replaces the old one', 'byter ut den gamla']) : ''), fmt(pd.pris), () => { if(W.stallUt(plats, t)) stang(); }, { av: s.mynt < pd.pris, varfor: fattasMynt(pd.pris), kIkon: 'mynt', id: 'pk' + t });
  }), 76);
}
const PERS_RAD = (id) => {
  const s = S(), n = s.pers[id];
  if(id === 'incheckare') return tr(['Checks in a traveller every {0} s per desk.', 'Checkar in en resenär var {0}:e s per disk.'], D.INCHECK_TAKT[Math.min(n + 1, D.INCHECK_TAKT.length - 1)]);
  if(id === 'markpersonal' && n) return tr(['A plane is ready in about {0} s.', 'Ett plan är klart på ungefär {0} s.'], Math.round(1 / D.MARK_FART[n]));
  return tr(D.PERSONAL[id].text);
};
function mPersonal(){
  ruta(tr(['Staff', 'Personal']), 520);
  const s = S();
  lista(Object.entries(D.PERSONAL).map(([id, pd]) => (x, y, w) => {
    const n = s.pers[id], max = n >= pd.pris.length - 1, titel = tr(pd.namn) + `  ${n}/${pd.pris.length - 1}`;
    if(s.niva < pd.niva) return rad(x, y, w, 'las', tr(pd.namn), tr(['Opens at level {0}.', 'Öppnas på nivå {0}.'], pd.niva), null, null);
    if(max) return rad(x, y, w, pd.ikon, titel, PERS_RAD(id), '', () => {}, { av: true, kIkon: 'bock', kbw: 60, id: 'pm' + id });
    const p = W.prisPersonal(id);
    rad(x, y, w, pd.ikon, titel, PERS_RAD(id), fmt(p), () => W.anstall(id), { av: s.mynt < p, varfor: fattasMynt(p), kIkon: 'mynt', id: 'pa' + id, markera: n === 0 && id === 'markpersonal' });
  }), 76);
}
// ---------- världskartan och rutterna ----------
function mKarta(){
  ruta(tr(['World map', 'Världskartan']), Hd);
  const s = S(), Ri = MR.inre, kw = jamn(Ri.w), kh = jamn(Math.min(220, Ri.h * 0.42));
  rit(R.varldskarta(kw >> 1, kh >> 1), Ri.x, Ri.y);
  const P = (o) => [Ri.x + o.x / 100 * kw, Ri.y + o.y / 100 * kh];
  const [hx, hy] = P(D.HEM), vr = W.veckansRutt();
  g.lineWidth = 2; g.setLineDash([6, 4]);
  for(const r of D.RUTTER) if(s.rutter.includes(r.id)){ const [x, y] = P(r); g.strokeStyle = r.id === vr ? '#f08a3c' : '#c23e3a'; g.beginPath(); g.moveTo(jamn(hx), jamn(hy)); g.lineTo(jamn(x), jamn(y)); g.stroke(); }
  g.setLineDash([]);
  const nasta = W.nastaRutt();
  for(const r of D.RUTTER){ const [x, y] = P(r), oppen = s.rutter.includes(r.id); rit(R.stadPrick(oppen, nasta && nasta.id === r.id), x - 10, y - 20);
    if(oppen || (nasta && nasta.id === r.id)) txt(tr(r.namn), x, y + 16, { size: 11, bold: true, align: 'center', farg: INK, kant: '#fdf0d8' }); }
  rit(R.ikon('plan'), hx - 16, hy - 16); txt(tr(D.HEM.namn), hx, hy + 20, { size: 11, bold: true, align: 'center', farg: '#fff8ec', kant: INK });
  // flygande plan på öppna rutter
  s.rutter.forEach((id, i) => { const r = D.RUTTER.find(x => x.id === id), [x, y] = P(r), t = (T.t * 0.15 + i * 0.37) % 1; g.fillStyle = '#fff8ec'; g.fillRect(jamn(hx + (x - hx) * t) - 2, jamn(hy + (y - hy) * t) - 2, 4, 4); });
  let yy = Ri.y + kh + 8;
  txt(tr(['Every open route: +{0}% on all tickets.', 'Varje öppen rutt: +{0} % på alla biljetter.'], Math.round(D.RUTT_BONUS * 100)), Ri.x + 4, yy + 8, { size: 12, farg: INK2, max: Ri.w });
  if(vr){ yy += 20; txt(tr(['Destination of the week: {0} (tickets ×1.5)', 'Veckans resmål: {0} (biljetter ×1,5)'], tr(D.RUTTER.find(r => r.id === vr).namn)), Ri.x + 4, yy + 8, { size: 12, bold: true, farg: '#c8642a', max: Ri.w }); }
  MR.inre = { x: Ri.x, y: yy + 22, w: Ri.w, h: Ri.y + Ri.h - yy - 22 };
  const rader = [];
  if(nasta){
    rader.push((x, y, w) => {
      if(s.niva < nasta.niva) return rad(x, y, w, 'las', tr(nasta.namn), tr(['Opens at level {0}.', 'Öppnas på nivå {0}.'], nasta.niva), null, null, { h: 64 });
      const perFlyg = D.PLAN[s.klass[0] || 0].pax * D.PLAN[s.klass[0] || 0].biljett * W.biljettMult(null), flyg = Math.max(1, Math.ceil((nasta.pris - s.mynt) / Math.max(1, perFlyg)));
      const ruttText = s.mynt < nasta.pris ? tr(['{0}/{1} coins, about {2} more flights.', '{0}/{1} mynt, ungefär {2} flyg till.'], fmt(s.mynt), fmt(nasta.pris), flyg) : tr(['New travellers and +{0}% on every ticket.', 'Nya resenärer och +{0} % på varje biljett.'], Math.round(D.RUTT_BONUS * 100));   // m6: vad som fattas
      rad(x, y, w, 'karta', tr(['Route to {0}', 'Rutt till {0}'], tr(nasta.namn)), ruttText, fmt(nasta.pris), () => { W.oppnaRutt(nasta.id); }, { av: s.mynt < nasta.pris, varfor: fattasMynt(nasta.pris), kIkon: 'mynt', id: 'rutt', markera: arMal('rutt', nasta.id), h: 64 });
    });
    if(s.niva >= nasta.niva && s.mynt < nasta.pris) rader.push((x, y, w) => { const b = W.biljettRest(nasta);
      rad(x, y, w, 'biljett', tr(['Open it now with tickets', 'Öppna nu med biljetter']), tr(['Uses your coins and {0} tickets for the rest.', 'Använder dina mynt och {0} biljetter för resten.'], b), String(b), () => { W.oppnaRutt(nasta.id, true); }, { farg: 'bla', kIkon: 'biljett', id: 'ruttb', h: 64 });
      if(b > s.biljetter && W.biljettRest(nasta) < 60 && !s.erbj.bunt && s.guide.klar){ s.erbj.bunt = NU(); h('erbjudande_visat', { plats: 'rutt_biljetter' }); } });
  }
  for(const r of D.RUTTER.filter(x => s.rutter.includes(x.id)).reverse()) rader.push((x, y, w) => rad(x, y, w, 'bock', tr(r.namn), r.id === vr ? tr(['Destination of the week: tickets ×1.5', 'Veckans resmål: biljetter ×1,5']) : tr(['Route open', 'Rutten är öppen']), null, null, { h: 52 }));
  lista(rader, 76);
}
// ---------- butiken ----------
const IAP_IKON = (k) => shop.PRODUKTER[k].ikon;
const startpaketAktivt = () => { const s = S(); return !!s.erbj.startpaket && !s.ager.startpaket && NU() - s.erbj.startpaket < 72 * 3600e3; };
async function kopIAP(k, plats){
  const r = await shop.kop(k, plats);
  if(r === 'ok'){ spela('kop'); konfetti(80); oppna('belon', { ikon: IAP_IKON(k), titel: tr(['Thank you!', 'Tack!']), text: tr(shop.PRODUKTER[k].text) }); W.spara(); }
  else if(r === 'web') toast(tr(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']), 'butik');
  else if(r === 'vantar') toast(tr(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']), 'klocka');
  else if(r === 'agt') toast(tr(['You already have this.', 'Du har redan det här.']), 'bock');
  else if(r === 'fel') toast(tr(['The purchase did not go through. Please try again.', 'Köpet gick inte igenom. Försök igen.']), 'info');
}
async function aterstallKop(){ const n = await shop.aterstall(); toast(n === 'web' ? tr(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : n === 'fel' ? tr(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : tr(['{0} purchases restored.', '{0} köp återställda.'], n), 'aterstall'); }
function iapRad(k){
  return (x, y, w) => {
    const s = S(), p = shop.PRODUKTER[k], ag = p.once && s.ager[k];
    rad(x, y, w, p.ikon, tr(p.namn), k === 'forstaklass' && !ag && forstaKlassVinst() ? tr(p.text) + ' ' + forstaKlassVinst() : tr(p.text), ag ? '' : shop.pris(k), () => kopIAP(k, 'butik'), { kIkon: ag ? 'bock' : null, farg: ag ? 'gra' : 'gul', av: ag, id: 'iap' + k, h: 76, kbw: 92 });
    if(p.marke && !ag){ const mt = k === 'startpaket' && s.erbj.startpaket ? W.tidText((s.erbj.startpaket + 72 * 3600e3 - NU()) / 1000) : tr(p.marke), mw = jamn(Math.min(100, textBredd(mt, 11, true) + 14)), mx = x + w - 8 - mw;
      g.fillStyle = INK; g.fillRect(mx - 2, y + 2, mw + 4, 18); g.fillStyle = k === 'helabolaget' ? '#4f7fa8' : '#f08a3c'; g.fillRect(mx, y + 4, mw, 14);
      txt(mt, mx + mw / 2, y + 11, { size: 11, bold: true, farg: '#fff8ec', align: 'center', max: mw - 4 }); }
  };
}
// Vad Första klass ger just den här spelaren (rapporten u4/p2): dubbla biljettintäkter ≈ det spelaren tjänar per minut nu
const forstaKlassVinst = () => { const t = S().takt || 0; return !W.forstaKlass() && t >= 5 ? tr(['About +{0} coins/min for you.', 'Ungefär +{0} mynt/min för dig.'], fmt(Math.round(t))) : ''; };
function biljettVara(ikon, titel, text, pris, fn, id){
  return (x, y, w) => rad(x, y, w, ikon, titel, text, String(pris), () => { if(S().biljetter < pris){ spela('oj'); toast(tr(['Not enough tickets.', 'Inte tillräckligt med biljetter.']), 'biljett'); T.mflik = 'biljetter'; return; } S().biljetter -= pris; fn(); W.spara(); }, { farg: 'bla', kIkon: 'biljett', id, h: 76, kbw: 92 });
}
function mButik(){
  ruta(tr(['Shop', 'Butik']), Hd);
  const s = S(), Ri = MR.inre;
  const flikar = [['kop', tr(['Offers', 'Erbjudanden'])], ['biljetter', tr(['Tickets', 'Biljetter'])], ['farger', tr(['Colours', 'Färger'])]];
  const fw = jamn((Ri.w - 16) / 3);
  flikar.forEach(([k, t], i) => knapp(Ri.x + i * (fw + 8), Ri.y, fw, 36, t, () => { T.mflik = k; T.mscroll = 0; }, { farg: T.mflik === k ? 'gul' : 'natt', id: 'flik' + k, size: 13 }));
  MR.inre = { x: Ri.x, y: Ri.y + 44, w: Ri.w, h: Ri.h - 44 };
  const rader = [];
  if(T.mflik === 'kop'){
    // Startpaketet överst medan det gäller (rapporten u4/p1)
    const ordning = startpaketAktivt() && !s.ager.startpaket ? ['startpaket', 'helabolaget', 'forstaklass', 'nattflyg', 'fargpaket'] : ['helabolaget', 'forstaklass', 'nattflyg', 'fargpaket', 'startpaket'];
    for(const k of ordning) if(k === 'fargpaket' && !nyheter()) continue; else if(k !== 'startpaket' || startpaketAktivt() || s.ager.startpaket || Q.has('allakop')) rader.push(iapRad(k));
    rader.push((x, y, w) => { knapp(x, y + 14, w, 42, tr(['Restore purchases', 'Återställ köp']), aterstallKop, { farg: 'natt', ikon: 'aterstall', id: 'aterstall', size: 14 }); });
    rader.push((x, y, w) => txtBryt(tr(['One-time purchases, no subscriptions and no ads. Purchases follow your Apple account.', 'Engångsköp, inga prenumerationer och ingen reklam. Köpen följer ditt Apple-konto.']), x + 4, y + 10, w - 8, { size: 12, farg: INK2 }));
  } else if(T.mflik === 'biljetter'){
    rader.push(iapRad('biljettficka')); rader.push(iapRad('biljettbunt'));
    rader.push(biljettVara('turbo', tr(['Rush hour', 'Rusningstid']), tr(['Double income and faster planes for 10 minutes.', 'Dubbla intäkter och snabbare plan i 10 minuter.']), 30, () => startaTurbo('butik'), 'turbo'));
    const myntFor = Math.max(500, Math.round((s.takt || 40) * 30));
    rader.push(biljettVara('mynt', tr(['{0} coins', '{0} mynt'], fmt(myntFor)), tr(['About half an hour of income.', 'Ungefär en halvtimmes intäkter.']), 50, () => { s.mynt += myntFor; spela('kassa'); h('vaxla'); }, 'vaxla'));
  } else {
    for(const f of D.FARGVAL.filter(farg10)) rader.push((x, y, w) => {
      const har = s.farger.includes(f.id), vald = s.farg === f.id;
      rit(R.lapp(w >> 1, 35, vald), x, y); rit(R.planSida(0, f.id, 0), x + 8, y + 12);
      txt(tr(f.namn), x + 90, y + 26, { size: 14, bold: true, max: w - 194 });
      if(vald) txt(tr(['Your colour', 'Din färg']), x + 90, y + 46, { size: 12, farg: GRON });
      if(har && !vald) knapp(x + w - 98, y + 14, 92, 40, tr(['Choose', 'Välj']), () => { s.farg = f.id; W.spara(); }, { farg: 'gron', id: 'fv' + f.id, size: 14 });
      else if(!har && f.handelse) txt(tr(['Event prize', 'Händelsepris']), x + w - 52, y + 34, { size: 12, bold: true, align: 'center', farg: '#c8642a' });
      else if(!har && f.kop === 'fargpaket') knapp(x + w - 98, y + 14, 92, 40, tr(shop.PRODUKTER.fargpaket.namn), () => { T.mflik = 'kop'; T.mscroll = 0; }, { farg: 'gul', id: 'fk' + f.id, size: 11 });
      else if(!har && f.kop) knapp(x + w - 98, y + 14, 92, 40, tr(shop.PRODUKTER[f.kop].namn), () => { T.mflik = 'kop'; if(!s.erbj.startpaket) s.erbj.startpaket = NU(); }, { farg: 'gul', id: 'fk' + f.id, size: 11 });
      else if(!har) knapp(x + w - 98, y + 14, 92, 40, String(f.biljetter), () => { if(s.biljetter < f.biljetter){ spela('oj'); toast(tr(['Not enough tickets.', 'Inte tillräckligt med biljetter.']), 'biljett'); return; } s.biljetter -= f.biljetter; s.farger.push(f.id); s.farg = f.id; spela('kop'); W.spara(); }, { farg: 'bla', ikon: 'biljett', id: 'fb' + f.id, size: 14 });
    });
  }
  lista(rader, 82);
}
// ---------- hangaren (s7): alla plan och färger, och vilket plan modellen i loungen visar ----------
function mHangar(){
  ruta(tr(['Hangar', 'Hangaren']), Hd);
  const s = S(), rader = [], egna = s.klass.slice(0, s.gater), harModell = s.pynt.includes('modell'), mk = W.modellKlass();
  rader.push(rubrik(tr(['Your planes', 'Dina plan'])));
  D.PLAN.forEach((p, k) => { const f = (x, y, w) => {
    const n = egna.filter(q => q === k).length, oppen = s.niva >= p.niva || n > 0, c = R.planSida(k, s.farg, 0);
    rit(R.lapp(w >> 1, 42, harModell && mk === k), x, y);
    rit(c, x + 6 + ((108 - c.width * 2) >> 1), y + 42 - c.height, oppen ? 1 : 0.3);
    const tx = x + 120, tw = w - 120 - (n ? 104 : 10);
    txt(tr(p.namn), tx, y + 18, { size: 14, bold: true, max: tw });
    const rad2 = !oppen ? tr(['Opens at level {0}.', 'Öppnas på nivå {0}.'], p.niva) : n ? tr(['{0} at your gates · {1} seats', '{0} vid dina gater · {1} platser'], n, p.pax) : tr(['Upgrade a gate to get it.', 'Uppgradera en gate för att få det.']);
    txtBryt(rad2, tx, y + 40, tw, { size: 12, farg: INK2, rad: 13 });
    if(!n) return;
    if(harModell && mk === k) return txt(tr(['In the lounge', 'I loungen']), x + w - 52, y + 42, { size: 12, bold: true, align: 'center', farg: GRON });
    if(!harModell && s.niva < D.PYNTDATA.modell.niva) return;
    knapp(x + w - 98, y + 22, 92, 40, tr(['Display', 'Ställ ut']), () => { s.modell = k; W.spara(); spela('klick');
      if(harModell){ toast(tr(['The model in the lounge is now a {0}.', 'Modellen i loungen är nu en {0}.'], tr(p.namn)), 'modell'); stang(); }
      else oppna('pynt', { plats: Math.max(0, s.pynt.indexOf(null)) }); }, { farg: 'bla', id: 'hm' + p.id, size: 14 });
  }; f.h = 90; rader.push(f); });
  if(!harModell) rader.push((x, y, w) => txtBryt(s.niva >= D.PYNTDATA.modell.niva ? tr(['Display a plane as a model in the lounge: it raises every ticket price.', 'Ställ ut ett plan som modell i loungen: det höjer varje biljettpris.']) : tr(['At level {0} you can display your planes as models in the lounge.', 'På nivå {0} kan du ställa ut dina plan som modeller i loungen.'], D.PYNTDATA.modell.niva), x + 4, y + 10, w - 8, { size: 12, farg: INK2 }));
  rader.push(rubrik(tr(['Your colours', 'Dina färger'])));
  for(const f of D.FARGVAL) rader.push((x, y, w) => {
    const har = s.farger.includes(f.id), vald = s.farg === f.id;
    rit(R.lapp(w >> 1, 35, vald), x, y); rit(R.planSida(0, f.id, 0), x + 8, y + 12, har ? 1 : 0.3);
    txt(tr(f.namn), x + 90, y + 26, { size: 14, bold: true, max: w - 194 });
    txt(vald ? tr(['Your colour', 'Din färg']) : har ? tr(['Unlocked', 'Upplåst']) : f.handelse ? tr(['Event prize', 'Händelsepris']) : tr(['Locked', 'Låst']), x + 90, y + 46, { size: 12, farg: vald || har ? GRON : INK2 });
    if(har && !vald) knapp(x + w - 98, y + 14, 92, 40, tr(['Choose', 'Välj']), () => { s.farg = f.id; W.spara(); }, { farg: 'gron', id: 'hf' + f.id, size: 14 });
    else if(!har && !f.handelse) knapp(x + w - 98, y + 14, 92, 40, tr(['Shop', 'Butik']), () => oppna('butik', null, 'farger'), { farg: 'bla', id: 'hb' + f.id, size: 14 });
  });
  lista(rader, 76);
}
const typsnittKlart = () => { try { return !document.fonts || (document.fonts.check('400 20px Pix') && document.fonts.check('700 20px Pix')); } catch { return true; } };
// ---------- dela min flygplats (s8): en bild av kartan med veckans siffror ----------
const delaText = () => { const s = S(), vk = W.vecka(); return tr(['My airport {0} is at level {1}: {2} flights and {3} travellers this week. Build yours in Airport Tycoon: Idle Planes!', 'Min flygplats {0} är på nivå {1}: {2} flyg och {3} resenärer den här veckan. Bygg din egen i Airport Tycoon: Idle Planes!'], flygplats(), s.niva, fmt(vk.avg), fmt(vk.res)); };
function gorDelaKort(){
  const s = S(), vk = W.vecka(), kh = VY1 - VY0, K = 2, HH = 132, FH = 236;
  const c = document.createElement('canvas'); c.width = Wd * K; c.height = HH + kh * K + FH;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.drawImage(cv, 0, Math.round(VY0 * DPR), Math.round(Wd * DPR), Math.round(kh * DPR), 0, HH, Wd * K, kh * K);
  const t = (str, tx, ty, size, farg, bold = true, align = 'left') => { x.font = `${bold ? 700 : 400} ${size}px ${FONT}`; x.fillStyle = farg; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(String(str).replace(/f(?=[lfi])/g, 'f\u200c'), tx, ty); };
  x.fillStyle = INK; x.fillRect(0, 0, c.width, HH); x.fillStyle = '#4f7fa8'; x.fillRect(0, HH - 8, c.width, 8);
  x.drawImage(R.ikon('plan'), 24, 34, 64, 64);
  t(flygplats(), 108, 50, 40, '#fff8ec'); t(tr(['Level {0} · {1}', 'Nivå {0} · {1}'], s.niva, tr(D.NIVAER[s.niva].namn)), 108, 96, 26, '#f0c860', false);
  const fy = HH + kh * K; x.fillStyle = '#fdf0d8'; x.fillRect(0, fy, c.width, FH); x.fillStyle = '#d8c4a0'; x.fillRect(0, fy, c.width, 6);
  t(tr(['This week', 'Den här veckan']), c.width / 2, fy + 40, 26, INK2, true, 'center');
  const st = [['plan', fmt(vk.avg), tr(['flights', 'flyg'])], ['kompis', fmt(vk.res), tr(['travellers', 'resenärer'])], ['mynt', fmt(vk.mynt), tr(['coins', 'mynt'])]], bw = c.width / 3;
  st.forEach(([ik, v, nm], i) => { const cx = bw * i + bw / 2; x.drawImage(R.ikon(ik), cx - 24, fy + 66, 48, 48); t(v, cx, fy + 138, 38, INK, true, 'center'); t(nm, cx, fy + 174, 22, INK2, false, 'center'); });
  t('Airport Tycoon: Idle Planes', c.width / 2, fy + FH - 26, 20, INK2, true, 'center');
  T.delaFil = null; try { c.toBlob(b => { if(b) T.delaFil = new File([b], 'my-airport.png', { type: 'image/png' }); }, 'image/png'); } catch { /* ingen fil, texten delas ändå */ }
  return c;
}
function mDela(){
  ruta(tr(['Share my airport', 'Dela min flygplats']), Hd);
  const Ri = MR.inre, c = T.delaKort; if(!c) return stang();
  const sk = Math.min(Ri.w / c.width, (Ri.h - 60) / c.height), w = c.width * sk, hh = c.height * sk;
  g.imageSmoothingEnabled = true; g.drawImage(c, jamn(Ri.x + (Ri.w - w) / 2), Ri.y, w, hh); g.imageSmoothingEnabled = false;
  knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Share', 'Dela']), async () => { const r = await rate.delaBild(T.delaFil, delaText()); if(r === 'delad') h('dela_bild'); else if(r === 'kopierad') toast(tr(['Link copied.', 'Länken är kopierad.']), 'dela'); }, { farg: 'gron', ikon: 'dela', id: 'delabild', size: 16 });
}
// ---------- menyn ----------
function mMeny(){
  ruta(tr(['Menu', 'Meny']), 772);
  const lv = ljudVal(), rader = [];
  const vxl = (ikon, t, pa, fn, id) => (x, y, w) => rad(x, y, w, ikon, t, '', pa ? tr(['On', 'På']) : tr(['Off', 'Av']), fn, { farg: pa ? 'gron' : 'gra', id, h: 52, kbw: 80 });
  if(AI_LJUD) rader.push(vxl('musik', tr(['Music', 'Musik']), lv.musik, () => { sattLjud('musik', !lv.musik); if(!lv.musik) spelaMusik('terminal', true); }, 'mmusik'));
  rader.push(vxl('ljud', tr(['Sounds', 'Ljud']), lv.effekter, () => sattLjud('effekter', !lv.effekter), 'mljud'));
  rader.push(vxl('notis', tr(['Notifications', 'Notiser']), notis.notiserPa(), () => notis.sattNotiser(!notis.notiserPa()), 'mnotis'));
  const pil = (ikon, t, fn, id, hoger = '›', kbw = 60) => (x, y, w) => rad(x, y, w, ikon, t, '', hoger, fn, { farg: 'natt', h: 52, kbw, id });
  if(nyheter()) rader.push(pil('plan', tr(['Hangar', 'Hangaren']), () => oppna('hangar'), 'mhangar'));
  rader.push(pil('sprak', tr(['Language', 'Språk']), () => oppna('sprak'), 'msprak', sprakNamn(), 128));
  rader.push(pil('kompis', tr(['Friends', 'Kompisar']), () => { oppna('kompisar'); notis.vanner?.lista?.(); }, 'mkomp'));
  rader.push(pil('spel', tr(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => oppna('fler'), 'mfler'));
  if(nyheter()) rader.push(pil('dela', tr(['Share my airport', 'Dela min flygplats']), () => { T.delaVantar = true; }, 'mdelabild'));
  rader.push(pil('dela', tr(['Invite a friend', 'Bjud in en vän']), () => rate.dela(), 'mdela'));
  rader.push(pil('betyg', tr(['Rate the game', 'Betygsätt spelet']), () => rate.betygLank(), 'mbetyg'));
  rader.push(pil('info', tr(['Show the guide again', 'Visa guiden igen']), () => { S().guide = { steg: 0, klar: false }; V.guideFolk = 0; T.forstaIntakt = null; stang(); W.spara(); }, 'mguide'));
  rader.push(pil('aterstall', tr(['Restore purchases', 'Återställ köp']), aterstallKop, 'materst'));
  rader.push(pil('info', tr(['Privacy and support', 'Integritet och support']), () => rate.oppna(rate.integritetUrl()), 'minteg'));
  rader.push((x, y, w) => txt(APPNAMN + ' ' + VERSION + ' · 8bitcat', x + w / 2, y + 26, { size: 11, align: 'center', farg: INK2 }));
  lista(rader, 56);
}
function mSprak(){
  ruta(tr(['Language', 'Språk']), Hd);
  lista(SPRAKEN.map(([id, namn]) => (x, y, w) => knapp(x, y + 2, w, 44, namn, () => bytSprak(id), { farg: id === SPRAK ? 'gul' : 'natt', id: 'sp' + id, size: 15 })), 50);
}
function mFler(){
  ruta(tr(['More games from 8bitcat', 'Fler spel från 8bitcat']), Hd);
  lista(rate.andraSpel().map((a) => (x, y, w) => { rit(R.lapp(w >> 1, 28, false), x, y); const ik = rate.spelIkon(a, 40); if(ik) g.drawImage(ik, x + 8, y + 8, 40, 40); else rit(R.ikon('spel'), x + 12, y + 12);
    txt(a.namn, x + 58, y + 28, { size: 14, bold: true, max: w - 150 }); knapp(x + w - 86, y + 8, 80, 40, tr(['Open', 'Öppna']), () => rate.oppnaSpel(a), { farg: 'bla', id: 'fs' + a.id, size: 14 }); }), 62);
}
function mKompisar(){
  ruta(tr(['Friends', 'Kompisar']), 540);
  const Ri = MR.inre, v = notis.vanner, kod = v?.kod?.() || '------';
  txt(tr(['Your code', 'Din kod']), Ri.x + Ri.w / 2, Ri.y + 12, { size: 13, align: 'center', farg: INK2 });
  txt(kod, Ri.x + Ri.w / 2, Ri.y + 40, { size: 28, bold: true, align: 'center' });
  const hw = jamn(Ri.w / 2 - 4);
  knapp(Ri.x, Ri.y + 66, hw, 44, tr(['Add friend', 'Lägg till']), async () => {
    const k = window.prompt(tr(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || '');
    if(!k) return; const r = await v.laggTill(k); toast(r?.ok ? tr(['Friend added!', 'Kompisen är tillagd!']) : tr(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompis'); v.lista?.(); }, { farg: 'gron', id: 'vadd', size: 14 });
  knapp(Ri.x + hw + 8, Ri.y + 66, hw, 44, tr(['Invite', 'Bjud in']), () => rate.dela(), { farg: 'bla', id: 'vbjud', size: 14 });
  const l = v?.cachad?.()?.vanner || [];
  knapp(Ri.x, Ri.y + Ri.h - 42, Ri.w, 38, tr(['Reset my friend code', 'Nollställ min kompiskod']), async () => {
    if(!window.confirm(tr(['Remove you from the server and get a new code?', 'Ta bort dig från servern och få en ny kod?']))) return;
    await v?.nollstall?.(); }, { farg: 'natt', id: 'vnoll', size: 13 });
  MR.inre = { x: Ri.x, y: Ri.y + 122, w: Ri.w, h: Ri.h - 122 - 50 };
  if(!l.length){ txtBryt(tr(['No friends yet. Share your code and see how far your friends\' airports have come!', 'Inga kompisar än. Dela din kod och se hur långt kompisarnas flygplatser har kommit!']), Ri.x + 4, Ri.y + 140, Ri.w - 8, { size: 13, farg: INK2 }); return; }
  lista(l.map(f => (x, y, w) => rad(x, y, w, 'kompis', f.namn || f.kod, tr(['Level {0}', 'Nivå {0}'], f.rang || 1) + (f.idag && f.idag.stjarnor ? ' · ' + tr(['{0} travellers today', '{0} resenärer i dag'], f.idag.stjarnor) : ''), null, null, { h: 52 })), 56);
}
// ---------- dagens gåva och uppdragen ----------
function mGava(){
  ruta(tr(['Daily gift', 'Dagens gåva']), 520);
  const s = S(), Ri = MR.inre, idx = s.dag.index % 7, kan = W.gavaIdag();
  const kw = jamn((Ri.w - 24) / 4), kh = 92;
  D.DAGKORT.forEach((k, i) => {
    const rr = i < 4 ? 0 : 1, cc = i < 4 ? i : i - 4, x = Ri.x + cc * (kw + 8) + (rr ? (kw + 8) / 2 : 0), y = Ri.y + 4 + rr * (kh + 10);
    const klar = i < idx, nu = i === idx, v = W.gavaVarde(i);
    rit(R.platta(kw >> 1, kh >> 1, nu && kan ? 'gul' : klar ? 'gra' : 'bla'), x, y);
    const fg = nu && kan || klar ? INK : '#fff8ec';
    txt(tr(['Day {0}', 'Dag {0}'], i + 1), x + kw / 2, y + 14, { size: 12, bold: true, align: 'center', farg: fg });
    rit(R.ikon(k.stor ? 'gava' : k.sallsynt ? 'bunt' : k.b && !k.m ? 'biljett' : 'mynt'), x + kw / 2 - 16, y + 24);
    txt(v.m ? fmt(v.m) : '+' + v.b, x + kw / 2, y + 70, { size: 13, bold: true, align: 'center', farg: fg });
    if(klar) rit(R.ikon('bock'), x + kw / 2 - 2, y + 34);
  });
  txt(tr(['Gifts collected: {0}  ·  +{1}% bonus', 'Hämtade gåvor: {0}  ·  +{1} % bonus'], s.dag.svit, Math.min(100, Math.max(0, s.dag.svit - 1) * 10)), Ri.x + Ri.w / 2, Ri.y + 222, { size: 13, align: 'center', farg: INK2 });
  txtBryt(tr(['A missed day never takes anything away. Your bonus stays.', 'En missad dag tar aldrig bort något. Din bonus finns kvar.']), Ri.x + 6, Ri.y + 246, Ri.w - 12, { size: 12, farg: INK2 });
  knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 48, kan ? tr(['Collect', 'Hämta']) : tr(['Come back tomorrow', 'Kom tillbaka i morgon']), () => {
    const r = W.taGava(); if(!r) return; spela('gava'); konfetti(60); h('dagens_gava', { plats: 'dag' + r.dag });
    oppna('belon', { ikon: 'gava', titel: tr(['Day {0}: gift collected!', 'Dag {0}: gåvan hämtad!'], r.dag), text: [r.m ? '+' + fmt(r.m) + ' ' + tr(['coins', 'mynt']) : '', r.b ? '+' + r.b + ' ' + tr(['tickets', 'biljetter']) : ''].filter(Boolean).join('  ·  ') });
  }, { farg: kan ? 'gul' : 'gra', av: !kan, id: 'tagava', ikon: 'gava' });
}
function mUppdrag(){
  const ev = W.handelse();
  ruta(tr(['Control tower: today\'s missions', 'Flygledartornet: dagens uppdrag']), ev ? 540 : 460);
  const s = S(), Ri = MR.inre, l = W.uppdragIdag();
  if(ev){ const rn = tr(D.RUTTER.find(r => r.id === ev.rutt).namn);
    rad(Ri.x, Ri.y + 78 + 3 * 70, Ri.w, ev.klar ? 'bock' : 'stjarna', tr(['Event: 3 days to {0}', 'Händelse: 3 dagar till {0}'], rn),
      ev.klar ? tr(['Done! Prize: the Sunset colour.', 'Klart! Pris: färgen Solnedgång.']) : tr(['{0}/{1} flights there · prize: Sunset colour · {2} left', '{0}/{1} flyg dit · pris: färgen Solnedgång · {2} kvar'], ev.n, ev.mal, W.tidText(ev.kvar)), null, null, { markera: !ev.klar }); }
  sivRita('wave', Math.floor(T.t * 5), Ri.x + 28, Ri.y + 72);
  txtBryt(tr(['Siv in the tower has three missions for you every day. Do all three for a bonus.', 'Siv i tornet har tre uppdrag åt dig varje dag. Klara alla tre så får du en bonus.']), Ri.x + 60, Ri.y + 12, Ri.w - 64, { size: 12, farg: INK2 });
  l.forEach((u, i) => { const y = Ri.y + 78 + i * 70, klar = u.v >= u.n;
    if(u.tagen) rad(Ri.x, y, Ri.w, 'bock', W.uppdragText(u), tr(['Collected', 'Hämtat']), null, null);
    else rad(Ri.x, y, Ri.w, klar ? 'stjarna' : 'uppdrag', W.uppdragText(u), `${fmt(u.v)} / ${fmt(u.n)}`, '+' + u.b, () => { if(W.taUppdrag(i)){ spela('gava'); konfetti(30); } }, { av: !klar, varfor: tr(['Not done yet.', 'Inte klart än.']), farg: 'gul', kIkon: 'biljett', id: 'upp' + i, kbw: 92 }); });
  txt(s.uppdrag.bonus ? tr(['Bonus collected: +25 tickets', 'Bonusen hämtad: +25 biljetter']) : tr(['All three: +25 tickets', 'Alla tre: +25 biljetter']), Ri.x + Ri.w / 2, Ri.y + Ri.h - 14, { size: 13, bold: true, align: 'center', farg: s.uppdrag.bonus ? GRON : INK2 });
}
// ---------- målen och nivåerna ----------
function mMal(){
  ruta(tr(['Level {0}: {1}', 'Nivå {0}: {1}'], S().niva, tr(D.NIVAER[S().niva].namn)), Hd);
  const s = S(), rader = [];
  if(!s.varldKlar){
    rader.push((x, y, w) => txt(s.niva >= D.MAXNIVA ? tr(['Goals for the World Airport', 'Mål för Världsflygplatsen']) : tr(['Goals for level {0}', 'Mål för nivå {0}'], s.niva + 1), x + 4, y + 30, { size: 15, bold: true }));
    for(const m of W.aktuellaMal()) rader.push((x, y, w) => { const [v, n] = W.malVarde(m), ok = v >= n; rad(x, y, w, ok ? 'bock' : W.malIkon(m), W.malText(m), `${fmt(Math.min(v, n))} / ${fmt(n)}`, null, null, { h: 56, markera: ok }); });
  }
  rader.push((x, y, w) => txt(tr(['The road to the World Airport', 'Vägen till Världsflygplatsen']), x + 4, y + 30, { size: 15, bold: true }));
  for(let n = 1; n <= D.MAXNIVA; n++) rader.push((x, y, w) => {
    const pl = D.PLAN.find(p => p.niva === n), delar = [pl ? tr(pl.namn) + ' (' + tr(pl.typ) + ')' : null, ...nyttPaNiva(n).slice(0, 2).map(a => a[1])].filter(Boolean).join(', ');
    rad(x, y, w, n < s.niva || s.varldKlar ? 'bock' : n === s.niva ? 'plan' : 'las', tr(['{0}. {1}', '{0}. {1}'], n, tr(D.NIVAER[n].namn)), delar, null, null, { h: 56, markera: n === s.niva });
  });
  lista(rader, 62);
}
function nyttPaNiva(n){
  const ut = [];
  const pl = D.PLAN.find(p => p.niva === n && p.pris > 0); if(pl) ut.push(['plan', tr(['New plane: {0}', 'Nytt plan: {0}'], tr(pl.namn))]);
  D.GATER.forEach((x, i) => { if(i > 0 && x.niva === n) ut.push(['gate', tr(['Gate {0}', 'Gate {0}'], bokstav(i))]); });
  D.KONTROLLER.forEach((x, i) => { if(x.niva === n) ut.push(['skanner', i ? tr(['Security lane {0}', 'Säkerhetskontroll {0}'], i + 1) : tr(['Security check', 'Säkerhetskontroll'])]); });
  D.BANA.forEach((x, i) => { if(i > 0 && x.niva === n) ut.push(['bana', tr(x.namn)]); });
  if(D.BANA_B.niva === n) ut.push(['bana', tr(D.BANA_B.namn)]);
  for(const st of Object.values(D.STATIONER)) if(st.niva === n) ut.push([st.ikon, tr(st.namn)]);
  for(const [t, pd] of Object.entries(D.PYNTDATA)) if(pd.niva === n && n > 1) ut.push([t, tr(pd.namn)]);
  for(const pd of Object.values(D.PERSONAL)) if(pd.niva === n && n > 1) ut.push([pd.ikon, tr(pd.namn)]);
  return ut;
}
function mNiva(){
  const n = T.mdata.niva;
  ruta(tr(['Level {0}!', 'Nivå {0}!'], n), 500, { lasa: true });
  const Ri = MR.inre;
  sivRita('jubel', Math.floor(T.t * 8), Ri.x + Ri.w / 2, Ri.y + 76);
  const th = txtBryt(tr(['{0} is now: {1}', '{0} är nu: {1}'], flygplats(), tr(D.NIVAER[n].namn)), Ri.x + Ri.w / 2, Ri.y + 86, Ri.w, { size: 14, bold: true, align: 'center' });
  let y = Ri.y + 92 + th;
  for(const [ik, t] of [...nyttPaNiva(n).slice(0, 4), ['biljett', '+20 ' + tr(['tickets', 'biljetter'])]]){ rad(Ri.x, y, Ri.w, ik, t, '', null, null, { h: 44 }); y += 50; }
  knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Great!', 'Härligt!']), () => { stang(); if(!fkVidNiva(n)) visaNytt(n); }, { farg: 'gul', id: 'nivok' });
}
// Första klass efter «Härligt!» på nivå 3 och 5, en gång per nivå (p3); visaNytt kommer när rutan stängs
function fkVidNiva(n){
  const s = S(); if(!nyheter() || (n !== 3 && n !== 5) || T.erbjPass || W.forstaKlass() || (s.erbj['fk' + n])) return false;
  T.erbjPass = true; s.erbj['fk' + n] = NU(); W.spara(); h('fk_niva_visad', { niva: n });
  T.efterStang = () => visaNytt(n); oppna('erbj', { k: 'forstaklass', niva: n }); return true;
}
// ---------- natt och väder (s4) ----------
function ritaNattVader(){
  const n = W.natt(), v = W.vader();
  if(n > 0){
    g.fillStyle = `rgba(28,22,96,${0.45 * n})`; g.fillRect(0, 0, Wd, Hd);
    const bl = (T.t * 2) % 1 < 0.5;
    g.fillStyle = `rgba(255,214,110,${0.8 * n})`; for(const [yy, hh] of [[K.V1 + 3, 4], [K.V2 + 3, 4]]) for(let x = 2; x < 186; x += 12){ g.fillRect(sx(x + 1), sy(yy), 8, hh * 2); g.fillRect(sx(x + 6), sy(yy), 6, hh * 2); }   // tända fönster
    g.fillStyle = `rgba(255,214,110,${0.10 * n})`; g.fillRect(sx(0), sy(K.LO), 384, (K.V3 - K.LO) * 2);
    for(const y0 of [K.A0 + 1, K.A0 + K.AH - 2]) for(let x = 4; x < 192; x += 12){ g.fillStyle = (x / 12 | 0) % 2 === (bl ? 1 : 0) ? '#fff0a0' : '#f8c050'; g.fillRect(jamn(sx(x)), jamn(sy(y0)), 4, 4); }   // landningsljus
    for(let i = 0; i < S().gater; i++){ const p = V.plan[i]; if(!p || p.lage === 'borta') continue; if(bl){ g.fillStyle = '#ff6a5a'; g.fillRect(jamn(sx(p.x)) - 2, jamn(sy(p.y - (p.z || 0))) - 2, 4, 4); } }
  }
  if(v === 'regn' || v === 'sno'){
    const N = v === 'regn' ? 70 : 55;
    for(let i = 0; i < N; i++){ const sx0 = (i * 97.3) % Wd, fart = v === 'regn' ? 520 : 60 + (i % 5) * 12, y = (i * 53.7 + T.t * fart) % Hd;
      if(v === 'regn'){ const x = (sx0 - (T.t * 140 + i * 13) % 60 + Wd) % Wd; g.fillStyle = 'rgba(190,220,255,.55)'; g.fillRect(jamn(x), jamn(y), 2, 8); }
      else { const x = (sx0 + Math.sin(T.t + i) * 12 + Wd) % Wd; g.fillStyle = 'rgba(255,248,236,.85)'; g.fillRect(jamn(x), jamn(y), 4, 4); } }
  }
  if(v !== 'klart' && T.vaderSagt !== v && S().guide.klar){ T.vaderSagt = v; toast(v === 'sno' ? tr(['It is snowing! The planes fly 10% slower for a while.', 'Det snöar! Planen flyger 10 % långsammare en stund.']) : tr(['It is raining! The planes fly 10% slower for a while.', 'Det regnar! Planen flyger 10 % långsammare en stund.']), 'plan'); }
}
// Efter ny nivå: kameran glider till det som öppnats och en pil säger «Ny: X» (a10)
function visaNytt(n){
  let m = null;
  for(const [id, st] of Object.entries(D.STATIONER)) if(!m && st.niva === n && R.BUTIK[id]) m = { x: (R.BUTIK[id][0] + R.BUTIK[id][1]) / 2, y: 180, t: tr(st.namn) };
  D.GATER.forEach((x, i) => { if(!m && i > 0 && x.niva === n) m = { x: R.gateX(i), y: K.LO + 6, t: tr(['Gate {0}', 'Gate {0}'], bokstav(i)) }; });
  D.KONTROLLER.forEach((x, i) => { if(!m && x.niva === n) m = { x: R.kontrollX[i], y: 212, t: i ? tr(['Security lane {0}', 'Säkerhetskontroll {0}'], i + 1) : tr(['Security check', 'Säkerhetskontroll']) }; });
  D.DISKAR.forEach((x, i) => { if(!m && i > 0 && x.niva === n) m = { x: R.diskX(i), y: DISK_Y + 4, t: tr(['Check-in desk {0}', 'Incheckningsdisk {0}'], i + 1) }; });
  if(!m) return;
  const synligt = (VY1 - VY0) / 2; T.camMal = Math.max(0, Math.min(T.maxCam, m.y - synligt / 2)); T.nyPil = { ...m, t0: T.t };
}
function ritaNyPil(){
  const n = T.nyPil; if(!n) return; const age = T.t - n.t0; if(age > 6){ T.nyPil = null; return; }
  if(T.camMal != null && age < 1.5) T.cam += (T.camMal - T.cam) * Math.min(1, T.dt * 4); else T.camMal = null;
  const b = Math.abs(Math.sin(T.t * 4)) * 8;
  skylt(tr(['New: {0}', 'Ny: {0}'], n.t), sx(n.x), sy(n.y) - 36 - b, '#ffd24a');
  rit(R.ikon('pil'), sx(n.x) - 16, sy(n.y) - 34 - b);
}
// ================= röntgen: hitta det förbjudna (rapporten s1) =================
// Var 90:e sekund när någon står i säkerhetskontrollen: ett tryck visar en väska i röntgen i 10 s. Rätt sak = biljetter.
const FORBJUDET = { sax: ['the scissors', 'saxen'], flaska: ['the big bottle', 'den stora flaskan'] };
const rontgenRedo = () => { const s = S(); return nyheter() && s.guide.klar && s.kontroller > 0 && V.t - (T.rontgenSist ?? -30) > 90 && V.kon.some(k => k?.fig); };
function startaRontgen(){
  const fel = Object.keys(FORBJUDET), mal = fel[(Math.random() * fel.length) | 0];
  const ovr = Object.keys(R.XRAY).filter(k => !FORBJUDET[k]).sort(() => Math.random() - 0.5).slice(0, 5);
  const saker = [...ovr, mal].sort(() => Math.random() - 0.5);
  T.rontgenSist = V.t; spela('skanner'); h('rontgen_start');
  oppna('rontgen', { saker, mal, t0: T.t, fel: [] });
}
function mRontgen(){
  const d = T.mdata, kvar = 10 - (T.t - d.t0);
  if(kvar <= 0 && !d.klar){ d.klar = true; stang(); toast(tr(['Too slow! The bag went through.', 'För långsamt! Väskan åkte igenom.']), 'skanner'); return; }
  ruta(tr(['X-ray: find the forbidden item', 'Röntgen: hitta det förbjudna']), 420);
  const Ri = MR.inre;
  txt(tr(['Find {0}!', 'Hitta {0}!'], tr(FORBJUDET[d.mal])), Ri.x + Ri.w / 2, Ri.y + 14, { size: 16, bold: true, align: 'center', farg: INK });
  R.matare(g, Ri.x + 20, Ri.y + 32, (Ri.w - 40) >> 1, 4, Math.max(0, kvar / 10), 'orange');
  const bx = Ri.x + 4, by = Ri.y + 52, bw = Ri.w - 8, bh = 300;
  g.fillStyle = '#2a1c1e'; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4); g.fillStyle = '#10243a'; g.fillRect(bx, by, bw, bh);
  g.fillStyle = '#1c3a58'; for(let yy = by + 6; yy < by + bh; yy += 8) g.fillRect(bx, yy, bw, 2);   // skannerlinjer
  rit(R.resvaska((bw >> 1) - 4, (bh >> 1) - 4), bx + 4, by + 4);
  const sv = (T.t * 120) % bh; g.fillStyle = 'rgba(156,240,255,.25)'; g.fillRect(bx, by + sv, bw, 4);
  const cw = jamn((bw - 24) / 3), ch = jamn((bh - 24) / 2);
  d.saker.forEach((n, k) => { const cx = bx + 12 + (k % 3) * cw, cy = by + 12 + ((k / 3) | 0) * ch, sx0 = jamn(cx + (cw - 72) / 2), sy0 = jamn(cy + (ch - 72) / 2);
    rit(R.xray(n, d.fel.includes(n)), sx0, sy0);
    yta(cx, cy, cw, ch, () => {
      if(d.klar) return;
      if(n === d.mal){ d.klar = true; const s = S(); s.biljetter += 5; W.spara(); spela('kassa'); konfetti(24); h('rontgen_ratt'); stang(); toast(tr(['Found it! +5 tickets for a safe flight.', 'Hittad! +5 biljetter för ett tryggt flyg.']), 'biljett'); }
      else if(!d.fel.includes(n)){ d.fel.push(n); spela('oj'); }
    }, 'xr' + k); });
}
function mVarldKlar(){
  const nf = W.nastaFlygplats(), s = S();
  ruta(tr(['World Airport!', 'Världsflygplatsen!']), nf ? 470 : 380, { lasa: !nf });
  const Ri = MR.inre;
  sivRita('jubel', Math.floor(T.t * 8), Ri.x + Ri.w / 2, Ri.y + 76);
  if(!nf){ txtBryt(tr(['You have built every airport in the game. Thank you for playing! More is coming in an update.', 'Du har byggt alla flygplatser i spelet. Tack för att du spelar! Mer kommer i en uppdatering.']), Ri.x + 6, Ri.y + 92, Ri.w - 12, { size: 14 });
    knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Great!', 'Härligt!']), stang, { farg: 'gul', id: 'vkok' }); return; }
  const bonus = Math.round(D.FP_BONUS * 100 * ((s.fp || 0) + 1));
  txtBryt(tr(['You turned {0} into a world airport! Now {1} needs you. You start again from a grass strip, and all tickets pay +{2}% for good. Purchases, colours and tickets come with you.', 'Du har gjort {0} till en världsflygplats! Nu behöver {1} dig. Du börjar om från en gräsbana, och alla biljetter ger +{2} % för alltid. Köp, färger och biljetter följer med.'], flygplats(), tr(nf.namn), bonus), Ri.x + 6, Ri.y + 92, Ri.w - 12, { size: 14 });
  knapp(Ri.x, Ri.y + Ri.h - 104, Ri.w, 46, tr(['Move to {0}', 'Flytta till {0}'], tr(nf.namn)), () => { if(W.flyttaFlygplats()) location.reload(); }, { farg: 'gron', id: 'vkflytta', size: 14 });
  knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Stay a little longer', 'Stanna lite till']), stang, { farg: 'natt', id: 'vkok', size: 14 });
}
function mValkommen(){
  const d = T.mdata, visaNatt = d.natt && !W.nattflyg();
  ruta(tr(['Welcome back!', 'Välkommen tillbaka!']), visaNatt ? 440 : 330, { lasa: true });
  const Ri = MR.inre;
  txtBryt(tr(['The planes kept flying while you were away for {0}.', 'Planen fortsatte att flyga medan du var borta i {0}.'], W.tidText(d.borta)), Ri.x + 4, Ri.y + 10, Ri.w - 8, { size: 13 });
  rit(R.ikon('mynt'), Ri.x + Ri.w / 2 - 74, Ri.y + 60); txt('+' + fmt(d.fick), Ri.x + Ri.w / 2 - 34, Ri.y + 76, { size: 26, bold: true, farg: '#c8642a' });
  if(visaNatt){
    txtBryt(tr(shop.PRODUKTER.nattflyg.text), Ri.x + 4, Ri.y + 110, Ri.w - 8, { size: 13, farg: INK2 });
    knapp(Ri.x, Ri.y + 168, Ri.w, 44, tr(shop.PRODUKTER.nattflyg.namn) + '  ' + shop.pris('nattflyg'), () => kopIAP('nattflyg', 'valkommen'), { farg: 'gul', ikon: 'mane', id: 'vnatt', size: 14 });
  }
  knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Collect', 'Hämta']), () => { spela('kassa'); konfetti(40); stang(); }, { farg: 'gron', ikon: 'mynt', id: 'vhamta' });
}
// p3: vad nästa nivå kostar och hur mycket fortare det går med dubbla biljettintäkter
function fkText(){
  const s = S(), kost = W.malKostnad(), takt = s.takt || 0, nasta = Math.min(D.MAXNIVA, s.niva + 1);
  if(kost <= 0 || takt < 5) return tr(['Every flight pays twice as much: you reach the next level much sooner.', 'Varje flyg ger dubbelt så mycket: du når nästa nivå mycket fortare.']);
  const min = Math.max(1, Math.round(kost / takt)), med = Math.max(1, Math.round(min / 2));
  return tr(['Level {0} costs about {1} coins. With First Class you get there in about {2} min instead of {3} min.', 'Nivå {0} kostar ungefär {1} mynt. Med Första klass är du där på ungefär {2} min i stället för {3} min.'], nasta, fmt(kost), med, min);
}
function mErbj(){
  const k = T.mdata.k, p = shop.PRODUKTER[k], s = S();
  ruta(tr(p.namn), 420);
  const Ri = MR.inre;
  if(k === 'startpaket'){ const c = R.planSida(0, 'rod', T.fi >> 1); rit(R.himmel(Ri.w >> 1, 32), Ri.x, Ri.y); rit(c, jamn(Ri.x + Ri.w / 2 - c.width), Ri.y + 54 - c.height * 2); }
  else rit(R.ikon(p.ikon), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 20);
  const tx = { startpaket: tr(['The queue is getting long! An extra propeller plane in red flies by itself and lands every 45 seconds.', 'Kön blir lång! Ett extra propellerplan i rött flyger själv och landar var 45:e sekund.']),
    nattflyg: tr(['Never lose income while you are away.', 'Förlora aldrig intäkter medan du är borta.']),
    biljettbunt: tr(['Open routes and colours right away.', 'Öppna rutter och färger direkt.']), forstaklass: fkText() }[k] || '';
  const hh = txtBryt(tx, Ri.x + 4, Ri.y + 80, Ri.w - 8, { size: 14, bold: true });
  txtBryt(tr(p.text), Ri.x + 4, Ri.y + 90 + hh, Ri.w - 8, { size: 13, farg: INK2 });
  if(k === 'startpaket' && s.erbj.startpaket){ const kvar = (s.erbj.startpaket + 72 * 3600e3 - NU()) / 1000; txt(tr(['Ends in {0}', 'Slutar om {0}'], W.tidText(kvar)), Ri.x + Ri.w / 2, Ri.y + Ri.h - 72, { size: 12, align: 'center', farg: ROD }); }
  knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 48, shop.pris(k), () => kopIAP(k, T.mdata?.niva ? 'niva' : 'erbjudande'), { farg: 'gul', id: 'ekop', ikon: p.ikon });
}
function mBelon(){
  const d = T.mdata;
  ruta(d.titel, 300, { lasa: true });
  const Ri = MR.inre;
  rit(R.ikon(d.ikon), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 22);
  txtBryt(d.text, Ri.x + 6, Ri.y + 86, Ri.w - 12, { size: 14 });
  knapp(Ri.x, Ri.y + Ri.h - 50, Ri.w, 46, tr(['Great!', 'Härligt!']), stang, { farg: 'gul', id: 'belok' });
}
function mNotis(){
  ruta(tr(['Notifications?', 'Notiser?']), 290, { lasa: true });
  const Ri = MR.inre;
  rit(R.ikon('notis'), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 18);
  txtBryt(tr(['Shall I tell you when the charter plane of the day is coming and when your planes have earned a lot? At most twice a day, never at night.', 'Ska jag säga till när dagens charterplan kommer och när planen har tjänat mycket? Högst två gånger om dagen, aldrig på natten.']), Ri.x + 6, Ri.y + 70, Ri.w - 12, { size: 13 });
  const bw = jamn((Ri.w - 8) / 2);
  knapp(Ri.x, Ri.y + Ri.h - 50, bw, 46, tr(['Not now', 'Inte nu']), () => { notis.avsta(); stang(); }, { farg: 'natt', id: 'nnej' });
  knapp(Ri.x + bw + 8, Ri.y + Ri.h - 50, bw, 46, tr(['Yes please', 'Ja tack']), () => { notis.fraga(); stang(); }, { farg: 'gron', id: 'nja' });
}

// ================= guiden: spelaren gör för att komma framåt =================
// 0 välkommen (Nästa) · 1 checka in tre resenärer · 2 tanka planet · 3 vänta på avgången · 4 tryck på Bygg ·
// 5 köp disk 2 · 6 tryck på Karta · 7 kartan (Nästa) · 8 målet (Nästa) → klar
function guideNasta(){
  const s = S(); s.guide.steg++;
  if(s.guide.steg === 5){ const p = W.prisDisk() || 0; if(s.mynt < p) s.mynt = p; }
  if(s.guide.steg === 8 && T.modal === 'karta') stang();
  if(s.guide.steg >= 9) guideKlar();
  W.spara();
}
function guideKlar(){
  const s = S(); if(s.guide.klar) return;
  s.guide.klar = true; s.guide.steg = 9; h('intro_klar'); W.spara();
  if(T.modal === 'bygg' || T.modal === 'karta') stang();
  setTimeout(() => { if(notis.kanFraga() && !S().notisFragad && !T.modal){ S().notisFragad = true; oppna('notis'); } }, 1500);
}
function guideHoppa(){ guideKlar(); stang(); }
const kartRuta = (xb, yb, wb, hb) => ({ x: sx(xb), y: sy(yb), w: wb * 2, h: hb * 2 });
function guideRuta(){
  const s = S(), st = s.guide.steg;
  if(st === 0) return { text: tr(['Welcome to {0}! I am Siv in the control tower. A grass strip and one little plane: let us make it the biggest airport in the world.', 'Välkommen till {0}! Jag är Siv i flygledartornet. En gräsbana och ett litet plan: nu gör vi det till världens största flygplats.'], flygplats()), nasta: true };
  if(st === 1){
    const vantar = V.folk.some(f => f.lage === 'koIn' || f.lage === 'tillDisk' || f.lage === 'vidDisk');
    if(!vantar) return { text: tr(['Here comes the bus with your first travellers...', 'Här kommer bussen med dina första resenärer …']), vanta: true };
    return { text: tr(['They check in by themselves. Watch: every bag goes onto the belt behind the desk!', 'De checkar in själva. Titta: varje väska åker upp på bandet bakom disken!']), vanta: true };   // överst, så att disken och bandet syns (m1)
  }
  if(st === 2){ const p = V.plan[0];
    if(!p || p.lage !== 'service') return { text: tr(['The travellers walk to gate A. Here comes your plane...', 'Resenärerna går till gate A. Här kommer ditt plan …']), vanta: true, nere: true };
    return { r: kartRuta(R.gateX(0) - 18, K.TAXI + 2, 40, K.V1 - K.TAXI), r2: kartRuta(V.vagn.x - 26, R.VAGN.y - 12, 44, 18), text: tr(['The plane needs fuel. Tap the plane until it is ready! The baggage cart drives out the bags.', 'Planet behöver bränsle. Tryck på planet tills det är klart! Bagagevagnen kör ut väskorna.']) };
  }
  if(st === 3){ if(s.avg > 0 && T.forstaIntakt) return { text: tr(['+{0} coins! Tickets are paid when the plane takes off. Every flight brings more.', '+{0} mynt! Biljetterna betalas när planet lyfter. Varje flyg ger mer.'], fmt(T.forstaIntakt)), nasta: true, nere: true };
    return { text: tr(['The travellers board and the plane takes off. Tickets are paid at take-off!', 'Resenärerna går ombord och planet lyfter. Biljetterna betalas när planet lyfter!']), vanta: true, nere: true }; }
  if(st === 4) return { r: navRuta(0), text: tr(['More desks, more travellers. Tap Build.', 'Fler diskar, fler resenärer. Tryck på Bygg.']) };
  if(st === 5) return { r: T.guideKop || null, text: tr(['Build a second check-in desk. I will pay for this one!', 'Bygg en andra incheckningsdisk. Den här bjuder jag på!']) };
  if(st === 6) return { r: navRuta(2), text: tr(['Your planes can fly to new cities. Tap Map.', 'Dina plan kan flyga till nya städer. Tryck på Karta.']) };
  if(st === 7) return { text: tr(['Every new route makes all tickets more expensive. Open Sunbay when you have 100 coins.', 'Varje ny rutt gör alla biljetter dyrare. Öppna Solvik när du har 100 mynt.']), nasta: true, nere: true };
  if(st === 8) return { r: { x: 8, y: MALY, w: Wd - 16, h: 32 }, text: tr(['Your goal is always shown here. Meet all goals to reach the next level: bigger planes, more gates and new stations!', 'Målet syns alltid här. Klara alla mål så når du nästa nivå: större plan, fler gater och nya stationer!']), nasta: true };
  return null;
}
function guideKoll(){
  const s = S(); if(s.guide.klar) return;
  const st = s.guide.steg;
  if(st === 1 && ((V.plan[0] && V.plan[0].lage === 'service') || (V.guideFolk >= 3 && !V.folk.some(f => f.gate != null && ['tillKo', 'koIn', 'tillDisk', 'vidDisk'].includes(f.lage))))) guideNasta();   // m2: till «Tryck på planet» så fort det tankas
  else if(st === 2){ const p = V.plan[0]; if(p && (p.lage === 'ombord' || p.lage === 'taxiUt' || p.lage === 'startar')) guideNasta(); else if(s.avg > 0) guideNasta(); }
  else if(st === 3 && s.avg > 0 && !T.forstaIntakt) guideNasta();
  else if(st === 5 && s.diskar >= 2){ guideNasta(); if(T.modal === 'bygg') stang(); }
  else if(st === 7 && T.modal !== 'karta') oppna('karta');
}
function ritaGuide(){
  const s = S(); if(s.guide.klar || (T.modal && !['bygg', 'karta'].includes(T.modal))) return;
  const gr = guideRuta(); if(!gr) return;
  if(T.modal === 'bygg' && s.guide.steg !== 5) return;
  KN = KN.filter(k => { if(!gr.r) return false; const cx = k.x + k.w / 2, cy = k.y + k.h / 2; return k.id !== 'bakom' && k.id !== 'ruta' && cx >= gr.r.x && cx <= gr.r.x + gr.r.w && cy >= gr.r.y && cy <= gr.r.y + gr.r.h; });
  if(!gr.vanta){
    g.fillStyle = 'rgba(43,34,56,.55)';
    if(gr.r){ const r = gr.r; g.fillRect(0, 0, Wd, r.y); g.fillRect(0, r.y + r.h, Wd, Hd - r.y - r.h); g.fillRect(0, r.y, r.x, r.h); g.fillRect(r.x + r.w, r.y, Wd - r.x - r.w, r.h);
      const p = Math.abs(Math.sin(T.t * 4)); g.strokeStyle = `rgba(255,240,160,${0.6 + p * 0.4})`; g.lineWidth = 4; g.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
      const px = r.x + r.w / 2 - 16;
      if(gr.r2){ const q = gr.r2; g.strokeStyle = `rgba(255,240,160,${0.5 + p * 0.5})`; g.lineWidth = 3; g.setLineDash([6, 4]); g.strokeRect(q.x, q.y, q.w, q.h); g.setLineDash([]); }
      if(r.y > 150) rit(R.ikon('pil'), px, r.y - 40 - p * 8); else { g.save(); g.translate(px + 16, r.y + r.h + 40 + p * 8); g.scale(1, -1); rit(R.ikon('pil'), -16, -16); g.restore(); }
    } else if(!gr.nere) g.fillRect(0, 0, Wd, Hd);
  }
  const w = jamn(Math.min(Wd - 24, 360)), x = jamn((Wd - w) / 2);
  const th = jamn(Math.max(96, 34 + antalRader(gr.text, w - 96, 14) * 18) + 50); // nedersta raden: Hoppa över (+ Nästa)
  const ty = gr.nere ? jamn(Hd - SB - th - 60) : gr.r && gr.r.y < Hd / 2 ? jamn(Hd - SB - th - 120) : jamn(ST + 104);
  rit(R.kort(w >> 1, th >> 1, false), x, ty);
  sivRita(gr.nasta ? 'wave' : 'idle', Math.floor(T.t * 5), x + 42, ty + 86);
  txtBryt(gr.text, x + 80, ty + 22, w - 108, { size: 14, rad: 18 });
  if(gr.nasta) knapp(x + w - 140, ty + th - 54, 108, 42, tr(['Next', 'Nästa']), () => guideNasta(), { farg: 'gron', id: 'gnasta' });
  const ht = tr(['Skip guide', 'Hoppa över']), hw = jamn(textBredd(ht, 13, true) + 24);
  knapp(x + 16, ty + th - 50, hw, 36, ht, guideHoppa, { farg: 'natt', id: 'ghoppa', size: 13 });
}

// ================= erbjudanden =================
function visaErbj(k, plats){ oppna('erbj', { k }); h('erbjudande_visat', { plats: plats || k }); }
function kollaErbjudanden(){
  const s = S(); if(T.modal || !s.guide.klar) return;
  const ev = W.handelse(); if(ev && !s.ev.sagt){ s.ev.sagt = true; W.spara(); toast(tr(['Event: Destination of the week! Send {0} flights to {1} in 3 days and win the Sunset colour.', 'Händelse: Veckans resmål! Skicka {0} flyg till {1} på 3 dagar och vinn färgen Solnedgång.'], ev.mal, tr(D.RUTTER.find(r => r.id === ev.rutt).namn)), 'stjarna'); h('handelse_start'); }
  if(!W.finnsAttKopa()) window.balans8?.ingetAttKopa();
  if(!T.erbjPass && !s.ager.startpaket && !s.erbj.startpaket && s.sessioner >= 3 && NU() - T.sessionStart > 60e3 && (V.koIn.length >= 5 || s.niva >= 2)){ T.erbjPass = true; s.erbj.startpaket = NU(); W.spara(); visaErbj('startpaket'); }
}

// ================= tryck =================
let ptr = null, musikIgang = false;
function ner(x, y){
  vakna(); if(!musikIgang){ musikIgang = true; spelaMusik('terminal'); }
  ptr = { x0: x, y0: y, cam: T.cam, ms: T.mscroll, drag: false };
  const k = hitta(x, y); T.tryck = k ? { id: k.id, inne: true } : null;
  if(T.koLage && !k && !T.modal){ const rr = koRuta(x, y); if(rr){ ptr.ritar = true; ptr.lade = koDra(rr); } }
}
function flytta(x, y){
  if(!ptr) return;
  if(ptr.ritar){ const rr = koRuta(x, y); if(rr && koDra(rr)) ptr.lade = true; return; }
  if(Math.abs(y - ptr.y0) > 10 || Math.abs(x - ptr.x0) > 10){ ptr.drag = true; if(T.tryck) T.tryck.inne = false; }
  if(ptr.drag){ if(T.modal) T.mscroll = Math.max(0, Math.min(T.mmax || 0, ptr.ms - (y - ptr.y0)));
    else if(S().guide.klar) T.cam = Math.max(0, Math.min(T.maxCam, ptr.cam - (y - ptr.y0) / 2)); }
}
function upp(x, y){
  const p = ptr; ptr = null; T.tryck = null; if(!p || p.drag) return;
  if(p.ritar){ const rr = koRuta(x, y), ko = S().ko, sv = ko[ko.length - 1];
    if(!p.lade && rr && sv && sv[0] === rr[0] && sv[1] === rr[1] && W.koTaBort()) spela('klick');
    return; }
  const k = hitta(x, y); if(k){ try { k.fn(); } catch(e){ console.error(e); } }
}
function hitta(x, y){ for(let i = KN.length - 1; i >= 0; i--){ const k = KN[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; } return null; }
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); ner(e.clientX, e.clientY); });
cv.addEventListener('pointermove', (e) => flytta(e.clientX, e.clientY));
cv.addEventListener('pointerup', (e) => upp(e.clientX, e.clientY));
cv.addEventListener('pointercancel', () => { ptr = null; T.tryck = null; });
cv.addEventListener('wheel', (e) => { if(T.modal) T.mscroll = Math.max(0, Math.min(T.mmax || 0, T.mscroll + e.deltaY)); else if(S().guide.klar) T.cam = Math.max(0, Math.min(T.maxCam, T.cam + e.deltaY / 2)); }, { passive: true });

// ================= huvudloopen =================
let sist = performance.now(), erbjT = 0;
function loop(){
  const nu = performance.now(), dt = Math.min(0.1, (nu - sist) / 1000); sist = nu;
  T.t += dt; T.dt = dt; T.fi = Math.floor(T.t * 8);
  W.uppdatera(dt); window.balans8?.tick(dt);
  guideKoll();
  erbjT += dt; if(erbjT > 2){ erbjT = 0; kollaErbjudanden(); }
  if(!S().guide.klar) T.cam += (T.maxCam - T.cam) * Math.min(1, dt * 4);
  KN = [];
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
  ritaKarta();
  if(T.delaVantar && !typsnittKlart()){ T.delaVantar = false; Promise.all([400, 700].map(v => document.fonts.load(v + ' 20px Pix'))).finally(() => { T.delaVantar = true; }); }
  if(T.delaVantar){ T.delaVantar = false; T.delaKort = gorDelaKort(); oppna('dela'); h('dela_visad'); }   // kartan utan knappar och rutor (s8)
  if(T.koLage){ if(T.modal || !S().kontroller) T.koLage = false; else ritaKoPanel(); }
  else { kartYtor(); ritaBotten(); }
  ritaHUD();
  ritaMyntFlyg();
  // konfetti: bakom en öppen ruta, så att texten syns (a5)
  T.konf = T.konf.filter(k => T.t - k.t < 2.5);
  const ritaKonf = () => { for(const k of T.konf){ k.vy += 600 * dt; k.x += k.vx * dt; k.y += k.vy * dt; rit(R.konfetti(k.i), k.x, k.y); } };
  if(T.modal){ g.save(); ritaKonf(); g.restore(); ritaModal(); } else ritaKonf();
  if(!T.modal && T.charterVantar){ T.charterVantar = false; charterToast(); }
  ritaGuide();
  if(T.toast){ const age = T.t - T.toast.t; if(age > 3) T.toast = null; else {
    const a = Math.min(1, (3 - age) * 3), w = jamn(Math.min(Wd - 24, 360)), x = jamn((Wd - w) / 2);
    const rr = antalRader(T.toast.text, w - 60, 13), th = jamn(Math.max(44, 18 + rr * 16)), y = T.modal ? jamn(Hd - SB - th - 12) : VY0 + 50;
    g.globalAlpha = Math.max(0, a); rit(R.lapp(w >> 1, th >> 1, false), x, y);
    if(T.toast.ikon) rit(R.ikon(T.toast.ikon), x + 8, y + th / 2 - 16); txtBryt(T.toast.text, x + 46, y + 16, w - 56, { size: 13, rad: 16 }); g.globalAlpha = 1; } }
  requestAnimationFrame(loop);
}

// ================= start =================
async function start(){
  storlek(); window.addEventListener('resize', storlek);
  try { await Promise.race([document.fonts.load('16px "Pix"'), new Promise(r => setTimeout(r, 1500))]); } catch { /* ok */ }
  const ny = W.ladda(), s = S();
  s.sessioner = (s.sessioner || 0) + 1;
  const idag = W.dagId(); if(!s.dagar.includes(idag)){ s.dagar.push(idag); s.dagar = s.dagar.slice(-60); }
  try { st8()?.start(STATS_APP, { version: VERSION, befintlig: !ny && s.sessioner > 1 }); } catch { /* ok */ }
  T.cam = T.maxCam;
  const borta = W.tidBorta();
  if(borta){ oppna('valkommen', borta); if(borta.natt){ T.erbjPass = true; h('erbjudande_visat', { plats: 'valkommen' }); } }   // högst ett erbjudande per spelpass
  W.spara();
  shop.kopplaKop({ ge: W.geKop, sett: (tid) => S().tx.includes(tid), minns: (tid) => { S().tx.push(tid); S().tx = S().tx.slice(-60); W.spara(); }, ager: (k) => !!S().ager[k] });
  shop.startaKop((k) => { if(k){ spela('kop'); toast(tr(['Purchase complete!', 'Köpet är klart!']), shop.PRODUKTER[k]?.ikon || 'bock'); } });
  notis.startaNotiser({
    lage: () => { const x = S(), tak = (W.nattflyg() ? 24 : 8) * 3600e3; const r = W.nastaRutt(); return { kassaFull: x.guide.klar && x.pers.markpersonal > 0 ? NU() + tak : null, flygplats: flygplats(), stad: tr((r || D.RUTTER[0]).namn) }; },
    info: () => { const x = S(); return { niva: x.niva, svit: x.dag.svit, idag: x.idag.d === W.dagId() ? x.idag.res : 0 }; },
    oppnad: () => {},
  });
  startaUppdatering();
  if(!T.modal && s.guide.klar && W.gavaIdag()) setTimeout(() => { if(!T.modal) oppna('gava'); }, 800);
  window.SPEL = { S, V, T, W, kn: () => KN.map(k => ({ id: k.id, x: Math.round(k.x), y: Math.round(k.y), w: Math.round(k.w), h: Math.round(k.h) })), oppna, guideKlar, guideNasta, stang, R, punkt: (xb, yb) => ({ x: sx(xb), y: sy(yb) }) };
  requestAnimationFrame(loop);
}
start();
