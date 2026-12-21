// De små resenärerna och personalen på flygplatskartan, i samma bildpunkter som kartan (1 bildpunkt = 2×2).
// En figur är 12×16 bildpunkter med fötterna i (5, 14). Ljus uppifrån vänster, sel-out-kontur, markskugga.
// rita: liten(look, dir, anim, fi) → canvas. dir 0 ner, 1 upp, 2 vänster, 3 höger. anim 'sta' | 'ga' | 'vinka'.
const A = window.ARK, PAL = A.PAL;
const HUD = PAL.hud;
const HAR = [[0x8a5a34, 0x5e3a20, 0x3a2212], [0xf2c860, 0xc89438, 0x8e6424], [0x46405a, 0x2c2840, 0x18162a], [0xe8822e, 0xb4541e, 0x763018], [0xcfccd4, 0xa09cac, 0x6e6a80], [0xd86894, 0xa8446e, 0x742c4e]];
const KLADER = [[0xec6a58, 0xc0403c, 0x8a2838], [0x78a8ec, 0x4a78c8, 0x2e4e94], [0x62c084, 0x3a9462, 0x246848], [0xf6cc5c, 0xd89e38, 0xa87028], [0xb884d8, 0x8a58b0, 0x5e3a84],
  [0xf6a04a, 0xd07428, 0x9a4e1e], [0xf592b8, 0xd0648e, 0x9a3e66], [0x40c8c0, 0x24948e, 0x16625e], [0xf6eee0, 0xd6cabc, 0xa2929c], [0x8a9ad8, 0x4e5ca8, 0x343e7c]];
const BYXOR = [[0x5a90dc, 0x3d6cb8, 0x284a88], [0x74829c, 0x4e5a74, 0x343c54], [0xb48658, 0x8a603a, 0x5e3e26], [0x4e4252, 0x342a3a, 0x221a26], [0xecd4ac, 0xc8a87c, 0x94785a]];
const VASKOR = [[0xf08a3c, 0xc8642a], [0x4f7fa8, 0x36587c], [0x8cc96b, 0x67a63e], [0xe8584a, 0xb83a38], [0xf6d050, 0xc8962c]];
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
  const l = { hud: v(HUD), har: v(HAR), frisyr: v([0, 1, 2, 3]), k: v(KLADER), b: v(BYXOR), vaska: R() < 0.75 ? v(VASKOR) : -1, hatt: R() < 0.18 ? 1 : 0, hc: v(KLADER) };
  if(charter){ l.hatt = 3; l.k = [3, 6, 7][v([0, 1, 2])]; l.vaska = 0; }
  return l;
}
export const personal = (typ, hud = 1, har = 0) => ({ typ, hud, har, frisyr: typ === 'vard' ? 2 : 0 });

const CACHE = new Map();
export function liten(look, dir = 0, anim = 'sta', fi = 0){
  const steg = anim === 'ga' ? fi & 3 : anim === 'vinka' ? 4 + (fi & 1) : 0;
  const nyckel = JSON.stringify(look) + dir + steg;
  let c = CACHE.get(nyckel); if(c) return c;
  if(CACHE.size > 600) CACHE.clear();
  const P = A.Pix(12, 16);
  rita(P, look, dir & 3, steg);
  P.kontur(); c = P.canvas(); CACHE.set(nyckel, c); return c;
}

function rita(P, L, dir, steg){
  const u = L.typ ? UNIFORM[L.typ] : null;
  const hud = HUD[L.hud | 0] || HUD[1], har = HAR[L.har | 0] || HAR[0];
  const k = u ? u.k : KLADER[L.k | 0], b = u ? u.b : BYXOR[L.b | 0];
  const sida = dir >= 2, spegel = dir === 2;
  const X = (x) => spegel ? 10 - x : x;                 // ritas åt höger, speglas för vänster
  const px = (x, y, c) => P.px(X(x), y, c), rect = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) px(x + i, y + j, c); };
  P.skugga(5, 14, 3, 1, 0.3);
  // benen: gång i fyra steg
  const lyft = steg === 1 ? [1, 0] : steg === 3 ? [0, 1] : [0, 0];
  if(!sida){
    if(u?.kjol){ rect(3, 10, 5, 2, b[1]); px(3, 10, b[0]); }
    rect(3, 10 + (u?.kjol ? 2 : 0), 2, 3 - lyft[0] - (u?.kjol ? 2 : 0), u?.kjol ? hud[1] : b[1]); rect(6, 10 + (u?.kjol ? 2 : 0), 2, 3 - lyft[1] - (u?.kjol ? 2 : 0), u?.kjol ? hud[1] : b[2]);
    rect(3, 13 - lyft[0], 2, 1, SKO); rect(6, 13 - lyft[1], 2, 1, SKO);
  } else {
    const fram = steg === 1 ? 1 : steg === 3 ? -1 : 0;
    if(u?.kjol){ rect(4, 10, 4, 2, b[1]); }
    rect(4 + fram, 10, 2, 3, u?.kjol ? hud[2] : b[2]); rect(5 - fram, 10, 2, 3, u?.kjol ? hud[1] : b[1]);
    rect(4 + fram, 13, 3, 1, SKO); rect(5 - fram, 13, 3, 1, SKO);
  }
  // kroppen
  if(!sida){
    rect(2, 6, 7, 4, k[1]); rect(2, 6, 7, 1, k[0]); px(2, 7, k[0]); rect(8, 7, 1, 3, k[2]); rect(3, 9, 5, 1, k[2]);
    if(u?.vast){ rect(3, 7, 5, 1, 0xf6d050); }
    if(u?.slips && dir === 0){ px(5, 6, u.slips); px(5, 7, u.slips); px(5, 8, u.slips); }
    // armarna
    const sving = steg === 1 ? 1 : steg === 3 ? -1 : 0;
    if(steg >= 4){ rect(1, 6, 1, 3, k[1]); px(1, 9, hud[1]); rect(9, 3 + (steg & 1), 1, 3, k[1]); px(9, 2 + (steg & 1), hud[0]); }
    else { rect(1, 6 + Math.max(0, sving), 1, 3, k[1]); px(1, 9 + Math.max(0, sving), hud[1]); rect(9, 6 + Math.max(0, -sving), 1, 3, k[2]); px(9, 9 + Math.max(0, -sving), hud[2]); }
  } else {
    rect(3, 6, 5, 4, k[1]); rect(3, 6, 5, 1, k[0]); rect(7, 7, 1, 3, k[2]); rect(3, 9, 5, 1, k[2]);
    if(u?.vast){ rect(3, 7, 5, 1, 0xf6d050); }
    if(u?.slips){ px(7, 6, u.slips); px(7, 7, u.slips); }
    const sving = steg === 1 ? 1 : steg === 3 ? -1 : 0;
    rect(5 + sving, 6, 2, 3, k[2]); px(5 + sving, 9, hud[1]);
  }
  // huvudet
  rect(3, 1, 5, 5, hud[1]); rect(3, 1, 5, 1, hud[0]); px(3, 2, hud[0]); rect(7, 2, 1, 4, hud[2]);
  if(dir === 0){ px(4, 3, OGA); px(6, 3, OGA); px(5, 5, hud[2]); }
  if(sida){ px(7, 3, OGA); px(8, 4, hud[1]); }
  // håret
  const fr = L.frisyr | 0;
  if(dir === 1){ rect(3, 0, 5, 5, har[1]); rect(3, 0, 5, 1, har[0]); rect(7, 1, 1, 4, har[2]); if(fr === 2) rect(4, 5, 3, 2, har[1]); }
  else if(sida){ rect(3, 0, 5, 2, har[1]); rect(3, 0, 4, 1, har[0]); rect(3, 2, 2, 3, har[1]); px(3, 2, har[2]); if(fr === 2) rect(2, 3, 2, 4, har[1]); if(fr === 3) rect(2, 2, 1, 2, har[2]); }
  else { rect(3, 0, 5, 2, har[1]); rect(3, 0, 5, 1, har[0]); px(3, 2, har[1]); px(7, 2, har[2]); if(fr === 1) rect(4, 2, 3, 1, har[1]); if(fr === 2){ rect(2, 2, 1, 4, har[1]); rect(8, 2, 1, 4, har[2]); } if(fr === 3){ px(2, 1, har[1]); px(8, 1, har[2]); } }
  // hatten
  const hatt = u ? u.hatt : L.hatt | 0;
  if(hatt){
    const hc = u ? u.hc : hatt === 3 ? [0xfff0a0, 0xf2cc5c] : KLADER[L.hc | 0];
    if(hatt === 3){ rect(2, 0, 7, 2, hc[0]); rect(3, 0, 5, 1, hc[1]); px(6, 1, 0xe8584a); }       // solhatt
    else { rect(3, 0, 5, 2, hc[0]); rect(7, 0, 1, 2, hc[1]); if(dir === 0) rect(3, 2, 5, 1, hc[1]); if(sida) rect(7, 1, 2, 1, hc[1]); if(hatt === 2){ px(5, 0, 0xf6d050); } }
  }
  // resväskan (rullväska bredvid)
  if(!u && L.vaska >= 0){
    const vc = VASKOR[L.vaska];
    if(dir === 1) { rect(9, 9, 2, 4, vc[0]); px(10, 12, vc[1]); px(9, 8, SKO); }
    else if(!sida){ rect(9, 9, 2, 4, vc[0]); px(10, 9, vc[1]); px(10, 12, vc[1]); px(10, 8, SKO); }
    else { rect(0, 9, 3, 4, vc[0]); rect(0, 12, 3, 1, vc[1]); px(2, 8, SKO); px(3, 8, SKO); }
  }
}
