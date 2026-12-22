// Planen: sedda uppifrån på kartan och från sidan i menyerna. Klasser: 0 Mås, 1 Tärna, 2 Svala, 3 Trana, 4 Albatross.
// Uppifrån ritas planet en gång som material + lutning per bildpunkt, vrids till riktningen och ljussätts sedan,
// så att ljuset alltid kommer uppifrån vänster även när planet svänger (också 45 grader, utan sneda bildpunkter).
import { F, FARGER, form, lada, poly, inomPoly, skiva, rund, bild } from './form.js';
const A = window.ARK, GUL = A.PAL.gul;
export const PLANMATT = [[22, 26], [26, 28], [32, 30], [38, 31], [44, 32]];   // [längd, spännvidd]

const GLAS = [F.glas[0], F.glas[2], F.glas[4]], MORK = [0x5a4c6e, F.natt, 0x1c1626];
function modell(k, fi){
  const [L, S] = PLANMATT[k], N = 52, m = new Int8Array(N * N).fill(-1), nx = new Float32Array(N * N), ny = new Float32Array(N * N);
  const c = N / 2, x0 = -L / 2, x1 = L / 2, halv = S / 2;
  // sätter en bildpunkt i planets egna koordinater (nosen åt +x, mitten i 0)
  const satt = (x, y, mat, ax = 0, ay = 0) => { const i = Math.floor(y + c) * N + Math.floor(x + c); if(i < 0 || i >= N * N) return; m[i] = mat; nx[i] = ax; ny[i] = ay; };
  const yta = (pts, mat) => { for(const s of [-1, 1]){ const q = pts.map(([a, b]) => [a, b * s]), i_ = inomPoly(q), X = pts.map(p => p[0]);
    const in2 = (x, y) => i_(x - 0.5, y - 0.5);
    for(let y = -halv + 0.5; y < halv; y++) for(let x = Math.floor(Math.min(...X)) + 0.5; x < Math.max(...X) + 1; x++) if(in2(x, y)) satt(x, y, mat, !in2(x + 1, y) ? 1 : !in2(x - 1, y) ? -1 : 0, 0); } };
  const jet = k >= 2, w = [2.6, 2.6, 2.6, 3.4, 4.1][k];                      // halva kroppens bredd
  const rot = [8, 9, 11, 13, 15][k], spets = jet ? [3, 3, 4, 4][k - 1] || 3 : [5, 4][k], svep = jet ? [0, 0, 7, 9, 11][k] : 1, fx = [3, 3, 4, 5, 6][k];
  // vingarna, med flaps i skugga längs bakkanten och färgade spetsar
  yta([[fx, 0], [fx - svep, halv], [fx - svep - spets, halv], [fx - rot, 0]], 0);
  for(const s of [-1, 1]) for(let y = w + 1; y < halv - 1; y++){ const t = y / halv, bak = fx - rot + (rot - svep - spets) * t; satt(bak + 1.5, y * s, 5); if(y > halv - 4) for(let x = bak - 1; x < fx - svep * t + 1; x++){ const i = Math.floor(y * s + c) * N + Math.floor(x + c); if(m[i] === 0 || m[i] === 5) m[i] = 1; } }
  // stjärtvingen
  const sb = [6, 6.5, 7.5, 8, 9][k];
  yta([[x0 + 6, 0], [x0 + (jet ? 3 : 5), sb], [x0 + (jet ? 0.5 : 1), sb], [x0 + 0.5, 0]], 0);
  // motorerna
  const mot = [[], [6.5], [], [7.5], [7.5, 12.5]][k];
  for(const d of mot) for(const s of [-1, 1]){ const mx = fx - svep * d / halv; for(let y = -1.5; y <= 1.5; y++) for(let x = mx - 2; x < mx + 3; x++) satt(x, d * s + y, x >= mx + 2 ? 4 : 3, 0, y / 1.8);
    if(k === 1) for(let y = -3; y <= 3; y++) if((y + fi) & 1) satt(mx + 3, d * s + y, 7); }
  if(k === 2) for(const s of [-1, 1]) for(let y = -1; y <= 1; y++) for(let x = x0 + 5; x < x0 + 11; x++) satt(x, s * (w + 1.5) + y, x >= x0 + 10 ? 4 : 3, 0, y / 1.4);
  // kroppen: rund, med bakkroppen i flygbolagets färg
  for(let x = x0 + 0.5; x < x1; x++){
    const fram = x1 - x, bak = x - x0; let r = w; if(fram < w * 1.7) r = w * Math.sqrt(Math.max(0.06, 1 - (1 - fram / (w * 1.7)) ** 2)); if(bak < L * 0.32) r = Math.min(r, w * (0.35 + 0.65 * bak / (L * 0.32)));
    for(let y = -Math.floor(r); y <= Math.floor(r); y++){ if(Math.abs(y) > r) continue; satt(x, y, bak < L * 0.24 ? 1 : 0, fram < 3 ? 0.6 : 0, y / (w + 0.2)); }
  }
  for(let x = x0 + L * 0.3; x < x1 - w * 1.7 - 1; x += 2) for(const s of [-1, 1]) if(k >= 2) satt(x, s * (Math.floor(w)), 2, 0, s);          // fönsterraden
  if(k === 4) for(let x = x1 - 15; x < x1 - 6; x++) for(let y = -1; y <= 1; y++) satt(x, y, 0, x > x1 - 8 ? 0.5 : 0, y / 1.6);             // jumbons övre däck
  // cockpiten, ett band av glas tvärs över nosen
  const cp = x1 - w * 1.15 - 0.5; for(let y = -Math.floor(w - 0.6); y <= Math.floor(w - 0.6); y++){ satt(cp - (Math.abs(y) > 1 ? 1 : 0), y, 2, 0.2, y / 2); if(k >= 3 && Math.abs(y) < 2) satt(cp - 1, y, 2, -0.4, y / 2); }
  // fenan: en smal rygg i flygbolagets mörka ton med ljus kant
  for(let x = x0 + 0.5; x < x0 + L * 0.2 + 2; x++) satt(x, 0, 6);
  if(!jet){ satt(x1, 0, 4); if(k === 0) for(let y = -4; y <= 4; y++) if((y + fi) & 1 || !y) satt(x1, y, y ? 7 : 4); }
  return { N, m, nx, ny };
}
const MOD = new Map(), CACHE = new Map();
const VRID = [90, 270, 180, 0];                    // 0 ner, 1 upp, 2 vänster, 3 höger (grader medurs från nosen åt höger)
function raster(k, grader, farg, fi){
  const mk = k + ':' + fi; let M = MOD.get(mk); if(!M) MOD.set(mk, M = modell(k, fi));
  const PR = [], { N, m, nx, ny } = M, P = A.Pix(N, N), a = grader * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), kr = FARGER[farg] || FARGER.bla;
  const RAMP = [F.plat, [kr[0], kr[1], kr[2]], GLAS, F.stal, MORK, [F.plat[1], F.plat[2], F.plat[3]], [kr[1], kr[2], A.mul(kr[2], 0.75)]];
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    const dx = x + 0.5 - N / 2, dy = y + 0.5 - N / 2, u = Math.floor(dx * ca + dy * sa + N / 2 + 1e-6), v = Math.floor(-dx * sa + dy * ca + N / 2 + 1e-6);
    if(u < 0 || v < 0 || u >= N || v >= N) continue; const i = v * N + u; if(m[i] < 0) continue; if(m[i] === 7){ PR.push([x, y]); continue; }   // propellern får ingen kontur
    const X = nx[i] * ca - ny[i] * sa, Y = nx[i] * sa + ny[i] * ca, ljus = -(X * 0.6 + Y);
    P.px(x, y, RAMP[m[i]][ljus > 0.42 ? 0 : ljus < -0.42 ? 2 : m[i] === 0 ? (Math.abs(X) + Math.abs(Y) < 0.05 ? 1 : 0) : 1]);
  }
  P.kontur(); for(const [x, y] of PR) P.px(x, y, F.stal[1]); return P;
}
// trimmar till minsta bild med planets mitt i bildens mitt (anroparna centrerar på bredd och höjd)
function trimma(P){
  let r = 0, s = 0; const n = P.w / 2; for(let y = 0; y < P.h; y++) for(let x = 0; x < P.w; x++) if(P.get(x, y) >= 0){ r = Math.max(r, x < n ? n - x : x + 1 - n); s = Math.max(s, y < n ? n - y : y + 1 - n); }
  const Q = A.Pix(r * 2, s * 2); for(let y = 0; y < s * 2; y++) for(let x = 0; x < r * 2; x++){ const v = P.get(x + n - r, y + n - s); if(v >= 0) Q.px(x, y, v); } return Q;
}
export function plan(k, dir, farg = 'bla', fi = 0, sned = 0){
  const f = k <= 1 ? fi & 1 : 0, nyckel = `${k}/${dir}/${farg}/${f}/${sned}`; let c = CACHE.get(nyckel);
  if(!c) CACHE.set(nyckel, c = trimma(raster(k, VRID[dir] + sned, farg, f)).canvas()); return c;
}
export function planSkugga(k, dir, sned = 0){
  const nyckel = `s${k}/${dir}/${sned}`; let c = CACHE.get(nyckel); if(c) return c;
  const Q = trimma(raster(k, VRID[dir] + sned, 'bla', 0)), P = A.Pix(Q.w, Q.h); for(let y = 0; y < Q.h; y++) for(let x = 0; x < Q.w; x++) if(Q.get(x, y) >= 0) P.px(x, y, 0x1e1a14, 0.3);
  CACHE.set(nyckel, c = P.canvas()); return c;
}

// ---------- från sidan, nosen åt höger (hangaren, gaten, köpen, modellen och appikonen) ----------
export const SIDMATT = [[36, 21], [40, 22], [44, 23], [48, 25], [52, 27]];
export function ritaSida(P, k, farg, fi = 0, X = 1, Y = 1){
  const [W] = SIDMATT[k], kr = FARGER[farg] || FARGER.bla, KR = [kr[0], kr[1], kr[2]], w = W - 3, jet = k >= 2;
  const h = [8, 8, 8, 9, 10][k], ty = Y + [7, 8, 9, 10, 11][k], x0 = X + 1, x1 = x0 + w - 1, mitt = ty + h / 2;
  const topp = (x) => { const f = x1 - x; if(k === 4 && f > 6 && f < 20) return ty - (f < 9 ? 1 : f > 17 ? 1 : 2); return f < 7 ? ty + Math.round((1 - f / 7) ** 2 * (h * 0.62)) : ty; };
  const bott = (x) => { const f = x1 - x, b = x - x0; if(b < w * 0.34) return ty + h - 1 - Math.round((1 - b / (w * 0.34)) ** 1.4 * (h * 0.62)); return f < 4 ? ty + h - 1 - Math.round((1 - f / 4) * 2) : ty + h - 1; };
  const kropp = (x, y) => x >= x0 && x <= x1 && y >= topp(x) && y <= bott(x);
  // bortre vingen och fenan
  const vx = x0 + Math.round(w * 0.56);
  if(jet) poly(P, [[vx - 6, ty + 1], [vx - 12, ty - 4], [vx - 9, ty - 4], [vx + 3, ty + 1]], [F.plat[2], F.plat[2], F.plat[3]]);
  const fh = [7, 7, 9, 10, 11][k]; poly(P, [[x0 + (jet ? 0 : 1), ty - fh + 1], [x0 + 4 + (jet ? 1 : 0), ty - fh + 1], [x0 + 11, ty + 1.5], [x0 + 1, ty + 1.5]], KR);
  P.rect(x0 + 2, ty - fh + 4, 4, 1, F.plat[0]); P.rect(x0 + 3, ty - fh + 6, 4, 1, F.plat[1]);
  // kroppen
  form(P, x0, ty - 3, w, h + 4, kropp, F.plat);
  for(let x = x0; x <= x1; x++){ const b = bott(x); for(let y = Math.max(topp(x), ty + Math.round(h * 0.56)); y <= b; y++) P.px(x, y, y === b ? F.plat[3] : F.plat[2]); }
  const ry = ty + Math.round(h * 0.55); for(let x = x0; x < x1 - 1; x++) if(kropp(x, ry)){ P.px(x, ry, kr[1]); if(kropp(x, ry + 1) && k >= 1) P.px(x, ry + 1, kr[2]); }   // randen
  for(let x = x0; x < x0 + Math.round(w * 0.17); x++) for(let y = topp(x); y <= ry; y++) P.px(x, y, y === topp(x) ? kr[0] : kr[1]);           // färgad bakkropp
  // fönster, dörrar och cockpit
  const fy = ty + Math.round(h * 0.28); for(let x = x0 + Math.round(w * 0.24); x < x1 - 10; x += jet ? 2 : 3){ P.px(x, fy, F.glas[3]); if(!jet){ P.px(x + 1, fy, F.glas[2]); P.px(x, fy + 1, F.glas[4]); P.px(x + 1, fy + 1, F.glas[3]); } else P.px(x, fy + 1, F.glas[4]); }
  if(k === 4) for(let x = x1 - 17; x < x1 - 9; x += 2) P.px(x, ty - 1, F.glas[3]);
  P.rect(x1 - 9, fy - 1, 1, 4, F.plat[3]);
  { const cy = k === 4 ? ty : fy - 1; P.rect(x1 - 6, cy, 3, 2, F.glas[2]); P.px(x1 - 6, cy, F.glas[0]); P.px(x1 - 3, cy + 1, F.glas[3]); P.px(x1 - 4, cy + 1, F.glas[4]); }
  // stjärtvingen, vingen och motorn
  poly(P, [[x0 - 1, ty + 1], [x0 + 5, ty + 1], [x0 + 7, ty + 3], [x0 + 1, ty + 3]], [F.plat[0], F.plat[1], F.plat[3]]);
  if(!jet){ // högvingat propellerplan: vingen ovanpå, motorn i nosen eller under vingen
    lada(P, vx - 8, ty - 2, 14, 3, [F.plat[0], F.plat[1], F.plat[3]], 1); P.rect(vx - 8, ty - 1, 3, 1, kr[1]);
    if(k === 1){ lada(P, vx - 1, ty, 9, 4, F.stal, 1); prop(P, vx + 8, ty + 2, fi, 5); } else { lada(P, x1 - 2, ty + 3, 3, 3, KR, 0); prop(P, x1 + 1, ty + 4, fi, 5); }
  } else {
    const by = ty + h - 3; poly(P, [[vx + 5, by], [vx - 7, by], [vx - 15, by + 5], [vx - 11, by + 5]], [F.plat[0], F.plat[1], F.plat[3]]); P.rect(vx - 15, by + 3, 2, 2, kr[1]);
    if(k === 2){ lada(P, x0 + 6, ty + 1, 10, 4, F.stal, 1); P.rect(x0 + 15, ty + 2, 1, 2, F.natt); }
    else for(const mx of k === 4 ? [vx - 6, vx + 4] : [vx]){ lada(P, mx - 3, by + 3, 8, 4, [kr[0], F.stal[1], F.stal[3]], 1); P.rect(mx + 4, by + 4, 1, 2, F.natt); }
  }
  // hjulen
  const hy = ty + h; for(const hx of [vx - 3, x1 - 7]){ P.px(hx, hy, F.stal[3]); P.rect(hx - 1, hy + 1, 3, 2, F.natt); P.px(hx, hy + 1, F.stal[2]); }
}
const PROP = [];
function prop(P, x, y, fi, r){ PROP.push([x, y, fi, r]); P.px(x, y, GUL[1]); }
export function ritaPropp(P){ for(const a of PROP.splice(0)) propp(P, ...a); }
function propp(P, x, y, fi, r){ P.px(x, y, GUL[1]); for(let i = 1; i <= r; i++) if((i + fi) & 1 || i === r){ P.px(x, y - i, F.stal[i === r ? 3 : 1]); P.px(x, y + i, F.stal[i === r ? 3 : 2]); } }
export const planSida = (k, farg = 'bla', fi = 0) => bild(`sida${k}${farg}${k <= 1 ? fi & 1 : 0}`, SIDMATT[k][0] + 1, SIDMATT[k][1] + 1, (P) => { ritaSida(P, k, farg, k <= 1 ? fi & 1 : 0); P.kontur(); ritaPropp(P); }, false);
