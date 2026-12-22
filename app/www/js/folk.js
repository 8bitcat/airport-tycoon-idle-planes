// De små resenärerna och personalen på flygplatskartan, i samma bildpunkter som kartan (1 bildpunkt = 2×2).
// En figur är 16×21 bildpunkter med fötterna i FOT = [7, 19]. Ljus uppifrån vänster, sel-out-kontur, markskugga.
// rita: liten(look, dir, anim, fi) → canvas. dir 0 ner, 1 upp, 2 vänster, 3 höger. anim 'sta' | 'ga' | 'vinka'.
const A = window.ARK, PAL = A.PAL;
const HUD = PAL.hud;
const HAR = [[0x8a5a34, 0x5e3a20, 0x3a2212], [0xf2c860, 0xc89438, 0x8e6424], [0x46405a, 0x2c2840, 0x18162a], [0xe8822e, 0xb4541e, 0x763018], [0xcfccd4, 0xa09cac, 0x6e6a80], [0xd86894, 0xa8446e, 0x742c4e]];
const KLADER = [[0xec6a58, 0xc0403c, 0x8a2838], [0x78a8ec, 0x4a78c8, 0x2e4e94], [0x62c084, 0x3a9462, 0x246848], [0xf6cc5c, 0xd89e38, 0xa87028], [0xb884d8, 0x8a58b0, 0x5e3a84],
  [0xf6a04a, 0xd07428, 0x9a4e1e], [0xf592b8, 0xd0648e, 0x9a3e66], [0x40c8c0, 0x24948e, 0x16625e], [0xf6eee0, 0xd6cabc, 0xa2929c], [0x8a9ad8, 0x4e5ca8, 0x343e7c]];
const BYXOR = [[0x5a90dc, 0x3d6cb8, 0x284a88], [0x74829c, 0x4e5a74, 0x343c54], [0xb48658, 0x8a603a, 0x5e3e26], [0x4e4252, 0x342a3a, 0x221a26], [0xecd4ac, 0xc8a87c, 0x94785a]];
const VASKOR = [[0xf08a3c, 0xc8642a], [0x4f7fa8, 0x36587c], [0x8cc96b, 0x67a63e], [0xe8584a, 0xb83a38], [0xf6d050, 0xc8962c],
  [0xb884d8, 0x8a58b0], [0x40c8c0, 0x24948e], [0xf592b8, 0xd0648e],
  [0xffe27a, 0xd8a020]];   // 8 = VIP-resenärens guldväska (s5), väljs aldrig slumpvis
export const GULDVASKA = 8;
const SKO = 0x443e3c, OGA = 0x2b2238;

// uniformer: [klader, byxor, hatt (0 ingen, 1 keps, 2 pilotmössa), hattfärg]
export const UNIFORM = {
  incheck: { k: [0x78a8ec, 0x4f7fa8, 0x36587c], b: [0x4e5ca8, 0x343e7c, 0x222858], hatt: 0, slips: 0xf08a3c },
  vakt: { k: [0x5a546c, 0x3a3650, 0x22203a], b: [0x4e4252, 0x342a3a, 0x221a26], hatt: 1, hc: [0x3a3650, 0x22203a], slips: 0xf6d050 },
  mark: { k: [0xffc08a, 0xf08a3c, 0xc8642a], b: [0x4e5a74, 0x343c54, 0x242838], hatt: 1, hc: [0xf08a3c, 0xc8642a], vast: 1 },
  vard: { k: [0x4f7fa8, 0x36587c, 0x24384f], b: [0x4f7fa8, 0x36587c, 0x24384f], hatt: 2, hc: [0x4f7fa8, 0x24384f], slips: 0xe8584a, kjol: 1 },
  pilot: { k: [0xfff8ec, 0xf0e4cc, 0xd8c8ac], b: [0x343e7c, 0x222858, 0x161a3a], hatt: 2, hc: [0x343e7c, 0x161a3a], slips: 0xf6d050 },
  cafe: { k: [0xfff8ec, 0xf0e4cc, 0xd8c8ac], b: [0x8a603a, 0x5e3e26, 0x3e2818], hatt: 0, slips: 0x8a603a },
};
const R = Math.random, v = (a) => (R() * a.length) | 0;
export function nyResenar(charter = false){
  const l = { hud: v(HUD), har: v(HAR), frisyr: v([0, 1, 2, 3]), k: v(KLADER), b: v(BYXOR), vaska: v(VASKOR.slice(0, 8)), hatt: R() < 0.18 ? 1 : 0, hc: v(KLADER) };
  if(charter){ l.hatt = 3; l.k = [3, 6, 7][v([0, 1, 2])]; l.vaska = 0; }
  return l;
}
// en resenärs väska sedd snett uppifrån (på bandet, vagnen och i luften), 9×8 bildpunkter med mitten i (4, 4)
const VCACHE = new Map();
export function vaska(i){
  let c = VCACHE.get(i); if(c) return c;
  const vc = VASKOR[i] || VASKOR[0], ljus = A.mix(vc[0], 0xfff8ec, 0.4), P = A.Pix(9, 8);
  P.rect(1, 3, 7, 4, vc[0]); P.rect(1, 3, 7, 1, ljus); P.rect(1, 6, 7, 1, vc[1]); P.rect(7, 4, 1, 3, vc[1]);
  P.rect(3, 1, 3, 1, 0x645e58); P.px(3, 2, 0x645e58); P.px(5, 2, 0x645e58);
  if(i % 3 === 0) P.rect(4, 3, 1, 4, vc[1]); else if(i % 3 === 1){ P.px(2, 5, 0xfff8ec); P.px(5, 4, 0xf6d050); } else P.rect(2, 5, 4, 1, ljus);   // rem, klistermärken eller rand
  if(i === 8){ P.px(2, 4, 0xfff8ec); P.px(6, 5, 0xfff8ec); P.px(4, 4, 0xfff8ec); }   // guldglans
  P.kontur(); c = P.canvas(); VCACHE.set(i, c); return c;
}
export const personal = (typ, hud = 1, har = 0) => ({ typ, hud, har, frisyr: typ === 'vard' ? 2 : 0 });

export const FOT = [7, 19];
const CACHE = new Map();
export function liten(look, dir = 0, anim = 'sta', fi = 0){
  const steg = anim === 'ga' ? fi & 3 : anim === 'vinka' ? 4 + (fi & 1) : 0;
  const nyckel = JSON.stringify(look) + dir + steg;
  let c = CACHE.get(nyckel); if(c) return c;
  if(CACHE.size > 600) CACHE.clear();
  const P = A.Pix(16, 21);
  rita(P, look, dir & 3, steg);
  P.kontur(); c = P.canvas(); CACHE.set(nyckel, c); return c;
}

function rita(P, L, dir, steg){
  const u = L.typ ? UNIFORM[L.typ] : null;
  const hud = HUD[L.hud | 0] || HUD[1], har = HAR[L.har | 0] || HAR[0];
  const k = u ? u.k : KLADER[L.k | 0], b = u ? u.b : BYXOR[L.b | 0], kjol = u?.kjol;
  const sida = dir >= 2, spegel = dir === 2, fr = L.frisyr | 0, ROSA = A.mix(hud[1], 0xe8604c, 0.35);
  const X = (x) => spegel ? 14 - x : x;                 // ritas åt höger, speglas för vänster
  const gupp = steg === 1 || steg === 3 ? 1 : 0;        // kroppen guppar 1 punkt i gången
  const px = (x, y, c) => P.px(X(x), y, c), rect = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) px(x + i, y + j, c); };
  const kp = (x, y, c) => px(x, y + gupp, c), kr = (x, y, w, h, c) => rect(x, y + gupp, w, h, c);
  P.skugga(7, 19, 5, 1, 0.3);
  // benen
  const B0 = kjol ? hud[1] : b[1], B1 = kjol ? hud[2] : b[2];
  if(!sida){
    const v = steg === 1 ? 1 : 0, h = steg === 3 ? 1 : 0;
    rect(4, 15, 3, 3 - v, B0); if(!kjol) rect(4, 15, 1, 3 - v, b[0]); rect(8, 15, 3, 3 - h, B1);
    rect(4, 18 - v, 3, 1, SKO); rect(8, 18 - h, 3, 1, SKO); px(7, 15, B1);
  } else {
    const f = steg === 1 ? 2 : steg === 3 ? -2 : 0;
    rect(6 - (f >> 1), 15, 3, 2, B1); rect(6 - f, 17, 3, 1, B1); rect(6 - f, 18, 4, 1, SKO);
    rect(6 + (f >> 1), 15, 3, 2, B0); rect(6 + f, 17, 3, 1, B0); rect(6 + f, 18, 4, 1, SKO);
  }
  // överkroppen
  const sving = steg === 1 ? 1 : steg === 3 ? -1 : 0;
  if(!sida){
    kr(3, 10, 9, 5, k[1]); kr(4, 9, 7, 1, k[1]); kr(3, 10, 1, 4, k[0]); kr(4, 9, 4, 1, k[0]); kr(11, 10, 1, 5, k[2]); kr(4, 14, 7, 1, k[2]);
    if(kjol) kr(3, 14, 9, 2, k[2]);
    if(u?.vast){ kr(4, 11, 7, 1, 0xf6d050); kr(5, 9, 1, 5, 0xf6d050); kr(9, 9, 1, 5, 0xd8a030); }
    if(dir === 0){
      if(u?.slips){ kp(6, 9, 0xfff8ec); kp(8, 9, 0xfff8ec); kr(7, 9, 1, 4, u.slips); kp(5, 11, 0xf6d050); }
      else if((L.k | 0) % 3 === 0) kr(4, 12, 7, 1, A.mix(k[1], 0xfff8ec, 0.55));      // randig tröja
      else if((L.k | 0) % 3 === 1){ kr(7, 9, 1, 5, k[2]); kp(6, 9, 0xfff8ec); kp(8, 9, 0xfff8ec); }   // jacka med krage
    } else if(!u && (L.k | 0) % 4 === 1){ kr(5, 10, 5, 4, b[1]); kr(5, 10, 5, 1, b[0]); kr(6, 12, 3, 1, b[2]); }        // ryggsäck
    // armarna
    if(steg >= 4){ rect(2, 10, 1, 3, k[1]); px(2, 13, hud[1]); const y = 6 + (steg & 1); rect(12, y + 1, 1, 4, k[1]); rect(12 + (steg & 1), y - 1, 1, 2, hud[0]); }
    else { kr(2, 10 + Math.max(0, sving), 1, 3, k[0]); kp(2, 13 + Math.max(0, sving), hud[1]); kr(12, 10 + Math.max(0, -sving), 1, 3, k[2]); kp(12, 13 + Math.max(0, -sving), hud[2]); }
  } else {
    kr(5, 9, 5, 6, k[1]); kr(5, 9, 4, 1, k[0]); kr(4, 10, 1, 4, k[0]); kr(10, 10, 1, 5, k[2]); kr(5, 14, 5, 1, k[2]);
    if(kjol) kr(4, 14, 7, 2, k[2]);
    if(u?.vast) kr(4, 11, 7, 1, 0xf6d050);
    if(u?.slips) kr(10, 9, 1, 3, u.slips);
    if(steg >= 4){ rect(9, 10, 3, 1, k[2]); rect(12, 8 + (steg & 1), 1, 2, hud[0]); } else { kr(7 + sving, 10, 2, 3, k[2]); kr(7 + sving * 2, 13, 2, 1, hud[1]); }
  }
  // huvudet: 9 brett, runda hörn
  kr(4, 1, 7, 8, hud[1]); kr(3, 2, 9, 6, hud[1]); kr(3, 3, 1, 4, hud[0]); kr(11, 3, 1, 5, hud[2]); kr(4, 8, 7, 1, hud[2]);
  if(dir === 0){ for(const x of [5, 9]){ kr(x, 5, 1, 2, OGA); } kp(4, 7, ROSA); kp(10, 7, ROSA); kp(7, 7, hud[2]); }
  if(sida){ kr(10, 5, 1, 2, OGA); kp(12, 6, hud[1]); kp(9, 7, ROSA); kp(5, 6, hud[2]); }
  // håret
  if(dir === 1){ kr(3, 1, 9, 6, har[1]); kr(4, 0, 7, 1, har[1]); kr(4, 1, 5, 1, har[0]); kr(3, 2, 1, 4, har[0]); kr(11, 2, 1, 5, har[2]); kr(4, 7, 7, 1, har[2]);
    if(fr === 2){ kr(3, 7, 9, 3, har[1]); kr(11, 7, 1, 3, har[2]); } if(fr === 3){ kr(6, 6, 3, 4, har[1]); kr(6, 7, 3, 1, 0xe8604c); } }
  else if(sida){ kr(4, 0, 7, 1, har[1]); kr(3, 1, 9, 2, har[1]); kr(4, 1, 6, 1, har[0]); kr(3, 3, 3, 3, har[1]); kr(3, 3, 1, 3, har[0]); kp(11, 3, har[2]);
    if(fr === 2){ kr(2, 3, 3, 7, har[1]); kr(4, 6, 1, 3, har[2]); } if(fr === 3){ kr(1, 3, 2, 5, har[1]); kp(2, 3, 0xe8604c); } if(fr === 1){ kr(3, 6, 2, 1, har[1]); kr(9, 3, 3, 1, har[1]); } }
  else { kr(4, 0, 7, 1, har[1]); kr(3, 1, 9, 2, har[1]); kr(4, 1, 5, 1, har[0]); kr(3, 3, 1, 2, har[1]); kr(11, 3, 1, 2, har[2]);
    if(fr === 0){ kr(4, 3, 3, 1, har[1]); } if(fr === 1){ kr(4, 3, 7, 1, har[1]); kp(6, 3, har[0]); } if(fr === 2){ kr(2, 2, 2, 8, har[1]); kr(11, 2, 2, 8, har[2]); kr(4, 3, 2, 1, har[1]); } if(fr === 3){ kr(1, 2, 2, 4, har[1]); kr(12, 2, 2, 4, har[2]); kr(8, 3, 3, 1, har[1]); } }
  // hatten
  const hatt = u ? u.hatt : L.hatt | 0;
  if(hatt){
    const hc = u ? u.hc : hatt === 3 ? [0xfff0a0, 0xd8a030] : KLADER[L.hc | 0], hl = A.mix(hc[0], 0xfff8ec, 0.3);
    if(hatt === 3){ kr(4, 0, 7, 2, hc[0]); kr(1, 2, 13, 1, hc[0]); kr(4, 0, 4, 1, 0xfff8ec); kr(4, 1, 7, 1, 0xe8604c); kr(3, 3, 9, 1, hc[1]); }        // solhatt
    else { kr(3, 1, 9, 2, hc[0]); kr(4, 0, 7, 1, hc[0]); kr(4, 0, 4, 1, hl); kr(11, 1, 1, 2, hc[1]);
      if(dir === 0) kr(3, 3, 9, 1, hc[1]); if(sida){ kr(3, 3, 8, 1, hc[1]); kr(11, 3, 3, 1, hc[1]); }
      if(hatt === 2){ kr(3, 2, 9, 1, 0xf6d050); if(dir === 0) kr(7, 0, 1, 2, 0xfff0a0); } }
  }
  // rullväskan bredvid
  if(!u && L.vaska >= 0){
    const vc = VASKOR[L.vaska], ljus = A.mix(vc[0], 0xfff8ec, 0.4);
    const vx = sida ? 0 : 12, w = 3; rect(vx, 13, w, 5, vc[0]); rect(vx, 13, w, 1, ljus); rect(vx + (spegel ? 0 : w - 1), 14, 1, 4, vc[1]); rect(vx, 15, w, 1, vc[1]);
    px(vx, 18, SKO); px(vx + w - 1, 18, SKO); if(sida){ px(3, 12, SKO); px(4, 12, SKO); } else px(13, 12, SKO);
  }
}

// Flygledaren Siv i guiden och menyerna: en större figur, 30×38 bildpunkter med fötterna i SIVFOT.
// anim 'idle' | 'wave' | 'jubel'. Grå page, headset, marinblå uniform med guldknappar och orange slips.
export const SIVFOT = [14, 36];
const SIVC = new Map();
export function siv(anim = 'idle', fi = 0){
  const f = anim === 'idle' ? (fi % 24 === 0 ? 1 : 0) : fi & 1;
  const nyckel = anim + f; let c = SIVC.get(nyckel); if(c) return c;
  const P = A.Pix(30, 38), hud = HUD[1], H = HAR[4], J = [0x6f9cc8, 0x3f6690, 0x2a4666], O = [0xffc08a, 0xf08a3c, 0xc8642a];
  const BAND = 0x2b2238, VIT = PAL.vitt, GULD = 0xf6d050, ROSA = 0xf2a08c;
  P.skugga(14, 36, 9, 1, 0.3);
  const d = anim === 'jubel' && f ? -1 : 0, rect = (x, y, w, h, col) => P.rect(x, y + d, w, h, col), px = (x, y, col) => P.px(x, y + d, col);
  // kjolen, benen och skorna
  rect(10, 31, 3, 4, hud[1]); rect(16, 31, 3, 4, hud[2]); rect(9, 35, 5, 1, BAND); rect(16, 35, 5, 1, BAND); rect(9, 34, 2, 1, 0x4e4a66);
  rect(8, 26, 13, 5, J[2]); rect(8, 26, 1, 5, J[1]); rect(9, 26, 4, 5, J[1]); rect(14, 28, 1, 3, 0x1c3048);
  // kavajen med skjorta, slips, slag, knappar och vingmärke
  rect(8, 17, 13, 9, J[1]); rect(9, 16, 11, 1, J[1]); rect(8, 17, 2, 9, J[0]); rect(9, 16, 4, 1, J[0]); rect(19, 17, 2, 10, J[2]); rect(8, 26, 13, 1, J[2]);
  rect(12, 16, 5, 3, VIT[0]); px(13, 19, VIT[1]); px(15, 19, VIT[1]); px(11, 16, J[2]); px(11, 17, J[2]); px(12, 18, J[2]); px(12, 19, J[2]); px(17, 16, J[2]); px(17, 17, J[2]); px(16, 18, J[2]); px(16, 19, J[2]);
  rect(13, 16, 3, 1, O[0]); rect(14, 17, 1, 1, O[1]); rect(13, 18, 3, 4, O[1]); px(15, 20, O[2]); px(14, 22, O[2]); px(13, 18, O[0]);
  for(const y of [22, 24]){ px(12, y + 1, GULD); px(17, y + 1, GULD); } rect(17, 20, 3, 1, GULD); px(18, 21, 0xd8a030);
  // armarna med guldränder på ärmen
  const upp = (x, v) => { rect(x, 9, 3, 9, J[v ? 1 : 1]); rect(x, 9, 1, 9, J[0]); rect(x, 10, 3, 1, GULD); rect(x, 6, 3, 3, hud[0]); px(x + 2, 8, hud[1]); };
  const ner = (x, s) => { rect(x, 17, 3, 9, s ? J[2] : J[1]); if(!s) rect(x, 17, 1, 9, J[0]); rect(x, 24, 3, 1, GULD); rect(x, 26, 3, 2, hud[s ? 1 : 0]); px(x + 2, 27, hud[2]); };
  if(anim === 'jubel'){ upp(5, 0); upp(21, 1); }
  else if(anim === 'wave'){ ner(5, 0); if(f){ rect(21, 11, 3, 7, J[1]); rect(22, 10, 3, 2, J[1]); rect(22, 10, 3, 1, GULD); rect(23, 7, 3, 3, hud[0]); } else upp(21, 1); }
  else { ner(5, 0); ner(21, 1); }
  // huvudet
  rect(9, 4, 11, 11, hud[1]); rect(10, 3, 9, 13, hud[1]); rect(8, 6, 13, 7, hud[1]); rect(9, 6, 1, 7, hud[0]); rect(10, 14, 8, 1, hud[1]); rect(11, 15, 7, 1, hud[2]); rect(19, 8, 1, 6, hud[2]);
  // håret: en grå page med lugg
  rect(9, 1, 11, 4, H[1]); rect(10, 0, 9, 1, H[1]); rect(7, 3, 3, 10, H[1]); rect(19, 3, 3, 10, H[2]); rect(8, 2, 13, 3, H[1]); rect(10, 1, 6, 1, H[0]); rect(8, 3, 1, 8, H[0]); rect(9, 5, 5, 1, H[1]); rect(10, 6, 2, 1, H[1]); rect(16, 5, 3, 1, H[2]); rect(11, 3, 5, 1, H[0]); px(9, 13, H[2]); px(19, 13, H[2]);
  // ansiktet
  if(anim === 'idle' && f){ rect(11, 10, 2, 1, hud[2]); rect(16, 10, 2, 1, hud[2]); }
  else { rect(11, 8, 2, 3, OGA); rect(16, 8, 2, 3, OGA); px(11, 8, 0xfff8ec); px(16, 8, 0xfff8ec); }
  rect(10, 11, 2, 1, ROSA); rect(17, 11, 2, 1, ROSA); px(14, 11, hud[2]);
  if(anim === 'idle') rect(13, 13, 3, 1, 0xb85a4c); else { rect(12, 12, 5, 1, 0x9c3a3e); rect(13, 13, 3, 1, 0xff9a84); }
  // headsetet med mikrofonen
  rect(10, 0, 9, 1, BAND); rect(8, 1, 2, 1, BAND); rect(19, 1, 2, 1, BAND); for(const x of [6, 20]){ rect(x, 7, 3, 5, BAND); rect(x, 7, 1, 4, 0x6a5a80); rect(x + 1, 8, 1, 2, O[1]); }
  px(20, 12, BAND); px(19, 13, BAND); px(18, 14, BAND); rect(16, 14, 2, 1, O[1]);
  P.kontur(); c = P.canvas(); SIVC.set(nyckel, c); return c;
}
