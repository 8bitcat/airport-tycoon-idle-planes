// Flygplatsens grafik i Drömgården-stilen: allt ritas i kod med kit.js (window.ARK) i bildpunkter och visas ×2.
// Ljus uppifrån vänster, platta ytor med 3–5 toner, sel-out-kontur på föremål (marken har ingen), varma toner.
// Marken (banor, plattan, golv och väggar) byggs till en enda bild per utbyggnadsläge, föremålen ritas ovanpå.
const A = window.ARK, PAL = A.PAL;
const C = A.css;

import { F, FARGER, form, rund, skiva, poly, lada, lov, smatext, bild } from './form.js';
import { PLANMATT, plan, planSkugga, planSida } from './plan.js';
export { F, FARGER, PLANMATT, plan, planSkugga, planSida };
export * from './ikoner.js';
const VIT = PAL.vitt, GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten, GRAS = PAL.gras, LILA = PAL.lila;
const H = (x, y, s = 0) => A.hash(x, y, s);

// ---------- kartan (i bildpunkter, 192 breda) ----------
export const KARTA = {
  W: 192, H: 334,
  B0: 6, BH: 24,           // bana 2 (öppnas på nivå 7)
  A0: 44, AH: 24,          // bana 1, mittlinje y = 56
  TAXI: 73,                // taxibanans mittlinje
  STAND: 100,              // planens mitt vid gaten
  V1: 124, LO: 134,        // terminalväggen mot plattan, loungens golv
  V2: 198, HALL: 208,      // säkerhetsväggen, incheckningshallen
  V3: 296, GATA: 302,      // entréväggen, gatan
};
export const gateX = (i) => 16 + 32 * i;
export const diskX = (i) => 116 + 22 * i;
export const kontrollX = [96, 72, 120];
export const BUTIK = { cafe: [4, 44], restaurang: [46, 84], taxfree: [108, 148], lounge: [150, 188] };

// =====================================================================================
// marken: en bild för hela kartan. Den går utanför kartans kanter (KANT), så att banorna, plattan och gatan fortsätter
// till skärmens kant på breda telefoner och skogen syns bakom toppraden.
// =====================================================================================
export const KANT = { x: 28, y: 92 };
const MARK = { gras: PAL.gras, sno: [0xffffff, 0xeaf1f8, 0xd4e0ec, 0xb4c6d8, 0x8ea6bc], sand: [0xf8e8b4, 0xecd08e, 0xdcb872, 0xbc9450, 0x8e6a3a], o: [0xb4e070, 0x8ccc52, 0x68b448, 0x469038, 0x32702c] };
const brus = (x, y, s, st) => { const a = x / st, b = y / st, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, f = (t) => t * t * (3 - 2 * t), m = (p, q, t) => p + (q - p) * f(t);
  return m(m(H(i, j, s), H(i + 1, j, s), u), m(H(i, j + 1, s), H(i + 1, j + 1, s), u), v); };
function gras(P, x0, y0, w, h, s, typ){
  const R = MARK[typ] || PAL.gras, mjuk = A.mix(R[1], R[2], 0.4), ljus = A.mix(R[1], R[0], 0.35), blom = typ === 'sno' ? [] : typ === 'sand' ? [ROD[0]] : typ === 'o' ? [ROD[0], GUL[1], LILA[0]] : [VIT[0], VIT[0], 0xf592b8];
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const n = brus(x, y, s, 13) * 0.65 + brus(x, y, s + 5, 5) * 0.35; P.px(x, y, n > 0.63 ? mjuk : n < 0.34 ? ljus : R[1]); }
  // tuvor, blommor och småsten i ett glest slumprutnät
  for(let cy = Math.floor(y0 / 6); cy * 6 < y0 + h; cy++) for(let cx = Math.floor(x0 / 7); cx * 7 < x0 + w; cx++){
    const r = H(cx, cy, s + 1), x = cx * 7 + ((H(cx, cy, s + 2) * 5) | 0), y = cy * 6 + ((H(cx, cy, s + 3) * 4) | 0), p = (a, b, c) => { if(x + a >= x0 && x + a < x0 + w && y + b >= y0 && y + b < y0 + h) P.px(x + a, y + b, c); };
    if(r < 0.32){ p(0, 0, R[0]); p(0, 1, R[2]); p(1, 1, R[3]); p(2, 0, R[2]); }
    else if(r < 0.44){ p(0, 0, R[2]); p(1, 1, R[3]); p(2, 1, R[3]); p(3, 0, R[2]); p(1, 0, R[0]); }
    else if(r < 0.5 && blom.length){ const c = blom[(H(cx, cy, 8) * blom.length) | 0]; p(1, 0, c); p(0, 1, c); p(2, 1, c); p(1, 2, c); p(1, 1, c === GUL[1] ? F.orange[1] : GUL[1]); p(2, 2, R[3]); }
    else if(r > 0.975){ p(0, 0, STEN[0]); p(1, 0, STEN[1]); p(0, 1, STEN[1]); p(1, 1, STEN[2]); p(2, 1, R[3]); }
  }
}
function asfalt(P, x0, y0, w, h, s, ton){
  const mork = A.mix(F.asf[ton], F.asf[ton + 1], 0.4), ljus = A.mix(F.asf[ton], F.asf[ton - 1], 0.4);
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const n = brus(x, y, s, 17), r = H(x, y, s); P.px(x, y, r < 0.02 ? ljus : r > 0.985 ? mork : n > 0.7 ? mork : F.asf[ton]); }
}
// betongplattor med ljus kant och fog
function betong(P, x0, y0, w, h, s){
  const B = F.betong; for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const i = (((x + 160) % 16) + 16) % 16, j = (((y - y0) % 12) + 12) % 12, t = H(Math.floor((x + 160) / 16), Math.floor((y - y0) / 12), s);
    P.px(x, y, i === 15 || j === 11 ? B[3] : i === 0 || j === 0 ? B[1] : t < 0.25 ? A.mix(B[2], B[1], 0.5) : t > 0.85 ? A.mix(B[2], B[3], 0.35) : B[2]); }
  for(let i = 0; i < w * h / 190; i++){ const x = x0 + ((H(i, s, 5) * w) | 0), y = y0 + ((H(i, s, 6) * h) | 0); P.px(x, y, B[3]); if(i % 3 === 0) P.px(x + 1, y, B[3]); }
}
// en bana: niva 0 gräs, 1 asfalt, 2 lång asfalt, 3 jumbobana (bredare märken, lampor)
function bana(P, y0, h, niva, s, typ){
  const VX = -KANT.x, HX = 192 + KANT.x, R = MARK[typ] || PAL.gras;
  if(niva <= 0){   // klippt gräsbana med mjuka ränder, hjulspår och små koner
    for(let y = y0; y < y0 + h; y++) for(let x = VX; x < HX; x++){ const rand = (((x + 640) >> 4) & 1), r = H(x, y, s), kant = (x + 640) & 15; let c = rand ? A.mix(R[0], R[1], 0.25) : R[1]; if(kant === 0 && r < 0.5) c = R[1]; if(r < 0.05) c = rand ? R[1] : R[2]; P.px(x, y, c); }
    const J = [PAL.jord[0], PAL.jord[1]]; for(const dy of [-4, 4]) for(let x = 8; x < 186; x++){ const y = y0 + (h >> 1) + dy, r = H(x, dy, s); if(r < 0.72) P.px(x, y, typ === 'sno' ? R[3] : A.mix(J[1], R[2], 0.35)); if(r > 0.2 && r < 0.6) P.px(x, y + 1, typ === 'sno' ? R[2] : A.mix(J[0], R[1], 0.45)); }
    for(let x = -20; x < HX; x += 16) for(const y of [y0 + 1, y0 + h - 2]){ P.px(x, y - 2, F.orange[0]); P.rect(x, y - 1, 2, 1, VIT[0]); P.rect(x - 1, y, 3, 1, F.orange[1]); P.px(x + 2, y, R[3]); P.rect(x, y + 1, 3, 1, R[3]); }
    return;
  }
  const x0 = niva === 1 ? 56 : VX, x1 = HX, my = y0 + (h >> 1);
  P.rect(x0, y0, x1 - x0, h, F.asf[1]); asfalt(P, x0, y0 + 1, x1 - x0, h - 2, s, 2); P.rect(x0, y0 + h - 1, x1 - x0, 1, F.asf[4]); if(niva === 1) P.rect(x0, y0, 1, h, F.asf[1]);
  const xa = Math.max(x0, 0) + 2;
  P.rect(xa, y0 + 2, x1 - xa, 1, VIT[1]); P.rect(xa, y0 + h - 3, x1 - xa, 1, VIT[1]);
  // gummispår där planen tar mark
  for(let x = xa + 26; x < 176; x++) for(const dy of [-3, -2, 2, 3]) if(H(x >> 2, dy, s) < 0.45) P.px(x, my + dy, F.asf[3]);
  for(let x = xa + 24; x < 164; x += 12){ P.rect(x, my, 7, 1, VIT[0]); P.rect(x, my + 1, 7, 1, F.asf[3]); }
  const strecks = niva >= 3 ? 5 : 4, st = (h - 8) / strecks;   // tröskelmärken och bannummer i båda ändar
  for(const x of [xa + 2, 181]) for(let i = 0; i < strecks; i++) P.rect(x, Math.round(y0 + 4 + i * st), 8, 2, VIT[0]);
  smatext(P, xa + 13, my - 2, niva >= 3 ? '09' : '9', VIT[0]); smatext(P, 170, my - 2, '27', VIT[0]);
  if(niva >= 3) for(const x of [xa + 34, xa + 58, 128, 152]) for(const y of [my - 6, my + 4]){ P.rect(x, y, 8, 3, VIT[1]); P.rect(x, y, 8, 1, VIT[0]); }
  if(niva >= 2) for(let x = -24; x < x1; x += 12) for(const y of [y0 - 1, y0 + h]){ P.px(x, y, F.asf[4]); P.px(x + 1, y, F.asf[4]); P.px(x, y - 1, niva >= 3 ? F.glas[0] : GUL[0]); P.px(x + 1, y - 1, niva >= 3 ? F.glas[1] : GUL[1]); }
}
// golvplattor 12×12 med fasad kant. mal(ix, iy, x, y) får lägga mönster
function golvRutor(P, x0, y0, w, h, r, mal){
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const rx = (x - x0) % 12, ry = (y - y0) % 12, ix = ((x - x0) / 12) | 0, iy = ((y - y0) / 12) | 0, t = H(ix, iy, 31); let c = t < 0.22 ? A.mix(r[0], r[1], 0.4) : t > 0.8 ? A.mix(r[1], r[2], 0.35) : r[1];
    if(rx === 11 || ry === 11) c = r[2]; else if(rx === 0 || ry === 0) c = r[0];
    const m = mal && mal(ix, iy, rx, ry); P.px(x, y, m || c); }
}
// heltäckningsmatta: låg kontrast, små plan-romber i mönster
function matta(P, x0, y0, w, h, M){
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const a = ((x + y * 2) % 16), b = ((x - y * 2 + 640) % 16), r = H(x, y, 44); P.px(x, y, a === 0 && b === 0 ? M[0] : (a === 0 || b === 0) && (x + y) & 1 ? A.mix(M[1], M[2], 0.7) : r < 0.03 ? A.mix(M[1], M[0], 0.5) : M[1]); }
}
// skuggan som en vägg kastar på golvet nedanför
const fotskugga = (P, y, w = 192, x0 = 0) => { P.rect(x0, y, w, 1, 0x1e1a14, 0.3); P.rect(x0, y + 1, w, 1, 0x1e1a14, 0.18); P.rect(x0, y + 2, w, 1, 0x1e1a14, 0.08); };
function vaggFram(P, y0, h, dorrar, fonster = true, tak = null){
  const V = F.vagg, G = F.glas; P.rect(0, y0, 192, h, V[1]);
  P.rect(0, y0, 192, 2, tak ? tak[1] : V[0]); P.rect(0, y0, 192, 1, tak ? tak[0] : V[0]); P.rect(0, y0 + 2, 192, 1, V[3]);      // taklisten
  P.rect(0, y0 + h - 2, 192, 1, V[2]); P.rect(0, y0 + h - 1, 192, 1, V[4]);
  if(fonster){ const fh = h - 6; for(let x = 2; x < 186; x += 12){ P.rect(x, y0 + 3, 10, fh + 1, V[3]); P.rect(x + 1, y0 + 3, 8, fh, G[2]); P.rect(x + 1, y0 + 3, 8, 1, G[1]); P.rect(x + 5, y0 + 3, 1, fh, V[2]);
      for(let j = 0; j < fh; j++){ P.px(x + 3 - j + 1, y0 + 3 + j, G[0]); if(j < 2) P.px(x + 8 - j, y0 + 3 + j, G[0]); } P.rect(x + 8, y0 + 4, 1, fh - 1, G[3]); P.rect(x, y0 + 3 + fh, 10, 1, V[0]); } }
  for(const [x, b] of dorrar){ const v = x - (b >> 1); P.rect(v - 1, y0 + 2, b + 2, h - 2, V[4]); P.rect(v, y0 + 3, b, h - 3, G[1]); P.rect(v, y0 + 3, b, 1, G[2]); for(let j = 0; j < h - 4; j++){ P.px(v + 2 + (h - 5 - j), y0 + 4 + j, G[0]); if(b > 10) P.px(v + (b >> 1) + 2 + (h - 5 - j), y0 + 4 + j, G[0]); } P.rect(x - 1, y0 + 3, 1, h - 3, V[4]); P.rect(x, y0 + 3, 1, h - 3, F.stal[2]); P.rect(v - 1, y0 + 1, b + 2, 2, F.bla[3]); P.rect(v - 1, y0 + 1, b + 2, 1, F.bla[2]); }
}
// ---------- träden i skogsbrynet, ett slag per flygplats ----------
const trad = (typ, i) => bild('trad' + typ + i, 26, 34, (P) => {
  P.skugga(13, 31, 8, 2);
  if(typ === 'sand'){ const G = [0xa8cc70, 0x7cae54, 0x558a44, 0x3c6a38]; lada(P, 10, 10, 6, 21, G, 2); lada(P, 4, 15, 4, 9, G, 1); lada(P, 6, 21, 5, 3, G, 0); if(i){ lada(P, 19, 12, 4, 10, G, 1); lada(P, 15, 19, 6, 3, G, 0); } for(let y = 13; y < 29; y += 3){ P.px(12, y, 0xf8f4c8); P.px(14, y + 1, 0x3c6a38); } P.rect(12, 8, 2, 2, 0xf592b8); return; }
  if(typ === 'o'){ for(let y = 12; y < 31; y++){ const x = 12 + Math.round(Math.sin((y - 12) / 19 * 1.6) * 3) * (i ? -1 : 1); P.rect(x, y, 3, 1, y % 3 ? TRA[1] : TRA[2]); P.px(x + 2, y, TRA[3]); }
    for(const [dx, dy] of [[-11, 2], [-9, -5], [11, 2], [9, -5], [0, -9], [-6, 6], [7, 6]]) for(let t = 0; t <= 12; t++){ const u = t / 12, x = 13 + dx * u, y = 11 + dy * u + u * u * 5 - 2; P.rect(Math.round(x), Math.round(y), 2, 1, GRAS[dy < -3 ? 1 : 2]); P.px(Math.round(x), Math.round(y) - 1, GRAS[0]); P.px(Math.round(x), Math.round(y) + 1, GRAS[3]); }
    P.rect(12, 12, 2, 2, TRA[3]); P.rect(14, 13, 2, 2, TRA[2]); return; }
  P.rect(11, 25, 4, 6, TRA[2]); P.rect(11, 25, 1, 6, TRA[1]); P.rect(14, 25, 1, 6, TRA[3]);
  if(typ === 'sno' || i === 1){ const G = [0x7cb46a, 0x4c8a4a, 0x35703e, 0x245432]; for(let n = 0; n < 3; n++){ const y = 2 + n * 8, b = 5 + n * 2.5; poly(P, [[13, y], [13 + b, y + 10], [13 - b, y + 10]], [G[0], G[1], G[3]]); P.rect(Math.round(13 - b) + 2, y + 9, Math.round(b * 2) - 4, 1, G[2]); if(typ === 'sno') poly(P, [[13, y], [13 + b * 0.6, y + 5], [13, y + 4], [13 - b * 0.7, y + 6]], [0xffffff, 0xeaf1f8, 0xc8d6e4]); } }
  else lov(P, [[13, 9, 7.2], [7, 14, 5.8], [19, 14, 5.8], [13, 18, 7]], i === 2 ? [0xd4e070, 0xa8c04a, 0x7a9a36, 0x567428] : GRAS, i);
});
const buske = (typ, i) => bild('buske' + typ + i, 16, 12, (P) => { P.skugga(8, 10, 6, 1); if(typ === 'sand'){ lov(P, [[8, 6, 3.6]], [0xa8cc70, 0x7cae54, 0x558a44, 0x3c6a38]); P.px(8, 3, 0xf592b8); return; }
  lov(P, [[5, 7, 3.4], [10, 6, 4], [8, 7, 3.4]], GRAS, i); if(typ === 'sno'){ P.rect(7, 2, 6, 1, 0xffffff); P.rect(3, 4, 4, 1, 0xffffff); } else for(const [x, y] of [[5, 6], [9, 4], [11, 7]]) P.px(x, y, i ? ROD[0] : VIT[0]); });
// lay: { banaA, banaB (-1 = inte byggd), gater, kontroller, mark }
const MARKC = new Map();
export function mark(lay){
  const nyckel = JSON.stringify(lay); let ut = MARKC.get(nyckel); if(ut) return ut;
  const K = KARTA, X0 = KANT.x, Y0 = KANT.y, W = 192 + 2 * X0, HH = K.H + Y0, B = A.Pix(W, HH), typ = lay.mark || 'gras';
  // P ritar i kartans koordinater: (0, 0) är kartans hörn
  const P = { px: (x, y, c, a) => B.px(x + X0, y + Y0, c, a), rect: (x, y, w, h, c, a) => B.rect(Math.round(x) + X0, Math.round(y) + Y0, w, h, c, a) };
  gras(P, -X0, -Y0, W, Y0 + K.A0, 1, typ);
  if(lay.banaB >= 0) bana(P, K.B0, K.BH, lay.banaB, 9, typ);
  bana(P, K.A0, K.AH, lay.banaA, 2, typ);
  if(lay.banaA === 1) gras(P, -X0, K.A0, 56 + X0, K.AH, 12, typ);
  // taxibanan i asfalt, plattan i betong
  const yT = K.A0 + K.AH; asfalt(P, -X0, yT, W, 12, 4, 1); P.rect(-X0, yT, W, 1, F.asf[0]); P.rect(-X0, yT + 11, W, 1, F.asf[3]);
  for(let x = -X0; x < 192 + X0; x += 8){ P.rect(x, K.TAXI, 5, 1, GUL[1]); P.rect(x, K.TAXI + 1, 5, 1, F.asf[3]); }
  betong(P, -X0, yT + 12, W, K.V1 - yT - 12, 7);
  for(let i = 0; i < 6; i++){
    const x = gateX(i), op = i < lay.gater, c = op ? GUL[1] : F.betong[0], m = op ? GUL[3] : F.betong[3];
    P.rect(x, yT + 12, 1, K.V1 - yT - 16, c); P.rect(x + 1, yT + 12, 1, K.V1 - yT - 16, m);
    for(let d = 0; d < 5; d++){ P.px(x - d, yT + 11 - 1 - d + 1, c); P.px(x + 1 + d, yT + 10 - d + 1, c); }                       // svängen från taxibanan
    if(i) for(let y = yT + 14; y < K.V1 - 4; y += 4) P.rect(x - 16, y, 1, 2, op ? VIT[0] : F.betong[0]);
    P.rect(x - 7, K.V1 - 5, 15, 1, op ? ROD[1] : F.betong[3]);
    if(op){ smatext(P, x - 13, yT + 15, 'ABCDEF'[i], GUL[1]); } else { for(const dx of [-9, 7]){ P.px(x + dx + 1, K.V1 - 12, F.orange[0]); P.rect(x + dx, K.V1 - 11, 3, 1, VIT[0]); P.rect(x + dx, K.V1 - 10, 3, 1, F.orange[1]); P.rect(x + dx - 1, K.V1 - 9, 5, 1, F.orange[2]); } P.rect(x - 6, K.V1 - 11, 13, 1, ROD[1]); for(let q = 0; q < 13; q += 4) P.rect(x - 6 + q, K.V1 - 11, 2, 1, VIT[0]); }
  }
  for(let x = -X0; x < 192 + X0; x += 6){ P.rect(x, K.V1 - 2, 3, 1, VIT[1]); }                                                       // bagagevagnens väg
  // terminalen
  gras(P, -X0, K.V1, X0, K.GATA - K.V1, 15, typ); gras(P, 192, K.V1, X0, K.GATA - K.V1, 16, typ);
  matta(P, 0, K.LO, 192, K.V2 - K.LO, F.matta);
  P.rect(0, K.LO + 34, 192, 1, F.matta[3]); P.rect(0, K.LO + 35, 192, 1, F.golv[3]);
  golvRutor(P, 84, K.LO + 36, 24, K.V2 - K.LO - 36, F.golv); golvRutor(P, 0, K.LO + 36, 84, K.V2 - K.LO - 36, F.golv); golvRutor(P, 108, K.LO + 36, 84, K.V2 - K.LO - 36, F.golv);
  vaggFram(P, K.V1, K.LO - K.V1, Array.from({ length: lay.gater }, (_, i) => [gateX(i), 8]), true, [F.bla[1], F.bla[2]]); fotskugga(P, K.LO);
  golvRutor(P, 0, K.HALL, 192, K.V3 - K.HALL, F.golv, (ix, iy, x, y) => { const i = ix + (x > 5 ? 1 : 0), j = iy + (y > 5 ? 1 : 0), d = Math.abs(x > 5 ? x - 11 : x + 1) + Math.abs(y > 5 ? y - 11 : y + 1); return (i + j) & 1 || d > 2 ? 0 : d === 2 ? 0xe0b48c : 0xd08c64; });
  vaggFram(P, K.V2, K.HALL - K.V2, kontrollX.slice(0, Math.max(1, lay.kontroller)).map(x => [x, 12]), true); fotskugga(P, K.HALL);
  // gångmattan från entrén, sittgruppen och växterna i hallens vänstra del
  for(let y = K.V3 - 22; y < K.V3; y++) for(let x = 84; x < 108; x++){ const k = Math.min(x - 84, 107 - x, y - K.V3 + 22); P.px(x, y, k === 0 ? F.bla[3] : k === 1 ? GUL[1] : (x + y) % 6 === 0 ? F.bla[1] : F.bla[2]); }
  // entréväggen, trottoaren och gatan
  vaggFram(P, K.V3, K.GATA - K.V3, [[96, 16], [8, 8]], false, [F.tegel[0], F.tegel[1]]);
  for(let x = -X0; x < 192 + X0; x++) for(let y = K.GATA; y < K.GATA + 8; y++){ const i = (x + 160) % 8, j = y - K.GATA; P.px(x, y, i === 7 || j === 3 ? STEN[2] : i === 0 || j === 0 ? A.mix(STEN[0], STEN[1], 0.3) : A.mix(STEN[0], STEN[1], 0.7)); }
  fotskugga(P, K.GATA); P.rect(-X0, K.GATA + 7, W, 1, STEN[0]); P.rect(-X0, K.GATA + 8, W, 1, STEN[3]);
  asfalt(P, -X0, K.GATA + 9, W, K.H - K.GATA - 9, 7, 2); P.rect(-X0, K.GATA + 9, W, 1, F.asf[4]);
  for(let x = -X0 + 4; x < 192 + X0; x += 14) if(x < 78 || x > 104) P.rect(x, K.GATA + 21, 8, 1, VIT[1]);
  for(let x = 86; x < 108; x += 5) P.rect(x, K.GATA + 10, 3, K.H - K.GATA - 11, VIT[1]);                                            // övergångsstället
  ut = B.canvas(); const g = ut.getContext('2d'), lagg = (c, x, y) => g.drawImage(c, Math.round(x) + X0, Math.round(y) + Y0);
  // skogsbrynet bakom flygplatsen, staketet mot banan och buskar vid terminalens gavlar
  const T = [], gles = typ === 'sand' ? 0.55 : typ === 'o' ? 0.25 : 0; for(let r = 0; r < 5; r++) for(let i = 0; i < 14; i++){ const x = -X0 - 10 + i * 19 + (r & 1) * 9 + H(i, r, 3) * 6, y = -Y0 - 12 + r * 14 + H(i, r, 4) * 6; if(H(i, r, 5) < (r === 4 ? 0.45 : gles)) continue; T.push([y, x, (H(i, r, 6) * 3) | 0]); }
  T.sort((a, b) => a[0] - b[0]); for(const [y, x, i] of T) lagg(trad(typ, typ === 'sno' || typ === 'gras' ? i : i & 1), x, y);
  if(lay.banaB < 0){ for(const [x, i] of [[20, 0], [58, 1], [100, 0], [178, 1], [-14, 1]]) lagg(buske(typ, i), x, 24 + (i ? 4 : 0)); g.drawImage(staket(), 0, Y0 + K.B0 - 2); }
  for(const x of [-18, 194]) for(let i = 0; i < 7; i++) lagg(buske(typ, i & 1), x + (i & 1 ? 4 : 0), K.V1 + 8 + i * 23);
  lagg(bild('hallbank', 26, 14, (Q) => { Q.skugga(13, 12, 12, 1); for(let i = 0; i < 4; i++){ lada(Q, 1 + i * 6, 1, 6, 6, [F.tegel[0], F.tegel[1], F.tegel[2]], 1); Q.rect(1 + i * 6, 7, 6, 2, F.tegel[0]); } Q.rect(1, 9, 24, 1, F.stal[2]); for(const x of [3, 22]) Q.rect(x, 10, 1, 2, F.stal[3]); }), 28, 279);
  for(const x of [18, 58]) lagg(pynt('vaxt'), x, 273);
  MARKC.set(nyckel, ut); if(MARKC.size > 12) MARKC.delete(MARKC.keys().next().value); return ut;
}
const staket = () => bild('staket', 192 + 2 * KANT.x, 12, (P) => { for(let x = 2; x < P.w; x += 10){ P.rect(x, 1, 2, 10, TRA[1]); P.rect(x, 1, 1, 10, TRA[0]); P.px(x + 1, 10, TRA[3]); } for(const y of [3, 7]){ P.rect(0, y, P.w, 1, TRA[0]); P.rect(0, y + 1, P.w, 1, TRA[2]); } });
// rutan under allt: gräset som syns om skärmen är större än kartan
export const markfarg = (typ) => C((MARK[typ] || PAL.gras)[1]);

// =====================================================================================
// föremål (med kontur)
// =====================================================================================
export const torn = (niva) => bild('torn' + (niva >= 2 ? 2 : 1), 24, 48, (P) => {
  const hog = niva >= 2, t = hog ? 6 : 16, V = F.vagg;
  P.skugga(12, 45, 10, 2);
  lada(P, 8, t + 12, 8, 32 - t + 1, [V[0], V[1], V[3]]); P.rect(13, t + 13, 2, 31 - t, V[2]);
  for(let y = t + 16; y < 40; y += 7){ P.rect(10, y, 3, 3, F.glas[3]); P.rect(10, y, 3, 1, F.glas[1]); P.rect(9, y + 3, 5, 1, V[3]); }
  P.rect(8, 39, 8, 1, ROD[1]); P.rect(14, 39, 2, 1, ROD[2]); lada(P, 6, 43, 12, 2, STEN);
  poly(P, [[4, t + 10], [20, t + 10], [17, t + 13], [7, t + 13]], [V[1], V[2], V[3]]);
  lada(P, 2, t + 2, 20, 8, [F.bla[2], F.bla[3], F.bla[4]], 1); P.rect(3, t + 3, 18, 5, F.glas[2]); P.rect(3, t + 3, 18, 1, F.glas[1]); for(const x of [7, 12, 17]) P.rect(x, t + 3, 1, 5, F.bla[3]); for(const x of [4, 9, 14]){ P.px(x + 1, t + 4, F.glas[0]); P.px(x, t + 5, F.glas[0]); P.px(x, t + 6, F.glas[1]); } P.rect(18, t + 4, 3, 4, F.glas[3]);
  lada(P, 1, t - 1, 22, 3, [ROD[0], ROD[1], ROD[2]], 1); lada(P, 5, t - 3, 14, 2, [ROD[1], ROD[2], ROD[2]]);
  P.rect(12, t - 6, 1, 3, STEN[2]); P.px(12, t - 6, ROD[1]); P.rect(7, t - 5, 3, 1, F.stal[0]); P.px(8, t - 4, F.stal[2]);
});
export const vindstrut = (fi) => bild('strut' + (fi & 1), 20, 26, (P) => {
  P.skugga(3, 24, 3, 1); P.rect(2, 3, 2, 21, F.stal[1]); P.rect(3, 3, 1, 21, F.stal[3]); P.rect(2, 2, 2, 1, ROD[1]); P.rect(1, 23, 4, 1, F.stal[3]);
  const v = fi & 1; for(let i = 0; i < 5; i++){ const h = 6 - i, y = 3 + (i > 1 ? v : 0) + (i > 3 ? v : 0) + (i >> 1), c = i % 2 ? [VIT[0], VIT[1], VIT[2]] : F.orange; for(let j = 0; j < h; j++) P.rect(4 + i * 3, y + j, 3, 1, j === 0 ? c[0] : j === h - 1 ? c[2] : c[1]); }
});
export const disk = (nr) => bild('disk' + nr, 20, 14, (P) => {
  lada(P, 1, 4, 18, 9, [F.bla[1], F.bla[2], F.bla[4]]); P.rect(1, 3, 18, 3, F.kram[1]); P.rect(1, 3, 18, 1, F.kram[0]); P.rect(1, 5, 18, 1, F.kram[3]);
  P.rect(1, 11, 18, 1, F.bla[3]); P.rect(2, 7, 16, 1, F.bla[1]);
  lada(P, 2, 1, 5, 4, F.nattR); P.rect(3, 2, 3, 1, F.glas[1]);                                      // skärmen
  lada(P, 13, 2, 5, 3, F.stal); P.rect(14, 2, 3, 1, VIT[0]);                                        // vågen
  lada(P, 7, 6, 6, 7, [GUL[0], GUL[1], GUL[2]], 1); smatext(P, 9, 7, nr, F.natt);
});
export const kontroll = (fi) => bild('kontroll' + (fi & 1), 32, 22, (P) => {
  P.skugga(16, 20, 14, 1); const S = F.stal, grn = fi & 1;
  P.rect(5, 6, 7, 13, F.glas[0], 0.45); lada(P, 2, 4, 3, 16, S); lada(P, 12, 4, 3, 16, S); lada(P, 1, 1, 15, 4, S, 1); P.rect(6, 2, 5, 2, F.natt); P.rect(7, 2, 3, 1, grn ? F.gron[1] : ROD[1]);
  for(const y of [8, 12, 16]){ P.px(4, y, F.bla[2]); P.px(12, y, F.bla[2]); }
  lada(P, 18, 6, 12, 9, [F.bla[1], F.bla[2], F.bla[3]], 1); P.rect(20, 9, 8, 4, F.natt); for(let x = 20; x < 28; x += 2) P.rect(x, 9, 1, 3, 0x4a3e5e); P.rect(20, 7, 4, 1, F.glas[1]); P.px(27, 7, grn ? F.gron[1] : GUL[1]);
  P.rect(17, 14, 14, 3, F.asf[3]); P.rect(17, 14, 14, 1, F.asf[1]); for(let x = 18 + grn * 2; x < 31; x += 4) P.px(x, 15, F.asf[1]); P.rect(17, 17, 14, 1, S[2]); P.rect(18, 18, 2, 2, S[3]); P.rect(28, 18, 2, 2, S[3]);
});
export const gatedisk = (bokstav, aktiv) => bild('gd' + bokstav + aktiv, 20, 20, (P) => {
  P.skugga(10, 18, 8, 1); P.rect(9, 9, 2, 4, F.stal[2]); P.px(9, 9, F.stal[0]);
  lada(P, 1, 1, 18, 9, F.nattR, 1); P.rect(2, 2, 7, 7, F.nattR[3]); smatext(P, 4, 3, bokstav, GUL[1]);
  P.rect(10, 3, 7, 1, aktiv ? F.gron[1] : 0x6a5a80); P.rect(10, 5, 5, 1, aktiv ? VIT[1] : 0x6a5a80); P.rect(10, 7, 6, 1, aktiv ? GUL[1] : 0x4a3e5e);
  lada(P, 2, 12, 16, 7, [F.bla[1], F.bla[2], F.bla[4]]); P.rect(2, 12, 16, 2, F.kram[0]); P.rect(2, 13, 16, 1, F.kram[2]); P.rect(8, 15, 4, 2, GUL[1]);
});
// pynten som spelaren ställer ut
export const PYNT = ['bank', 'vaxt', 'tavla', 'fontan', 'modell'];
export function pynt(typ, fi = 0, mk = 0, farg = 'bla'){
  if(typ === 'bank') return bild('p_bank', 28, 14, (P) => {
    P.skugga(14, 12, 12, 1); for(let i = 0; i < 4; i++){ const x = 2 + i * 6; lada(P, x, 1, 6, 7, [F.bla[1], F.bla[2], F.bla[3]], 1); P.rect(x, 7, 6, 2, F.bla[1]); P.px(x + 5, 8, F.bla[3]); P.rect(x + 1, 2, 2, 1, F.bla[0]); }
    P.rect(1, 6, 1, 4, F.stal[1]); P.rect(26, 6, 1, 4, F.stal[2]); P.rect(2, 9, 24, 1, F.stal[2]); for(const x of [4, 23]) P.rect(x, 10, 1, 2, F.stal[3]);
  });
  if(typ === 'vaxt') return bild('p_vaxt', 16, 22, (P) => {
    P.skugga(8, 20, 6, 1); lada(P, 5, 14, 7, 6, [F.tegel[0], F.tegel[1], F.tegel[2]]); P.rect(4, 13, 9, 2, F.tegel[1]); P.rect(4, 13, 9, 1, F.tegel[0]); P.rect(6, 16, 4, 1, VIT[1]);
    lov(P, [[8, 4, 3.4], [4, 7, 3], [12, 7, 3], [8, 9, 3.6], [5, 10, 2.4], [11, 10, 2.4]], GRAS, 2);
  });
  if(typ === 'tavla') return bild('p_tavla' + (fi & 1), 24, 25, (P) => {
    P.skugga(12, 23, 8, 1); P.rect(11, 16, 2, 6, F.stal[2]); P.rect(11, 16, 1, 6, F.stal[0]); lada(P, 7, 21, 10, 2, F.stal);
    lada(P, 1, 1, 22, 16, F.nattR, 1); P.rect(2, 2, 20, 3, F.bla[3]); P.rect(3, 3, 5, 1, VIT[0]); P.rect(18, 3, 3, 1, GUL[1]); P.rect(2, 5, 20, 11, 0x1c1626);
    for(let r = 0; r < 4; r++){ const y = 6 + r * 3 - (r > 2 ? 1 : 0); P.rect(3, y, 4, 1, GUL[1]); P.rect(8, y, [7, 5, 8, 6][r], 1, VIT[1]); P.rect(18, y, 3, 1, (r + fi) % 3 ? F.gron[1] : F.orange[1]); }
  });
  if(typ === 'fontan') return bild('p_font' + (fi % 3), 30, 24, (P) => {
    const V = PAL.vatten, s = fi % 3; P.skugga(15, 21, 13, 2);
    form(P, 0, 10, 30, 13, (x, y) => ((x - 14.5) / 13.5) ** 2 + ((y - 16) / 5.4) ** 2 <= 1, F.stal); form(P, 0, 10, 30, 12, (x, y) => ((x - 14.5) / 11.2) ** 2 + ((y - 15) / 3.8) ** 2 <= 1, [V[3], V[2], V[1]]); for(const [x, y] of [[6 + s, 15], [20 - s, 17], [12 + s, 18], [22, 14]]) P.rect(x, y, 3, 1, V[0]);
    lada(P, 13, 7, 4, 9, F.stal); form(P, 7, 5, 16, 5, (x, y) => ((x - 14.5) / 6.4) ** 2 + ((y - 7) / 1.9) ** 2 <= 1, F.stal); P.rect(10, 6, 10, 1, V[1]);
    P.rect(14, 1, 2, 5, V[0]); P.px(14, 1 + (s & 1), VIT[0]); for(const q of [-1, 1]) for(let t = 0; t < 7; t++) if((t + s) % 3) P.px(Math.round(14.5 + q * (2 + t)), 2 + Math.round(t * t * 0.28), t < 3 ? VIT[0] : V[0]); for(const x of [8, 21]) for(let y = 9; y < 14; y++) if((y + s) % 3) P.px(x, y, V[0]);
  });
  // flygplansmodellen: planet spelaren valt i hangaren, från sidan på en sockel (s7)
  return bild('p_modell' + mk + farg, 26, 24, (P) => {
    const kr = FARGER[farg] || FARGER.bla, L = 14 + 2 * mk, x0 = 13 - (L >> 1), x1 = x0 + L - 1, W = F.plat;
    P.skugga(13, 22, 9, 1); lada(P, 6, 15, 14, 7, [TRA[0], TRA[1], TRA[3]]); P.rect(5, 14, 16, 2, TRA[1]); P.rect(5, 14, 16, 1, TRA[0]); P.rect(9, 18, 8, 2, GUL[1]); P.rect(9, 18, 8, 1, GUL[0]); P.rect(12, 11, 2, 3, F.stal[2]);
    poly(P, [[x0, 1], [x0 + 3, 1], [x0 + 6, 6], [x0 + 1, 6]], [kr[0], kr[1], kr[2]]);
    form(P, x0, 4, L, 6, (x, y) => x >= x0 && x <= x1 && y >= (x > x1 - 2 ? 6 : 5) && y <= (x < x0 + 3 ? 7 : x > x1 - 1 ? 8 : 9), W); P.rect(x0 + 1, 7, L - 2, 1, kr[1]);
    for(let x = x0 + 5; x < x1 - 4; x += 2) P.px(x, 6, F.glas[3]); P.rect(x1 - 3, 6, 2, 1, F.glas[2]);
    const v = x0 + (L >> 1); poly(P, [[v + 3, 8], [v - 1, 8], [v - 4, 12], [v - 1, 12]], [W[0], W[1], W[3]]); if(mk >= 2) P.rect(v, 10, 3, 2, F.stal[2]);
  });
}
// butikerna längst ner i loungen: markis, väggskylt, disk med varor och bord framför
export function butik(typ, fi = 0){
  const w = BUTIK[typ][1] - BUTIK[typ][0];
  return bild('b_' + typ + (fi & 1), w + 2, 28, (P) => {
    const tak = { cafe: F.orange, restaurang: ROD, taxfree: LILA, lounge: F.bla.slice(1) }[typ], lo = typ === 'lounge';
    for(let y = 7; y < 27; y++) for(let x = 1; x <= w; x++){ const j = (y - 7) % 5; P.px(x, y, lo ? ((x + y) % 8 === 0 ? F.bla[1] : F.bla[2]) : j === 4 ? TRA[2] : (x + ((y / 5) | 0) * 11) % 17 === 0 ? TRA[2] : j === 0 ? A.mix(TRA[0], TRA[1], 0.4) : TRA[1]); }
    // disken
    lada(P, 2, 8, w - 2, 8, lo ? [F.bla[2], F.bla[3], F.bla[4]] : [TRA[1], TRA[2], TRA[4]]); P.rect(2, 8, w - 2, 3, F.kram[1]); P.rect(2, 8, w - 2, 1, F.kram[0]); P.rect(2, 10, w - 2, 1, F.kram[3]); for(let x = 6; x < w - 2; x += 6) P.rect(x, 12, 1, 3, lo ? F.bla[4] : TRA[3]);
    P.rect(1, 16, w, 1, 0x1e1a14, 0.25);
    if(typ === 'cafe'){ lada(P, 4, 4, 8, 6, F.stal, 1); P.rect(6, 6, 4, 2, F.natt); P.px(10, 5, ROD[1]); if(fi & 1) P.px(7, 5, VIT[0]); for(let i = 0; i < 3; i++){ P.rect(16 + i * 5, 7, 3, 3, VIT[0]); P.rect(16 + i * 5, 7, 3, 1, TRA[3]); P.px(18 + i * 5, 9, VIT[2]); } lada(P, 32, 5, 7, 5, [F.glas[0], F.glas[1], F.glas[2]]); P.rect(33, 7, 2, 2, F.orange[1]); P.rect(36, 7, 2, 2, ROD[0]);
      for(const x of [10, 29]){ rund(P, x, 21.5, 4.6, [TRA[0], F.kram[0], TRA[2]], 3.6); P.rect(x - 1, 20, 2, 2, VIT[0]); P.px(x - 1, 20, TRA[3]); for(const d of [-8, 6]){ lada(P, x + d, 20, 3, 4, [F.orange[0], F.orange[1], F.orange[2]]); } } }
    if(typ === 'restaurang'){ lada(P, 26, 5, 9, 5, F.stal); P.rect(27, 6, 3, 2, F.orange[1]); P.rect(31, 6, 3, 2, GUL[1]); for(let i = 0; i < 3; i++){ rund(P, 7 + i * 7, 8, 2.6, VIT, 1.6); P.rect(6 + i * 7, 7, 2, 1, [ROD[1], F.gron[1], GUL[1]][i]); }
      for(const x of [10, 28]){ lada(P, x - 5, 18, 11, 7, [VIT[0], VIT[0], VIT[2]], 1); P.rect(x - 5, 24, 11, 1, ROD[1]); P.rect(x - 2, 20, 4, 2, VIT[2]); P.rect(x - 1, 19, 3, 2, F.orange[1]); P.px(x - 1, 19, GUL[1]); P.px(x + 1, 20, GRAS[2]); P.rect(x + 3, 19, 1, 2, PAL.vatten[1]); for(const d of [-9, 7]) lada(P, x + d, 19, 3, 5, [ROD[0], ROD[1], ROD[2]]); } }
    if(typ === 'taxfree'){ P.rect(4, 6, 9, 3, F.natt); P.rect(5, 7, 5, 1, F.gron[1]); for(let i = 0; i < 6; i++){ const c = [ROD, GUL, F.gron, LILA, F.orange, PAL.vatten][i]; P.rect(16 + i * 4, 5, 2, 4, c[1]); P.px(16 + i * 4, 4, c[2]); P.px(16 + i * 4, 6, VIT[0]); }
      for(const x of [3, 22]){ lada(P, x, 18, 16, 8, [TRA[0], TRA[2], TRA[4]]); for(let i = 0; i < 4; i++){ const c = [GUL, ROD, PAL.vatten, F.gron][(i + (x > 9 ? 2 : 0)) % 4]; P.rect(x + 2 + i * 3 + (i > 1 ? 1 : 0), 19, 2, 3, c[1]); P.px(x + 2 + i * 3 + (i > 1 ? 1 : 0), 19, c[0]); P.rect(x + 2 + i * 3 + (i > 1 ? 1 : 0), 23, 2, 2, [LILA, F.orange, ROD, GUL][i][1]); } P.rect(x + 1, 22, 14, 1, TRA[1]); } }
    if(lo){ P.rect(6, 6, 6, 3, F.stal[1]); P.px(8, 5, F.stal[0]); for(let i = 0; i < 4; i++){ P.rect(18 + i * 3, 5, 1, 4, i & 1 ? GUL[1] : F.glas[0]); P.px(18 + i * 3, 4, VIT[0]); } P.rect(4, 13, w - 6, 1, GUL[1]);
      for(const x of [3, 19]){ lada(P, x, 17, 14, 5, [F.orange[0], F.orange[1], F.orange[2]], 1); P.rect(x, 21, 14, 4, F.orange[1]); P.rect(x + 1, 22, 12, 1, F.orange[0]); P.rect(x + 6, 18, 1, 6, F.orange[2]); P.rect(x, 25, 14, 1, F.orange[3]); } lov(P, [[w - 2, 19, 2.8]], GRAS); }
    // markisen med vågig kant
    for(let x = 1; x <= w; x++){ const r = ((x - 1) >> 2) & 1, i = (x - 1) & 3; P.rect(x, 1, 1, 5, r ? VIT[0] : tak[1]); P.px(x, 1, r ? VIT[0] : tak[0]); P.px(x, 4, r ? VIT[1] : tak[2]); if(i > 0 && i < 3) P.px(x, 6, r ? VIT[2] : tak[2]); }
  });
}
// byggplats: streckad ram i gult med ett litet plus i mitten
export const byggplats = (w, h) => bild('bygg' + w + 'x' + h, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, 0xfff0a0, 0.22);
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++) if(x === 1 || y === 1 || x === w - 2 || y === h - 2) P.px(x, y, ((x + y) >> 1) & 1 ? GUL[1] : F.natt);
  const cx = (w >> 1) - 1, cy = (h >> 1) - 1; P.rect(cx - 2, cy, 6, 2, VIT[0]); P.rect(cx, cy - 2, 2, 6, VIT[0]);
}, false);
// ---------- fordon ----------
const hjul = (P, x, y, fi) => { skiva(P, x, y, 2.3, F.asf[4]); P.px(x, y, F.stal[1]); P.px(x + (fi & 1 ? 1 : 0), y + (fi & 1 ? 0 : 1), F.stal[2]); };
export const buss = (dir, fi) => bild('buss' + dir + (fi & 1), 36, 20, (P) => {
  const X = (x, w = 1) => dir === 3 ? 36 - x - w : x, r = (x, y, w, h, c) => P.rect(X(x, w), y, w, h, c);
  P.skugga(18, 17, 16, 1); lada(P, 2, 2, 32, 14, [F.bla[1], F.bla[2], F.bla[4]], 2); P.rect(4, 2, 28, 2, F.kram[0]); P.rect(4, 3, 28, 1, F.kram[2]); r(12, 1, 8, 1, F.stal[2]);
  for(let i = 0; i < 4; i++){ r(8 + i * 6, 5, 5, 4, F.glas[2]); r(8 + i * 6, 5, 5, 1, F.glas[1]); P.px(X(9 + i * 6), 6, F.glas[0]); P.px(X(8 + i * 6), 7, F.glas[0]); r(9 + i * 6 + 1, 7, 2, 2, [0x8a5a34, 0x46405a, 0xe8822e, 0xc89438][i]); }
  r(2, 5, 5, 5, F.glas[1]); r(2, 5, 1, 5, F.glas[0]); r(2, 10, 32, 1, F.orange[1]); r(2, 11, 32, 1, F.bla[3]); r(2, 12, 2, 2, GUL[0]); r(33, 12, 1, 2, ROD[1]); smatext(P, 16, 11, '8', VIT[0]); P.rect(15, 12, 7, 1, F.bla[1]);
  hjul(P, X(9), 15, fi); hjul(P, X(27), 15, fi);
});
export const taxi = (dir, fi) => bild('taxi' + dir + (fi & 1), 26, 16, (P) => {
  const X = (x, w = 1) => dir === 3 ? 26 - x - w : x, r = (x, y, w, h, c) => P.rect(X(x, w), y, w, h, c), G = [GUL[0], GUL[1], GUL[2]];
  P.skugga(13, 13, 11, 1); lada(P, 7, 3, 12, 5, G, 2); lada(P, 2, 7, 22, 5, G, 1); r(8, 4, 5, 3, F.glas[2]); r(14, 4, 4, 3, F.glas[2]); r(8, 4, 5, 1, F.glas[1]); P.px(X(9), 5, F.glas[0]); r(11, 1, 5, 2, VIT[0]); r(11, 2, 5, 1, F.orange[1]);
  for(let x = 5; x < 22; x++) P.px(X(x), 9, x & 2 ? F.natt : VIT[0]); r(2, 8, 1, 2, VIT[0]); r(23, 8, 1, 2, ROD[1]); r(13, 7, 1, 4, GUL[2]);
  hjul(P, X(7), 11, fi); hjul(P, X(19), 11, fi);
});
export const tankbil = () => bild('tankbil', 26, 15, (P) => {
  P.skugga(13, 13, 11, 1); lada(P, 1, 2, 16, 8, [VIT[0], VIT[1], VIT[2]], 2); P.rect(2, 5, 14, 2, F.orange[1]); P.rect(2, 5, 14, 1, F.orange[0]); P.rect(6, 1, 4, 1, F.stal[2]); P.rect(5, 3, 1, 6, VIT[2]); P.rect(12, 3, 1, 6, VIT[2]);
  P.rect(1, 10, 23, 1, F.stal[3]); lada(P, 17, 3, 7, 8, [F.orange[0], F.orange[1], F.orange[2]], 1); P.rect(19, 4, 4, 3, F.glas[2]); P.px(19, 4, F.glas[0]); P.px(20, 4, F.glas[0]); P.px(23, 8, GUL[0]); P.rect(18, 2, 2, 1, GUL[1]);
  hjul(P, 5, 11, 0); hjul(P, 20, 11, 0);
});
export const bagagevagn = (fi) => slap(fi);
// ---------- bagaget: bandet bakom incheckningen, utloppet på plattan och bagagevagnen ----------
export const BAND = { x0: 104, x1: 184, y: 236 };        // väskornas mittlinje på bandet; x1 = luckan i väggen
export const UTLOPP = { x: 186, y0: 110, y1: 121 };      // bandstumpen ute på plattan, väskorna kommer upp underifrån
export const VAGN = { y: 117, hem: 158 };                 // bagagevagnens körväg längs terminalen och parkeringen
export const incheckBand = (fi) => bild('iband' + (fi & 3), 92, 14, (P) => {
  const S = F.stal; P.rect(0, 12, 84, 1, 0x1e1a14, 0.25); P.rect(0, 2, 84, 10, S[1]); P.rect(0, 2, 84, 1, S[0]); P.rect(0, 10, 84, 2, S[2]); P.rect(0, 11, 84, 1, S[3]); P.rect(0, 2, 1, 10, S[0]);
  P.rect(1, 4, 83, 5, F.asf[3]); P.rect(1, 4, 83, 1, F.asf[4]); for(let x = (fi & 3); x < 82; x += 4){ P.rect(1 + x, 5, 1, 4, F.asf[2]); }
  for(let x = 6; x < 80; x += 12) P.px(x, 11, F.stal[0]);
  lada(P, 81, 0, 11, 13, [F.bla[1], F.bla[2], F.bla[3]], 1); P.rect(83, 3, 7, 8, F.natt); for(let i = 0; i < 4; i++) P.rect(83 + i * 2, 3, 1, 6 + (i & 1), 0x4a3e5e); P.rect(83, 1, 7, 1, GUL[1]);
}, false);
export const utlopp = (fi) => bild('utl' + (fi & 3), 12, 22, (P) => {
  const S = F.stal; lada(P, 1, 1, 10, 19, S, 1); P.rect(3, 4, 6, 14, F.asf[3]); for(let y = 4 + (3 - (fi & 3)); y < 18; y += 4) P.rect(3, y, 6, 1, F.asf[2]);
  P.rect(2, 2, 8, 2, GUL[1]); P.rect(2, 2, 8, 1, GUL[0]); for(let x = 3; x < 10; x += 3) P.px(x, 3, F.natt); P.rect(1, 18, 10, 3, F.bla[3]); P.rect(1, 18, 10, 1, F.bla[2]); P.rect(3, 19, 6, 2, F.natt);
});
// traktorn som drar bagagesläpet, med föraren i orange väst. dir 2 vänster, 3 höger
export const traktor = (dir) => bild('trak' + dir, 18, 16, (P) => {
  const X = (x) => dir === 3 ? 17 - x : x, r = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(X(x + i), y + j, c); }, O = F.orange;
  P.skugga(9, 14, 7, 1);
  r(1, 8, 15, 5, O[1]); r(1, 7, 7, 1, O[0]); r(1, 8, 15, 1, O[0]); r(1, 12, 15, 1, O[2]); r(1, 9, 1, 3, F.stal[2]); r(1, 10, 1, 1, GUL[0]); r(3, 9, 4, 1, O[2]); r(3, 11, 4, 1, O[2]);
  r(13, 5, 2, 4, F.asf[3]); r(9, 8, 5, 1, F.asf[3]); r(7, 6, 1, 2, F.asf[4]); r(16, 11, 1, 1, F.stal[2]);
  r(9, 5, 4, 4, GUL[1]); r(9, 5, 4, 1, GUL[0]); r(8, 6, 1, 1, PAL.hud[1][1]); r(9, 2, 4, 3, PAL.hud[1][1]); r(9, 3, 1, 1, F.natt); r(9, 1, 4, 1, O[1]); r(8, 2, 5, 1, O[2]);
  for(const x of [4, 12]) hjul(P, X(x), 12, 0);
});
export const slap = () => bild('slap', 18, 11, (P) => {
  P.skugga(9, 9, 8, 1); const S = F.stal; P.rect(1, 4, 16, 3, S[1]); P.rect(1, 4, 16, 1, S[0]); P.rect(1, 7, 16, 1, S[3]); P.rect(1, 2, 1, 3, S[2]); P.rect(16, 2, 1, 3, S[2]); for(let x = 3; x < 16; x += 3) P.px(x, 5, S[2]);
  P.rect(3, 7, 3, 2, F.asf[4]); P.rect(12, 7, 3, 2, F.asf[4]); P.px(4, 8, S[1]); P.px(13, 8, S[1]);
});
// säkerhetskön: rutnätet i hallen framför kontrollerna. Rutan [kol, rad], 12×12 bildpunkter, rymmer två resenärer.
export const KO = { x0: 6, y0: 224, r: 12, kol: 8, rad: 4 };
export const koMitt = ([c, r]) => [KO.x0 + c * KO.r + 6, KO.y0 + r * KO.r + 6];
// golvet och banden för en dragen kö (ritas en gång per form). Bilden börjar i (KO.x0 - 1, KO.y0 - 4).
export function koGolv(ko){
  return bild('ko' + ko.join(';'), KO.kol * KO.r + 2, KO.rad * KO.r + 6, (P) => {
    const idx = new Map(ko.map(([c, r], i) => [c + ',' + r, i])), n = ko.length, B = F.bla;
    const pos = (c, r) => [1 + c * KO.r, 4 + r * KO.r], stolpar = new Set();
    ko.forEach(([c, r], t) => { const [x, y] = pos(c, r); P.rect(x, y, 12, 12, B[2]); for(let i = 0; i < 12; i += 4) for(let j = (i >> 2) & 1 ? 1 : 3; j < 12; j += 4) P.px(x + i + 1, y + j, B[1]);
      const nx = t > 0 ? ko[t - 1] : [c, r - 1], dx = Math.sign(nx[0] - c), dy = Math.sign(nx[1] - r); for(let q = -1; q <= 1; q++) P.px(x + 5 + dx * 2 + (dx ? -Math.abs(q) * dx : q), y + 5 + dy * 2 + (dy ? -Math.abs(q) * dy : q), VIT[0]); });   // pil framåt i kön
    ko.forEach(([c, r], t) => {
      const [x, y] = pos(c, r);
      const oppen = (dc, dr) => { const j = idx.get((c + dc) + ',' + (r + dr)); if(j != null && Math.abs(j - t) === 1) return true;
        if(t === 0 && dc === 0 && dr === -1) return true;                                   // huvudet: öppet mot kontrollerna
        if(t === n - 1 && t > 0){ const [pc, pr] = ko[t - 1]; if(c - pc === dc && r - pr === dr) return true; }   // slutet: ingången
        return false; };
      const rep = (x0, y0, x1, y1) => { if(y0 === y1){ P.rect(x0, y0 - 2, x1 - x0 + 1, 1, ROD[1]); P.rect(x0, y0 - 1, x1 - x0 + 1, 1, ROD[2]); P.rect(x0, y0 + 1, x1 - x0 + 1, 1, 0x1e1a14, 0.25); } else { P.rect(x0, y0 - 2, 1, y1 - y0 + 1, ROD[1]); P.rect(x0 + (x0 % KO.r === 1 ? 1 : -1), y0, 1, y1 - y0 + 1, B[3]); } stolpar.add(x0 + ',' + y0); stolpar.add(x1 + ',' + y1); };
      if(!oppen(0, -1)) rep(x, y, x + 11, y); if(!oppen(0, 1)) rep(x, y + 11, x + 11, y + 11); if(!oppen(-1, 0)) rep(x, y, x, y + 11); if(!oppen(1, 0)) rep(x + 11, y, x + 11, y + 11);
    });
    for(const s of stolpar){ const [x, y] = s.split(',').map(Number); P.rect(x, y - 3, 1, 4, F.stal[0]); P.px(x, y - 4, GUL[1]); P.px(x, y, F.stal[3]); P.px(x + 1, y + 1, 0x1e1a14, 0.3); }
  }, false);
}
export const brygga = (len) => bild('brygga' + len, 12, len + 2, (P) => {
  const S = F.stal; P.rect(1, 1, 10, len, S[1]); P.rect(1, 1, 2, len, S[0]); P.rect(9, 1, 2, len, S[2]); for(let y = 5; y < len; y += 5){ P.rect(1, y, 10, 1, S[2]); P.rect(3, y + 1, 6, 1, S[0]); }
  for(let y = 7; y < len - 1; y += 5){ P.rect(4, y, 4, 2, F.glas[2]); P.px(4, y, F.glas[0]); } P.rect(1, 1, 10, 3, F.bla[2]); P.rect(1, 1, 10, 1, F.bla[1]); P.rect(1, 3, 10, 1, F.bla[4]);
});

// =====================================================================================
// menyerna: boardingkort, skyltplattor och HUD-brickor (måtten i bildpunkter)
// =====================================================================================
// boardingkortet: gräddvitt papper med runda hörn, blå rubrikrad med orange rand, perforerad stump med streckkod till höger
export const RUBRIKH = 13;
export const kort = (w, h, rubrik = true) => bild(`kort${w}x${h}${rubrik ? 1 : 0}`, w, h, (P) => {
  const Kr = F.kram, top = rubrik ? RUBRIKH : 1;
  lada(P, 1, 1, w - 2, h - 2, [Kr[0], Kr[0], Kr[2]], 2); P.rect(2, h - 3, w - 5, 1, Kr[1]);
  for(let i = 0; i < w * h / 260; i++) P.px(3 + ((H(i, w, 3) * (w - 8)) | 0), top + 3 + ((H(i, h, 4) * (h - top - 7)) | 0), Kr[1]);            // pappersfibrer
  if(rubrik){ const B = F.bla; for(let y = 1; y < RUBRIKH - 2; y++) P.rect(y === 1 ? 3 : y === 2 ? 2 : 1, y, w - (y === 1 ? 6 : y === 2 ? 4 : 2), 1, y === 1 ? B[1] : y > RUBRIKH - 5 ? A.mix(B[2], B[3], 0.35) : B[2]);
    P.rect(1, RUBRIKH - 2, w - 2, 1, F.orange[1]); P.rect(1, RUBRIKH - 1, w - 2, 1, B[3]); for(let i = 0; i < 5; i++) for(let y = 3; y < RUBRIKH - 4; y++) P.rect(w - 58 + i * 6 - (y >> 1), y, 2, 1, A.mix(B[2], B[1], 0.45)); }
  else P.rect(3, 2, w - 6, 1, VIT[0]);
  for(let y = top + 4; y < h - 5; y += 3) P.rect(w - 14, y, 1, 2, Kr[2]);
  if(h > 90) for(let i = 0, y = h - 34; y < h - 8; i++){ const t = 1 + ((H(i, 5, 9) * 2.2) | 0); if(i & 1) y += t; else { P.rect(w - 10, y, 6, t, Kr[3]); y += t; } }                                     // streckkoden
  for(const y of [top + 1, h - 3]) { P.rect(w - 15, y, 3, 1, Kr[3]); P.px(w - 14, y + (y > 9 && y > h / 2 ? -1 : 1), Kr[2]); }
});
// en rad i en lista: ljust papper med färgflik till vänster
export const lapp = (w, h, markerad) => bild(`lapp${w}x${h}${markerad ? 1 : 0}`, w, h, (P) => {
  const fl = markerad ? F.gron : F.bla.slice(1); lada(P, 1, 1, w - 2, h - 2, markerad ? [0xfffce4, 0xf8f4d0, 0xdcd4a0] : [0xffffff, VIT[0], F.kram[2]], 1);
  P.rect(1, 2, 2, h - 4, fl[1]); P.rect(1, 2, 1, h - 4, fl[0]); P.rect(3, h - 3, w - 5, 1, markerad ? 0xece4b4 : F.kram[1]);
});
// ikonfacket i listraderna: en nedsänkt ruta
export const fack = (n = 20) => bild('fack' + n, n, n, (P) => { lada(P, 0, 0, n, n, [F.kram[2], F.kram[1], F.kram[0]], 1); P.rect(1, 0, n - 2, 1, F.kram[3]); P.rect(0, 1, 1, n - 2, F.kram[2]); }, false);
const PLATTA = { bla: F.bla.slice(1), gul: [GUL[0], GUL[1], GUL[2], GUL[3]], gron: [0xc4e89a, 0x84c464, 0x62a23a, 0x427c30], orange: F.orange, gra: [STEN[0], 0xc4bcac, STEN[1], STEN[2]], natt: [0x7a6a92, 0x4e4264, 0x3a3050, 0x1c1626], rod: [ROD[0], ROD[1], ROD[2], ROD[3]] };
// knapp: en skyltplatta med läpp som försvinner när den trycks
export const platta = (w, h, farg = 'bla', nere = false) => bild(`pl${w}x${h}${farg}${nere ? 1 : 0}`, w, h, (P) => {
  const r = PLATTA[farg] || PLATTA.bla, L = nere ? 0 : 2, t = nere ? 3 : 1, b = h - 2 - L;      // sidan mellan rad t och b
  const inne = (y0, y1) => (x, y) => { const i = Math.min(x - 1, w - 2 - x), j = Math.min(y - y0, y1 - y); return i >= 0 && j >= 0 && i + j >= 2; };
  if(L) form(P, 0, 0, w, h, inne(t + L, b + L), [r[3], r[3], r[3]]);
  form(P, 0, 0, w, h, inne(t, b), [r[0], r[1], r[2]]);
  P.rect(3, t + 1, w - 6, 1, A.mix(r[1], r[0], 0.45)); P.rect(3, b - 1, w - 6, 1, A.mix(r[1], r[2], 0.5)); P.px(3, t + 2, r[0]);
});
// HUD-bricka: en avgångsskylt med guldhörn
export const bricka = (w, h) => bild(`br${w}x${h}`, w, h, (P) => {
  const n = F.nattR; lada(P, 1, 1, w - 2, h - 2, [n[0], 0x3a3050, n[3]], 2); P.rect(3, 3, w - 6, h - 6, n[2]); P.rect(3, 3, w - 6, 1, n[3]); P.rect(3, h - 4, w - 6, 1, 0x352b46);
  for(const [x, y] of [[3, 1], [w - 4, 1], [1, 3], [w - 2, 3]]) P.px(x, y, GUL[2]); P.px(2, 2, GUL[1]); P.px(w - 3, 2, GUL[1]); P.px(2, h - 3, GUL[2]); P.px(w - 3, h - 3, GUL[2]);
});
// panelen under kartan: mörk skylt med taxibanans gula kant
export const panel = (w, h) => bild(`panel${w}x${h}`, w, h, (P) => {
  P.rect(0, 0, w, h, F.natt); P.rect(0, 0, w, 1, 0x1c1626); for(let x = 0; x < w; x++){ const r = ((x + 400) >> 2) & 1; P.px(x, 1, r ? GUL[1] : 0x3a3050); P.px(x, 2, r ? GUL[2] : 0x3a3050); } P.rect(0, 3, w, 1, 0x1c1626); P.rect(0, 4, w, 1, 0x4a3e5e);
  for(let y = 10; y < h; y += 8) for(let x = (y >> 3) & 1 ? 4 : 10; x < w; x += 12) P.px(x, y, 0x352b46);
}, false);
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = { gron: F.gron, gul: [GUL[0], GUL[1], GUL[2]], bla: F.bla.slice(1), orange: F.orange }[farg] || F.gron;
  x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2;
  g.fillStyle = C(F.natt); g.fillRect(x + 2, y, w * 2 - 4, h * 2); g.fillRect(x, y + 2, w * 2, h * 2 - 4);
  g.fillStyle = '#5a4c70'; g.fillRect(x + 2, y + 2, (w - 2) * 2, (h - 2) * 2);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if(f > 0){ g.fillStyle = C(r[1]); g.fillRect(x + 2, y + 2, f * 2, (h - 2) * 2); g.fillStyle = C(r[0]); g.fillRect(x + 2, y + 2, f * 2, 2); if(h > 4){ g.fillStyle = C(r[2]); g.fillRect(x + 2, y + (h - 2) * 2, f * 2, 2); } }
}
// himmel med en strimma bana: bakgrunden bakom planet i gatens ruta och i erbjudandet
export const himmel = (w, h) => bild(`himmel${w}x${h}`, w, h, (P) => {
  const S = [0x94caec, 0xb4dcf4, 0xd2ecfa]; for(let y = 0; y < h; y++) P.rect(0, y, w, 1, S[Math.min(2, (y * 3 / (h - 8)) | 0)]);
  for(const [mx, my] of [[24, 11], [w - 34, 8]]) for(const [dx, r] of [[-8, 3], [-3, 5], [4, 6], [11, 4]]) for(let y = -r; y <= 0; y++) for(let x = -r; x <= r; x++) if(x * x + y * y < r * r - 1) P.px(mx + dx + x, my + y, y > -2 ? 0xe4eef6 : 0xffffff);
  for(let x = -2; x < w + 4; x += 5) lov(P, [[x, h - 9 - ((x * 7) % 3), 3.6]], [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], x);
  P.rect(0, h - 8, w, 8, F.asf[2]); P.rect(0, h - 8, w, 1, F.asf[0]); for(let x = 3; x < w; x += 12) P.rect(x, h - 3, 7, 1, VIT[0]); P.ram(0, 0, w, h, F.bla[3]);
}, false);
// resväskans skal i röntgenbilden: genomskinlig ram med dragkedja och handtag
export const resvaska = (w, h) => bild(`resv${w}x${h}`, w, h, (P) => {
  lada(P, (w >> 1) - 14, 0, 28, 7, [0x4a86b0, 0x35688e, 0x24486a], 2); P.rect((w >> 1) - 10, 3, 20, 4, 0x10243a); lada(P, 0, 5, w, h - 5, [0x4a86b0, 0x35688e, 0x24486a], 4); lada(P, 3, 8, w - 6, h - 11, [0x24486a, 0x16304c, 0x1c3a58], 3);
  for(let x = 8; x < w - 8; x += 4) P.rect(x, 6, 2, 1, 0x7cc0e4); for(const x of [12, w - 15]) P.rect(x, 9, 3, h - 14, 0x1c3a58);
}, false);
export const prick = () => bild('prick', 10, 10, (P) => { rund(P, 4.5, 4.5, 3.7, [ROD[0], ROD[1], ROD[2]]); P.rect(4, 2, 2, 3, VIT[0]); P.rect(4, 6, 2, 1, VIT[0]); });
export const konfetti = (i) => bild('konf' + (i % 12), 4, 4, (P) => { const c = [ROD, GUL, F.bla.slice(1), F.gron, LILA, F.orange][i % 6]; if(i % 12 < 6){ P.rect(0, 0, 4, 2, c[1]); P.rect(0, 0, 4, 1, c[0]); } else { P.rect(1, 0, 2, 4, c[1]); P.rect(1, 0, 1, 4, c[0]); } }, false);
export const moln = (i) => bild('moln' + i, 44, 20, (P) => { const kl = i ? [[10, 12, 6], [19, 8, 7], [29, 11, 6.4], [36, 14, 4]] : [[8, 13, 5], [16, 10, 7], [27, 8, 7.6], [36, 13, 5]];
  const inne = (x, y) => y <= 16 && kl.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r);
  for(let y = 0; y < 18; y++) for(let x = 0; x < 44; x++) if(inne(x, y)){ let b = -9; for(const [a, d, r] of kl) if((x - a) ** 2 + (y - d) ** 2 <= r * r) b = Math.max(b, -((x - a) * 0.5 + (y - d)) / r); P.px(x, y, b > 0.05 ? 0xffffff : b > -0.5 ? VIT[0] : 0xdfe4ea); } }, false);
export const molnskugga = (i) => bild('molns' + i, 44, 20, (P) => { const c = moln(i), d = c.getContext('2d').getImageData(0, 0, 44, 20).data; for(let n = 0; n < 880; n++) if(d[n * 4 + 3] > 0) P.px(n % 44, (n / 44) | 0, 0x1e1a14, 0.14); }, false);

// =====================================================================================
// världskartan: hav med djup, skumkanter och en egen ö per resmål med sitt landmärke
// =====================================================================================
// [x %, y %, radie, slag] – samma procent som HEM och RUTTER i data.js
const OAR = [[46, 56, 13, 'gras', 'torn'], [62, 44, 8, 'gras', 'sol'], [40, 22, 9, 'gran', 'fyr'], [24, 48, 9, 'gras', 'kvarn'], [70, 70, 8, 'lov', 'lov'], [84, 54, 8, 'palm', 'palm'], [18, 18, 11, 'berg', 'berg'], [58, 10, 8, 'is', 'is'], [88, 84, 7, 'palm', 'korall'], [12, 80, 12, 'oken', 'pyramid'], [90, 16, 9, 'gran', 'stad']];
const LAND = { gras: PAL.gras, lov: [0xd8dc6c, 0xb4b84a, 0x8c9a3a, 0x687a2e], gran: [0x9cc87a, 0x74a85c, 0x558a48, 0x3c6c38], palm: [0xb4e070, 0x8ccc52, 0x68b448, 0x469038], berg: [0xb4c088, 0x94a470, 0x748658, 0x566a44], is: [0xffffff, 0xeaf1f8, 0xcddbe8, 0xa8bccf], oken: [0xf8e8b4, 0xecd08e, 0xdcb872, 0xbc9450] };
const MARKE = {
  torn(P, x, y){ lada(P, x - 9, y - 7, 3, 7, F.vagg); lada(P, x - 11, y - 10, 7, 4, [F.glas[0], F.glas[1], F.glas[2]]); P.rect(x - 11, y - 11, 7, 1, ROD[1]); },
  sol(P, x, y){ for(const [d, c] of [[5, ROD], [9, F.bla.slice(1)]]){ poly(P, [[x + d - 3, y - 4], [x + d, y - 7], [x + d + 3, y - 4]], c); P.rect(x + d, y - 4, 1, 4, TRA[2]); } },
  fyr(P, x, y){ lada(P, x + 6, y - 9, 4, 9, VIT); P.rect(x + 6, y - 6, 4, 2, ROD[1]); P.rect(x + 6, y - 11, 4, 2, GUL[1]); P.rect(x + 6, y - 12, 4, 1, ROD[2]); },
  kvarn(P, x, y){ lada(P, x + 5, y - 7, 5, 7, F.vagg); P.linje(x + 4, y - 11, x + 11, y - 4, TRA[2]); P.linje(x + 11, y - 11, x + 4, y - 4, TRA[2]); },
  lov(P, x, y){ lov(P, [[x + 7, y - 6, 3.4], [x + 10, y - 4, 2.4]], [0xf8c060, 0xf08a3c, 0xc8642a, 0x8e4220]); P.rect(x + 7, y - 2, 1, 3, TRA[3]); },
  palm(P, x, y){ P.linje(x - 7, y, x - 6, y - 7, TRA[2]); for(const [a, b] of [[-4, 1], [-3, -2], [3, -2], [4, 1]]){ P.linje(x - 6, y - 7, x - 6 + a, y - 7 + b, GRAS[2]); P.px(x - 6 + a, y - 7 + b + 1, GRAS[3]); } P.px(x - 6, y - 8, GRAS[0]); },
  berg(P, x, y){ for(const [d, h, b] of [[9, 12, 7], [15, 8, 5], [3, 7, 5]]){ poly(P, [[x + d - b, y + 1], [x + d, y + 1 - h], [x + d + b, y + 1]], STEN); poly(P, [[x + d - b * 0.38, y + 1 - h * 0.6], [x + d, y + 1 - h], [x + d + b * 0.38, y + 1 - h * 0.6]], [0xffffff, 0xf4f8fc, 0xd4e0ec]); } },
  is(P, x, y){ poly(P, [[x + 5, y], [x + 8, y - 9], [x + 11, y - 5], [x + 13, y]], [0xffffff, F.glas[0], F.glas[1]]); },
  korall(P, x, y){ MARKE.palm(P, x - 1, y); P.px(x + 6, y, ROD[0]); P.px(x + 7, y - 1, ROD[1]); P.px(x + 6, y - 2, ROD[0]); },
  pyramid(P, x, y){ poly(P, [[x + 4, y + 1], [x + 11, y - 9], [x + 18, y + 1]], [0xf8e0a0, 0xdcb060, 0xb08840]); for(let i = 0; i < 9; i++) P.rect(x + 11, y - 8 + i, 1 + Math.round(i * 0.6), 1, 0xb88c44); },
  stad(P, x, y){ for(const [d, h, c] of [[5, 7, F.bla.slice(1)], [9, 11, F.vagg], [13, 6, F.tegel]]){ lada(P, x - d - 3, y - h + 1, 4, h, c); for(let j = y - h + 3; j < y; j += 2) P.px(x - d - 2, j, GUL[0]); } },
};
export const varldskarta = (w, h) => bild(`varld${w}x${h}`, w, h, (P) => {
  const V = PAL.vatten, oar = OAR.map(([a, b, r, t, m]) => [a / 100 * w, b / 100 * h, r * w / 170, t, m]);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    let b = 9, t = 'gras'; for(const [ox, oy, r, ty] of oar){ const a = Math.atan2(y - oy, x - ox), v = r * (1 + 0.22 * Math.sin(a * 3 + ox) + 0.12 * Math.sin(a * 5 + oy)), d = Math.hypot(x - ox, (y - oy) * 1.25) / v; if(d < b){ b = d; t = ty; } }
    const L = LAND[t], n = brus(x, y, 6, 9);
    if(b < 0.8) P.px(x, y, n > 0.62 ? L[2] : n < 0.32 ? L[0] : L[1]); else if(b < 0.86) P.px(x, y, L[2]);
    else if(b < 1) P.px(x, y, t === 'is' ? 0xcddbe8 : b < 0.94 ? PAL.sand[0] : PAL.sand[1]);
    else if(b < 1.08) P.px(x, y, VIT[0]); else if(b < 1.35) P.px(x, y, V[0]); else P.px(x, y, b < 1.75 || n > 0.64 ? V[1] : n < 0.3 ? A.mix(V[1], V[2], 0.75) : A.mix(V[1], V[2], 0.35));
  }
  for(let i = 0; i < w * h / 150; i++){ const x = (H(i, 1, 9) * w) | 0, y = (H(i, 2, 9) * h) | 0, c = P.get(x, y); if((c & 255) > 0xc0 && ((c >> 16) & 255) < 0x90){ P.rect(x, y, 3, 1, V[0]); P.px(x + 1, y - 1, V[0]); } }      // vågor
  for(const [ox, oy, r, , m] of oar) MARKE[m](P, Math.round(ox), Math.round(oy));
  // två segelbåtar och kompassrosen
  for(const [a, b] of [[0.3, 0.7], [0.74, 0.27]]){ const x = Math.round(a * w), y = Math.round(b * h); P.rect(x - 2, y, 6, 1, TRA[2]); P.rect(x - 1, y + 1, 4, 1, TRA[3]); poly(P, [[x, y - 6], [x + 4, y], [x, y]], VIT); P.rect(x - 3, y + 2, 8, 1, V[0]); }
  const cx = Math.round(w * 0.5), cy = h - 13; for(let i = 0; i < 8; i++){ const q = i < 4 ? 8 : 4, a = i < 4 ? i * Math.PI / 2 : i * Math.PI / 2 + Math.PI / 4; P.linje(cx, cy, Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), i < 4 ? VIT[0] : V[0]); } rund(P, cx, cy, 2.4, [GUL[0], GUL[1], GUL[2]]); P.rect(cx, cy - 8, 1, 4, ROD[1]);
  P.ram(0, 0, w, h, TRA[3]); P.ram(1, 1, w - 2, h - 2, TRA[1]); P.ram(2, 2, w - 4, h - 4, TRA[2]); for(const [x, y] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]]){ P.rect(x, y, 4, 4, GUL[2]); P.rect(x, y, 3, 3, GUL[1]); P.px(x, y, GUL[0]); }
}, false);
export const stadPrick = (oppen, nasta) => bild('stad' + (oppen ? 1 : 0) + (nasta ? 1 : 0), 10, 12, (P) => {      // en kartnål med spetsen i (5, 10)
  const r = oppen ? ROD : nasta ? GUL : STEN.slice(1); poly(P, [[2, 6], [8, 6], [5, 11.5]], [r[1], r[1], r[2]]); rund(P, 4.5, 4, 3.4, [r[0], r[1], r[2]]); P.rect(4, 3, 2, 2, VIT[0]);
});
// 10×10-ikonerna läses från ikoner.js (mini)

// =====================================================================================
// appikonen: 64×64 bildpunkter, förstoras ×16 till 1024×1024 (tools/ikon.cjs)
// =====================================================================================
export function appikon(){
  const B = A.Pix(64, 64), P = A.Pix(64, 64), o = F.orange, S = [0xd2ecfa, 0xb4dcf4, 0x94caec, 0x78b6e2];
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++) B.px(x, y, y < 12 ? S[3] : y < 24 ? S[2] : y < 34 ? S[1] : S[0]);
  // solen, molnen och skogen vid horisonten
  skiva(B, 11, 11, 7, 0xffe890); skiva(B, 11, 11, 5.2, GUL[0]);
  for(const [x, y, r] of [[38, 9, 4], [44, 7, 5], [51, 10, 4], [3, 31, 4], [9, 32, 3]]) skiva(B, x, y, r, 0xffffff); B.rect(33, 11, 23, 3, 0xffffff); B.rect(34, 13, 21, 1, S[0]); B.rect(0, 33, 13, 2, 0xffffff);
  for(let x = -2; x < 66; x += 5) lov(B, [[x, 42 - ((x * 7) % 4), 4.4]], [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], x);
  gras(B, 0, 43, 64, 21, 1, 'gras'); B.rect(0, 47, 64, 14, F.asf[2]); B.rect(0, 47, 64, 1, F.asf[0]); B.rect(0, 60, 64, 1, F.asf[4]); B.rect(0, 49, 64, 1, VIT[1]); for(let x = 2; x < 64; x += 12){ B.rect(x, 54, 7, 2, VIT[0]); B.rect(x, 56, 7, 1, F.asf[3]); }
  // tornet
  const V = F.vagg; lada(P, 50, 26, 7, 21, [V[0], V[1], V[3]]); P.rect(54, 27, 2, 19, V[2]); for(const y of [31, 38]){ P.rect(52, y, 2, 3, F.glas[3]); } lada(P, 46, 17, 15, 9, [F.bla[2], F.bla[3], F.bla[4]], 1); P.rect(47, 18, 13, 6, F.glas[2]); P.rect(47, 18, 13, 1, F.glas[0]); P.rect(51, 18, 1, 6, F.bla[3]); P.rect(56, 18, 1, 6, F.bla[3]); P.px(49, 20, F.glas[0]); P.px(48, 21, F.glas[0]); lada(P, 45, 14, 17, 3, [ROD[0], ROD[1], ROD[2]], 1); P.rect(53, 10, 1, 4, STEN[3]); P.px(53, 10, ROD[1]);
  P.kontur(0, 0, 64, 64);
  // planet: spelets jetplan i orange, lyfter över banan
  const Q = A.Pix(64, 64), OR = [o[0], o[1], o[2]]; const x0 = 3, x1 = 47, T = 25, U = 37, cy = (T + U) / 2;
  const kropp = (x, y) => { if(x < x0 || x > x1) return false; const f = x1 - x, b = x - x0, t = f < 10 ? T + Math.round((1 - f / 10) ** 2 * 7) : T, u = b < 16 ? U - Math.round((1 - b / 16) ** 1.3 * 7) : f < 6 ? U - Math.round((1 - f / 6) * 3) : U; return y >= t && y <= u; };
  poly(Q, [[25, 27], [15, 17], [20, 17], [35, 27]], [F.plat[2], F.plat[2], F.plat[3]]);
  poly(Q, [[2, 11], [10, 11], [21, 27], [6, 27]], OR); Q.rect(6, 15, 7, 2, F.plat[0]); Q.rect(8, 19, 7, 1, F.plat[1]);
  form(Q, x0, T - 1, 46, 16, kropp, F.plat); for(let x = x0; x <= x1; x++) for(let y = 33; y <= U; y++) if(kropp(x, y)) Q.px(x, y, kropp(x, y + 1) ? F.plat[2] : F.plat[3]);
  for(let x = x0; x < x1 - 1; x++) for(let y = 31; y < 33; y++) if(kropp(x, y)) Q.px(x, y, y === 31 ? o[1] : o[2]); for(let x = x0; x < 11; x++) for(let y = T; y < 31; y++) if(kropp(x, y)) Q.px(x, y, kropp(x, y - 1) ? o[1] : o[0]);
  for(let x = 14; x < 36; x += 4){ Q.rect(x, 28, 2, 2, F.glas[3]); Q.px(x, 28, F.glas[1]); } Q.rect(39, 27, 5, 3, F.glas[2]); Q.rect(39, 27, 4, 1, F.glas[0]); Q.rect(43, 29, 2, 1, F.glas[4]);
  poly(Q, [[0, 27], [8, 27], [11, 30], [3, 30]], F.plat); poly(Q, [[32, 34], [18, 34], [7, 45], [13, 45]], F.plat); Q.rect(8, 43, 5, 2, o[1]); lada(Q, 23, 38, 11, 6, [o[0], F.stal[1], F.stal[3]], 1); Q.rect(33, 39, 1, 4, F.natt); Q.rect(23, 39, 3, 4, F.stal[2]);
  Q.kontur(0, 0, 64, 64);
  const ut = document.createElement('canvas'); ut.width = ut.height = 1024; const g = ut.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = C(S[2]); g.fillRect(0, 0, 1024, 1024);
  for(const p of [B, P, Q]) g.drawImage(p.canvas(), p === P ? -48 : 0, 0, 1024, 1024); return ut;
}
