// Formverktyg ovanpå kit.js: former med mjuk siluett som får ljus kant uppe till vänster och skuggkant nere till höger.
// Färgramperna för flygplatsen ligger här, så att mark, plan, folk och ikoner delar samma toner.
const A = window.ARK, PAL = A.PAL;
export const F = {
  natt: 0x2b2238, nattR: [0x6a5a80, 0x4a3e5e, 0x2b2238, 0x1c1626],
  bla: [0xa8c8ec, 0x6f9cc8, 0x4f7fa8, 0x36587c, 0x24384f], kram: [0xfdf0d8, 0xf0e0c0, 0xd8c4a0, 0xb09878],
  orange: [0xffc08a, 0xf08a3c, 0xc8642a, 0x8e4220], gron: [0xc4e89a, 0x8cc96b, 0x67a63e, 0x4c8a36],
  asf: [0x9a928a, 0x7c766e, 0x645e58, 0x4e4844, 0x3a3432], glas: [0xd8f4fa, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a6a9c],
  golv: [0xf8eeda, 0xf0e2c8, 0xdccaa8, 0xc0a884], matta: [0x86b0dc, 0x6c98c8, 0x5a84b2, 0x46689a],
  vagg: [0xfff4e4, 0xeedcc4, 0xd2bc9c, 0xa88e6c, 0x7c6448], betong: [0xd0c6b6, 0xbeb3a3, 0xaca191, 0x958a7c],
  plat: [0xfffaf0, 0xf2e8d8, 0xd2c5b0, 0xa8998a], stal: [0xe8e4dc, 0xc0b8ac, 0x948c84, 0x645e5c], tegel: [0xe89a70, 0xcc7450, 0xa45238, 0x7a3a2a],
};
export const FARGER = { bla: F.bla.slice(1, 4), rod: [0xff9a84, 0xe8604c, 0xb83a38], gron: [0xc4e89a, 0x7cbc58, 0x4c8a36], lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8], guld: [0xfff0a0, 0xf6d050, 0xc8902c], sol: [0xffb070, 0xf07850, 0xc8503e],
  midnatt: [0x6a78b0, 0x44508a, 0x2c3462], rosa: [0xf8b4c8, 0xe0709a, 0xb04872], koppar: [0xeaa474, 0xc4743e, 0x8c4c28] };

// en form ur en funktion inne(x, y) → sant/falskt, med ramp [ljus, bas, skugga]
export function form(P, x0, y0, w, h, inne, ramp){
  const [L, B, S] = ramp;
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    if(!inne(x, y)) continue;
    const ned = !inne(x, y + 1), hog = !inne(x + 1, y), upp = !inne(x, y - 1), van = !inne(x - 1, y);
    P.px(x, y, ned || (hog && !upp) ? S : upp || van ? L : B);
  }
}
// rund skiva utan taggar: mitten får vara en halv punkt (cx = 7.5 ger jämn bredd)
export const rund = (P, cx, cy, r, ramp, ry = r) => form(P, Math.floor(cx - r), Math.floor(cy - ry), Math.ceil(r * 2) + 2, Math.ceil(ry * 2) + 2, (x, y) => ((x - cx) / r) ** 2 + ((y - cy) / ry) ** 2 <= 1, ramp);
export const skiva = (P, cx, cy, r, c, ry = r) => { r -= 0.15; ry -= 0.15; for(let y = Math.floor(cy - ry); y <= cy + ry; y++) for(let x = Math.floor(cx - r); x <= cx + r; x++) if(((x - cx) / r) ** 2 + ((y - cy) / ry) ** 2 <= 1) P.px(x, y, c); };
export const inomPoly = (pts) => (x, y) => { let i_ = false; x += 0.5; y += 0.5; for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [a, b] = pts[i], [c, d] = pts[j]; if((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) i_ = !i_; } return i_; };
export function poly(P, pts, ramp){ const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x0 = Math.floor(Math.min(...X)), y0 = Math.floor(Math.min(...Y)); form(P, x0, y0, Math.ceil(Math.max(...X)) - x0 + 1, Math.ceil(Math.max(...Y)) - y0 + 1, inomPoly(pts), typeof ramp === 'number' ? [ramp, ramp, ramp] : ramp); }
// låda: ljus överkant och vänsterkant, skugga under och till höger. horn = avrundade hörn
export function lada(P, x, y, w, h, ramp, horn = 0){
  form(P, x, y, w, h, (a, b) => { const i = a - x, j = b - y; if(i < 0 || j < 0 || i >= w || j >= h) return false; const dx = Math.min(i, w - 1 - i), dy = Math.min(j, h - 1 - j); return dx + dy >= horn; }, ramp);
}
// lövverk: klot som ritas bakifrån och fram, med ljusa bladspetsar uppe till vänster
export function lov(P, klot, R, s = 1){
  const inne = (x, y) => klot.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
  const X = klot.map(k => k[0]), Y = klot.map(k => k[1]), m = Math.max(...klot.map(k => k[2])) + 1;
  for(let y = Math.floor(Math.min(...Y) - m); y <= Math.max(...Y) + m; y++) for(let x = Math.floor(Math.min(...X) - m); x <= Math.max(...X) + m; x++){
    if(!inne(x, y)) continue;
    let b = -9; for(const [cx, cy, r] of klot){ const dx = (x - cx) / r, dy = (y - cy) / r; if(dx * dx + dy * dy <= 1) b = Math.max(b, -(dx * 0.7 + dy) + (A.hash(x >> 1, y, s) - 0.5) * 0.7); }
    P.px(x, y, b > 0.72 ? R[0] : b > 0.15 ? R[1] : b > -0.5 ? R[2] : R[3]);
  }
}
// bokstavsbild: rader av tecken, färg per tecken
export function tecken(P, x, y, rader, farger){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = farger[r[i]]; if(c != null) P.px(x + i, y + j, c); } }); }
const SMA = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', H: '101101111101101', P: '110101110100100',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 9: '111101111001110' };
export function smatext(P, x, y, t, c){ for(const b of String(t)){ const m = SMA[b]; if(m) for(let i = 0; i < 15; i++) if(m[i] === '1') P.px(x + (i % 3), y + ((i / 3) | 0), c); x += 4; } }

const CACHE = new Map();
export function bild(nyckel, w, h, fn, kontur = true){
  let c = CACHE.get(nyckel); if(c) return c;
  const P = A.Pix(w, h); fn(P); if(kontur) P.kontur();
  c = P.canvas(); CACHE.set(nyckel, c); return c;
}
