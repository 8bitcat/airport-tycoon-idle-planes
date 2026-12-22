// Flygplatsens grafik i Drömgården-stilen: allt ritas i kod med kit.js (window.ARK) i bildpunkter och visas ×2.
// Ljus uppifrån vänster, platta ytor med 3–5 toner, sel-out-kontur på föremål (marken har ingen), varma toner.
// Marken (banor, plattan, golv och väggar) byggs till en enda bild per utbyggnadsläge, föremålen ritas ovanpå.
const A = window.ARK, PAL = A.PAL;
const C = A.css;

// ---------- egna ramper (nära kitets) ----------
export const F = {
  natt: 0x2b2238, bla: [0xa8c8ec, 0x6f9cc8, 0x4f7fa8, 0x36587c, 0x24384f], kram: [0xfdf0d8, 0xf0e0c0, 0xd8c4a0, 0xb09878],
  orange: [0xffc08a, 0xf08a3c, 0xc8642a, 0x8e4220], gron: [0xc4e89a, 0x8cc96b, 0x67a63e, 0x4c8a36],
  asf: [0x9a928a, 0x7c766e, 0x645e58, 0x4e4844, 0x3a3432], glas: [0xd8f4fa, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0],
  golv: [0xf6ecd8, 0xeadcc0, 0xd6c4a2, 0xb8a27e], matta: [0x9cc0e4, 0x7aa4d0, 0x5e86b4, 0x46689a],
  vagg: [0xfff4e4, 0xeedcc4, 0xd2bc9c, 0xa88e6c],
};
const VIT = PAL.vitt, GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten, GRAS = PAL.gras, LILA = PAL.lila;
export const FARGER = { bla: F.bla.slice(1, 4), rod: [ROD[0], ROD[1], ROD[2]], gron: [F.gron[0], F.gron[1], F.gron[3]], lila: [LILA[0], LILA[1], LILA[2]], guld: [GUL[0], GUL[1], GUL[2]], sol: [0xffb070, 0xf07850, 0xc8503e],
  midnatt: [0x6a78b0, 0x44508a, 0x2c3462], rosa: [0xf8b4c8, 0xe0709a, 0xb04872], koppar: [0xeaa474, 0xc4743e, 0x8c4c28] };

const CACHE = new Map();
function bild(nyckel, w, h, fn, kontur = true){
  let c = CACHE.get(nyckel); if(c) return c;
  const P = A.Pix(w, h); fn(P); if(kontur) P.kontur();
  c = P.canvas(); CACHE.set(nyckel, c); return c;
}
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
// marken: en bild för hela kartan
// =====================================================================================
const MARK = { gras: PAL.gras, sno: [0xf4f8fc, 0xe2ebf4, 0xc8d6e4, 0xa8bccf, 0x8aa0b8], sand: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48, 0x7c5c34],
  o: [0xb4e070, 0x8ccc52, 0x62b048, 0x469038, 0x32702c] };
let GRAS_T = PAL.gras;
function gras(P, x0, y0, w, h, s){
  const GRAS = GRAS_T;
  P.rect(x0, y0, w, h, GRAS[1]);
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const r = H(x, y, s);
    if(r < 0.05) P.px(x, y, GRAS[2]); else if(r < 0.085) P.px(x, y, GRAS[0]);
    else if(r < 0.089) P.px(x, y, VIT[0]); else if(r < 0.092) P.px(x, y, GUL[1]);
    if(r > 0.985 && x + 1 < x0 + w){ P.px(x, y, GRAS[3]); P.px(x + 1, y, GRAS[2]); }
  }
}
function asfalt(P, x0, y0, w, h, s, ton = 1){
  P.rect(x0, y0, w, h, F.asf[ton]);
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const r = H(x, y, s); if(r < 0.04) P.px(x, y, F.asf[ton + 1]); else if(r < 0.06) P.px(x, y, F.asf[ton - 1]); }
}
// en bana: niva 0 gräs, 1 asfalt, 2 lång asfalt, 3 jumbobana (bredare märken, lampor)
function bana(P, y0, h, niva, s){
  if(niva <= 0){
    // klippt gräsbana: ljusare ränder och vita koner längs kanten
    for(let y = y0; y < y0 + h; y++) for(let x = 0; x < 192; x++){
      const rand = ((x >> 3) & 1) ? GRAS[0] : GRAS[1]; P.px(x, y, H(x, y, s) < 0.06 ? GRAS[2] : rand);
    }
    for(let x = 6; x < 192; x += 16){ P.px(x, y0, VIT[0]); P.px(x, y0 + h - 1, VIT[0]); P.px(x + 1, y0, ROD[1]); P.px(x + 1, y0 + h - 1, ROD[1]); }
    return;
  }
  const lang = niva === 1 ? 136 : 192, x0 = 192 - lang;
  gras(P, 0, y0, x0, h, s + 3);
  asfalt(P, x0, y0, lang, h, s, 2);
  P.rect(x0, y0, lang, 1, F.asf[1]); P.rect(x0, y0 + h - 1, lang, 1, F.asf[4]);
  const my = y0 + (h >> 1);
  for(let x = x0 + 14; x < 186; x += 10) P.rect(x, my, 5, 1, VIT[0]);
  // tröskelmärken i båda ändar
  const strecks = niva >= 3 ? 6 : 4;
  for(let i = 0; i < strecks; i++){ const yy = y0 + 3 + i * Math.floor((h - 6) / strecks); P.rect(x0 + 3, yy, 7, 2, VIT[0]); P.rect(184 - 3, yy, 7, 2, VIT[1]); }
  P.rect(x0 + 12, y0 + 3, 1, h - 6, VIT[1]);
  if(niva >= 2) for(let x = x0 + 2; x < 192; x += 8){ P.px(x, y0 + 1, GUL[0]); P.px(x, y0 + h - 2, GUL[1]); }
  if(niva >= 3) for(let x = x0 + 30; x < 170; x += 24){ P.rect(x, y0 + 4, 6, 3, VIT[1]); P.rect(x, y0 + h - 7, 6, 3, VIT[1]); }
}
function golvRutor(P, x0, y0, w, h, r){
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const rx = (x - x0) % 8, ry = (y - y0) % 8, ruta = (((x - x0) >> 3) + ((y - y0) >> 3)) & 1;
    let c = ruta ? r[0] : r[1];
    if(rx === 7 || ry === 7) c = r[2];
    if(rx === 0 && ry === 0) c = r[0];
    P.px(x, y, c);
  }
}
function vaggFram(P, y0, h, dorrar, fonster = true){
  // väggen i 3/4: ljus överkant, fönsterband, mörk fot
  P.rect(0, y0, 192, h, F.vagg[1]);
  P.rect(0, y0, 192, 1, F.vagg[0]); P.rect(0, y0 + h - 1, 192, 1, F.vagg[3]); P.rect(0, y0 + h - 2, 192, 1, F.vagg[2]);
  if(fonster) for(let x = 3; x < 189; x += 12){ P.rect(x, y0 + 2, 9, h - 5, F.glas[2]); P.rect(x, y0 + 2, 9, 1, F.glas[0]); P.px(x + 1, y0 + 3, F.glas[0]); P.px(x + 2, y0 + 3, F.glas[1]); P.rect(x + 8, y0 + 2, 1, h - 5, F.glas[3]); }
  for(const [x, b] of dorrar){ P.rect(x - (b >> 1), y0 + 1, b, h - 1, F.asf[3]); P.rect(x - (b >> 1) + 1, y0 + 2, b - 2, h - 3, F.glas[1]); P.rect(x, y0 + 2, 1, h - 3, F.asf[2]); P.rect(x - (b >> 1), y0 + 1, b, 1, F.bla[3]); }
}
// lay: { banaA, banaB (-1 = inte byggd), gater, kontroller, bagage, hojd }
export function mark(lay){
  const nyckel = 'mark' + JSON.stringify(lay);
  return bild(nyckel, 192, KARTA.H, (P) => {
    const K = KARTA;
    GRAS_T = MARK[lay.mark] || PAL.gras;
    gras(P, 0, 0, 192, K.A0, 1);
    if(lay.banaB >= 0) bana(P, K.B0, K.BH, lay.banaB, 9);
    else { for(let x = 2; x < 190; x += 6){ P.rect(x, K.B0 + 4, 1, 3, TRA[2]); P.px(x, K.B0 + 3, TRA[1]); } P.rect(0, K.B0 + 5, 192, 1, TRA[3]); }
    bana(P, K.A0, K.AH, lay.banaA, 2);
    // taxibana och platta
    asfalt(P, 0, K.A0 + K.AH, 192, K.V1 - K.A0 - K.AH, 4, 1);
    for(let x = 2; x < 190; x += 6) P.rect(x, K.TAXI, 3, 1, GUL[1]);
    for(let i = 0; i < 6; i++){
      const x = gateX(i), oppen = i < lay.gater;
      for(let y = K.TAXI + 3; y < K.V1 - 2; y += 3) P.px(x, y, oppen ? GUL[1] : F.asf[0]);
      P.rect(x - 15, K.V1 - 3, 30, 1, oppen ? GUL[2] : F.asf[0]);
      P.rect(x - 15, K.TAXI + 6, 1, K.V1 - K.TAXI - 9, F.asf[2]);
    }
    // terminalens vägg mot plattan, med en dörr per gate
    vaggFram(P, K.V1, K.LO - K.V1, Array.from({ length: lay.gater }, (_, i) => [gateX(i), 8]));
    // loungen: mjuk blå matta, gångväg i sten i mitten
    golvRutor(P, 0, K.LO, 192, K.V2 - K.LO, F.matta);
    golvRutor(P, 84, K.LO + 36, 24, K.V2 - K.LO - 36, F.golv);
    // säkerhetsväggen med en öppning per kontroll
    vaggFram(P, K.V2, K.HALL - K.V2, kontrollX.slice(0, Math.max(1, lay.kontroller)).map(x => [x, 12]), true);
    // hallen
    golvRutor(P, 0, K.HALL, 192, K.V3 - K.HALL, F.golv);
    for(let x = 0; x < 192; x += 2) P.px(x, K.HALL + 32, F.golv[2]);
    // entrén och gatan
    vaggFram(P, K.V3, K.GATA - K.V3, [[96, 16], [8, 8]], false);
    P.rect(0, K.GATA, 192, 8, STEN[1]); for(let x = 0; x < 192; x += 8) P.rect(x, K.GATA, 1, 8, STEN[2]);
    P.rect(0, K.GATA + 8, 192, 1, STEN[3]);
    asfalt(P, 0, K.GATA + 9, 192, K.H - K.GATA - 9, 7, 2);
    for(let x = 4; x < 192; x += 14) P.rect(x, K.GATA + 18, 7, 1, VIT[1]);
  }, false);
}

// =====================================================================================
// föremål (med kontur)
// =====================================================================================
export const torn = (niva) => bild('torn' + niva, 22, 46, (P) => {
  const hog = niva >= 2;
  P.skugga(11, 43, 9, 2);
  const top = hog ? 4 : 14;
  P.rect(8, top + 10, 7, 42 - top - 10, F.vagg[1]); P.rect(8, top + 10, 1, 42 - top - 10, F.vagg[0]); P.rect(14, top + 10, 1, 42 - top - 10, F.vagg[3]);
  for(let y = top + 14; y < 40; y += 6) P.rect(10, y, 3, 2, F.glas[2]);
  P.rect(5, top + 8, 13, 2, F.vagg[2]);
  P.rect(4, top + 2, 15, 7, F.bla[3]); P.rect(5, top + 3, 13, 5, F.glas[1]); P.rect(5, top + 3, 13, 1, F.glas[0]); P.rect(8, top + 3, 1, 5, F.bla[3]); P.rect(13, top + 3, 1, 5, F.bla[3]);
  P.rect(5, top, 13, 2, ROD[2]); P.rect(6, top, 11, 1, ROD[1]); P.px(11, top - 2, ROD[1]); P.px(11, top - 1, STEN[2]);
});
export const vindstrut = (fi) => bild('strut' + (fi & 1), 16, 22, (P) => {
  P.skugga(3, 20, 3, 1);
  P.rect(2, 4, 1, 16, STEN[1]); P.rect(3, 4, 1, 16, STEN[3]);
  const v = fi & 1;
  for(let i = 0; i < 5; i++){ const c = i % 2 ? VIT[0] : F.orange[1], y = 4 + (i > 2 ? v : 0); P.rect(4 + i * 2, y, 2, 3 - (i >> 1), c); }
});
export const disk = (nr) => bild('disk' + nr, 20, 12, (P) => {
  P.rect(1, 3, 18, 8, F.bla[2]); P.rect(1, 3, 18, 2, F.kram[1]); P.rect(1, 3, 18, 1, F.kram[0]); P.rect(1, 10, 18, 1, F.bla[4]);
  P.rect(13, 1, 4, 3, STEN[1]); P.rect(13, 1, 4, 1, STEN[0]);       // vågen
  P.rect(3, 6, 6, 3, F.bla[1]); siffra(P, 5, 6, nr, VIT[0]);
});
export const bagageband = (fi) => bild('band' + (fi % 4), 62, 34, (P) => {
  P.rect(1, 2, 60, 30, STEN[2]); P.rect(1, 2, 60, 1, STEN[1]);
  P.rect(4, 6, 54, 22, STEN[4]); P.rect(7, 9, 48, 16, STEN[1]); P.rect(7, 9, 48, 1, STEN[0]);
  for(let x = 4 + (fi % 4); x < 58; x += 4){ P.px(x, 6, STEN[3]); P.px(x, 27, STEN[3]); }
  const vaskor = [[10, 7, ROD[1]], [26, 7, F.bla[2]], [34, 26, GUL[1]], [48, 26, F.gron[2]], [54, 14, LILA[1]]];
  for(const [x, y, c] of vaskor){ const xx = y < 10 ? x + (fi % 4) * 2 : x - (fi % 4) * 2; P.rect(xx, y - 1, 5, 3, c); P.px(xx + 2, y - 2, STEN[4]); }
  P.rect(54, 0, 7, 8, F.asf[3]); P.rect(55, 1, 5, 5, F.asf[4]);    // luckan ut till planen
});
export const kontroll = (fi) => bild('kontroll' + (fi & 1), 30, 20, (P) => {
  P.skugga(15, 18, 13, 2);
  P.rect(2, 4, 3, 14, STEN[1]); P.rect(11, 4, 3, 14, STEN[1]); P.rect(2, 2, 12, 3, STEN[0]); P.rect(2, 4, 1, 14, STEN[0]); P.rect(13, 4, 1, 14, STEN[3]);
  P.px(7, 3, fi & 1 ? F.gron[1] : ROD[1]);
  P.rect(16, 8, 12, 9, F.asf[2]); P.rect(16, 8, 12, 2, F.asf[1]); P.rect(18, 10, 8, 4, F.asf[4]); P.rect(19, 11, 3, 2, F.glas[2]);
  P.rect(16, 15, 12, 2, F.asf[3]);
});
export const gatedisk = (bokstav, aktiv) => bild('gd' + bokstav + aktiv, 18, 18, (P) => {
  P.skugga(9, 16, 7, 2);
  P.rect(8, 6, 2, 8, STEN[3]);
  P.rect(2, 1, 14, 7, F.natt); P.rect(3, 2, 12, 5, aktiv ? F.bla[3] : 0x3c3448);
  bokstavPx(P, 4, 2, bokstav, GUL[1]);
  P.rect(10, 3, 4, 1, aktiv ? F.gron[1] : STEN[2]); P.rect(10, 5, 3, 1, aktiv ? VIT[1] : STEN[2]);
  P.rect(3, 11, 12, 5, F.bla[2]); P.rect(3, 11, 12, 1, F.kram[0]); P.rect(3, 15, 12, 1, F.bla[4]);
});
// pynten som spelaren ställer ut
export const PYNT = ['bank', 'vaxt', 'tavla', 'fontan', 'modell'];
export function pynt(typ, fi = 0, mk = 0, farg = 'bla'){
  if(typ === 'bank') return bild('p_bank', 26, 12, (P) => {
    P.skugga(13, 10, 12, 2);
    for(let i = 0; i < 4; i++){ const x = 1 + i * 6; P.rect(x, 2, 5, 5, F.bla[2]); P.rect(x, 2, 5, 1, F.bla[1]); P.rect(x, 6, 5, 1, F.bla[3]); }
    P.rect(1, 7, 24, 1, STEN[2]); P.rect(3, 8, 1, 2, STEN[3]); P.rect(22, 8, 1, 2, STEN[3]);
  });
  if(typ === 'vaxt') return bild('p_vaxt', 14, 20, (P) => {
    P.skugga(7, 18, 5, 2);
    P.rect(4, 12, 7, 6, F.orange[2]); P.rect(4, 12, 7, 1, F.orange[1]); P.rect(10, 12, 1, 6, F.orange[3]);
    for(const [x, y, rx, ry] of [[7, 7, 4, 4], [4, 9, 3, 3], [10, 9, 3, 3], [7, 3, 3, 3]]) P.ellips(x, y, rx, ry, GRAS[2]);
    for(const [x, y] of [[6, 4], [3, 8], [8, 6], [5, 10]]) P.px(x, y, GRAS[0]);
    P.px(11, 10, GRAS[3]); P.px(9, 11, GRAS[3]);
  });
  if(typ === 'tavla') return bild('p_tavla' + (fi & 1), 24, 22, (P) => {
    P.skugga(12, 20, 8, 2);
    P.rect(11, 14, 2, 6, STEN[3]); P.rect(8, 19, 8, 1, STEN[3]);
    P.rect(1, 1, 22, 14, F.natt); P.rect(2, 2, 20, 12, 0x3a3048);
    for(let r = 0; r < 4; r++){ const y = 3 + r * 3; P.rect(3, y, 6, 1, GUL[1]); P.rect(11, y, 4, 1, (r + fi) % 3 ? VIT[1] : F.gron[1]); P.rect(17, y, 3, 1, GUL[2]); }
  });
  if(typ === 'fontan') return bild('p_font' + (fi % 3), 26, 18, (P) => {
    P.skugga(13, 15, 12, 2);
    P.ellips(13, 11, 11, 5, STEN[1]); P.ellips(13, 11, 9, 3, PAL.vatten[2]); P.ellips(12, 10, 5, 1, PAL.vatten[1]);
    P.rect(12, 4, 3, 7, STEN[0]); P.rect(14, 4, 1, 7, STEN[2]);
    const s = fi % 3; P.px(11 - s, 2 + s, PAL.vatten[0]); P.px(16 + s, 2 + s, PAL.vatten[0]); P.px(13, 1, VIT[0]); P.px(10 - s, 6, PAL.vatten[1]); P.px(17 + s, 6, PAL.vatten[1]);
  });
  // flygplansmodellen: det plan spelaren valt i hangaren, från sidan, i flygbolagets färg (s7)
  return bild('p_modell' + mk + farg, 22, 20, (P) => {
    const kr = FARGER[farg] || FARGER.bla, L = 10 + 2 * mk, x0 = 11 - (L >> 1), x1 = x0 + L - 1;
    P.skugga(11, 18, 8, 2);
    P.rect(5, 11, 12, 7, STEN[1]); P.rect(5, 11, 12, 1, STEN[0]); P.rect(16, 11, 1, 7, STEN[3]); P.rect(7, 14, 8, 2, GUL[2]);
    P.rect(10, 8, 2, 3, STEN[2]);
    P.rect(x0, 1, 2 + (mk >= 2 ? 1 : 0), 4, kr[1]); P.rect(x0, 1, 1, 4, kr[0]);           // fenan
    P.rect(x0, 5, L, 3, VIT[0]); P.rect(x0, 7, L, 1, VIT[1]); P.rect(x0 + 1, 6, L - 2, 1, kr[1]);   // kroppen med rand
    P.px(x1, 5, VIT[1]); P.px(x1, 7, VIT[2]); P.rect(x1 - 2, 5, 2, 1, F.glas[2]);              // nosen och cockpit
    for(let x = x0 + 3; x < x1 - 3; x += 2) P.px(x, 5, F.glas[1]);                            // fönster
    const vx = x0 + (L >> 1) - 2; P.rect(vx, 7, 5, 1, VIT[2]); P.rect(vx + 1, 8, 3, 1, VIT[2]);   // vingen
    if(mk >= 2) P.rect(vx + 1, 9, 2, 1, STEN[2]);                                              // motorn
  });
}
// butikerna längst ner i loungen (sedda ovanifrån, disken mot gången)
export function butik(typ, fi = 0){
  const b = BUTIK[typ][1] - BUTIK[typ][0];
  return bild('b_' + typ + (fi & 1), b + 2, 26, (P) => {
    const w = b;
    // golv bakom disken och skylt
    P.rect(1, 5, w, 20, typ === 'lounge' ? F.matta[0] : TRA[1]); for(let x = 1; x < w; x += 4) P.rect(x, 5, 1, 20, typ === 'lounge' ? F.matta[1] : TRA[2]);
    const tak = { cafe: F.orange, restaurang: ROD, taxfree: LILA, lounge: F.bla }[typ];
    for(let x = 1; x < w + 1; x++) P.rect(x, 1, 1, 4, ((x >> 2) & 1) ? VIT[0] : tak[1]);
    P.rect(1, 4, w, 1, tak[2]);
    // disken
    P.rect(2, 6, w - 2, 6, TRA[2]); P.rect(2, 6, w - 2, 2, TRA[0]); P.rect(2, 11, w - 2, 1, TRA[4]);
    if(typ === 'cafe'){
      P.rect(5, 3, 6, 4, STEN[2]); P.rect(6, 4, 4, 2, STEN[4]); P.px(7, 2 - (fi & 1), VIT[1]);
      for(let i = 0; i < 3; i++){ P.rect(16 + i * 6, 6, 3, 3, VIT[0]); P.px(17 + i * 6, 7, TRA[3]); }
      for(let i = 0; i < 2; i++){ P.ellips(10 + i * 18, 19, 4, 3, TRA[0]); P.px(9 + i * 18, 18, VIT[0]); }
    }
    if(typ === 'restaurang'){
      for(let i = 0; i < 2; i++){ const x = 9 + i * 18; P.rect(x - 4, 16, 9, 6, VIT[0]); P.rect(x - 4, 21, 9, 1, VIT[2]); P.rect(x - 1, 17, 3, 2, ROD[1]); P.rect(x - 6, 17, 2, 4, TRA[2]); P.rect(x + 6, 17, 2, 4, TRA[2]); }
      P.rect(28, 6, 5, 3, GUL[1]);
    }
    if(typ === 'taxfree'){
      for(let r = 0; r < 2; r++) for(let i = 0; i < 6; i++){ const c = [ROD[1], GUL[1], LILA[1], F.gron[1], F.bla[1], F.orange[1]][(i + r * 2) % 6]; P.rect(4 + i * 6, 14 + r * 5, 3, 4, c); P.px(4 + i * 6, 14 + r * 5, VIT[0]); }
      P.rect(4, 7, 8, 3, VIT[0]); P.rect(5, 8, 6, 1, LILA[2]);
    }
    if(typ === 'lounge'){
      for(let i = 0; i < 2; i++){ const x = 6 + i * 18; P.rect(x, 15, 11, 7, F.bla[3]); P.rect(x + 1, 15, 9, 4, F.bla[2]); P.rect(x + 1, 15, 9, 1, F.bla[1]); }
      P.ellips(w - 4, 16, 3, 5, GRAS[2]); P.px(w - 5, 13, GRAS[0]);
      P.rect(14, 6, 10, 3, GUL[1]); P.rect(15, 7, 8, 1, GUL[3]);
    }
  });
}
// byggplats: där en station kan byggas
export const byggplats = (w, h) => bild('bygg' + w + 'x' + h, w, h, (P) => {
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++) if(x === 1 || y === 1 || x === w - 2 || y === h - 2) P.px(x, y, ((x + y) >> 1) & 1 ? GUL[1] : F.natt);
});
// ---------- fordon ----------
export const buss = (dir, fi) => bild('buss' + dir + (fi & 1), 32, 16, (P) => {
  P.skugga(16, 13, 15, 2);
  P.rect(2, 2, 28, 10, F.bla[2]); P.rect(2, 2, 28, 2, F.bla[1]); P.rect(2, 11, 28, 1, F.bla[4]);
  P.rect(3, 4, 26, 3, F.glas[2]); for(let x = 6; x < 28; x += 5) P.px(x, 4, F.glas[0]);
  P.rect(2, 8, 28, 1, VIT[0]);
  const fram = dir === 3 ? 28 : 2; P.rect(fram, 3, 2, 8, F.glas[1]); P.px(dir === 3 ? 29 : 2, 10, GUL[0]);
  for(const x of [7, 24]){ P.rect(x, 11, 4, 2, F.asf[4]); P.px(x + (fi & 1) * 2, 12, F.asf[2]); }
});
export const taxi = (dir, fi) => bild('taxi' + dir + (fi & 1), 20, 12, (P) => {
  P.skugga(10, 10, 9, 2);
  P.rect(2, 3, 16, 6, GUL[1]); P.rect(2, 3, 16, 1, GUL[0]); P.rect(2, 8, 16, 1, GUL[3]);
  P.rect(6, 2, 7, 4, GUL[1]); P.rect(7, 3, 5, 2, F.glas[2]); P.rect(8, 1, 3, 1, F.natt);
  for(let x = 3; x < 17; x += 2) P.px(x, 6, x % 4 ? F.natt : VIT[0]);
  P.px(dir === 3 ? 17 : 2, 4, VIT[0]);
  for(const x of [4, 13]){ P.rect(x, 8, 3, 2, F.asf[4]); P.px(x + (fi & 1), 9, F.asf[2]); }
});
export const tankbil = () => bild('tankbil', 22, 12, (P) => {
  P.skugga(11, 10, 10, 2);
  P.rect(2, 3, 13, 6, VIT[0]); P.rect(2, 3, 13, 1, VIT[0]); P.rect(2, 8, 13, 1, VIT[2]); P.rect(2, 5, 13, 1, F.orange[1]);
  P.rect(15, 2, 5, 7, F.orange[1]); P.rect(16, 3, 3, 2, F.glas[2]); P.rect(15, 8, 5, 1, F.orange[3]);
  for(const x of [4, 15]) P.rect(x, 8, 3, 2, F.asf[4]);
});
export const bagagevagn = (fi) => bild('bvagn' + (fi & 1), 30, 10, (P) => {
  P.skugga(15, 8, 14, 1);
  P.rect(22, 2, 6, 5, F.orange[1]); P.rect(22, 2, 6, 1, F.orange[0]); P.rect(23, 3, 2, 2, F.glas[2]);
  for(let i = 0; i < 2; i++){ const x = 2 + i * 10; P.rect(x, 3, 9, 4, STEN[1]); P.rect(x, 3, 9, 1, STEN[0]);
    P.rect(x + 1, 1, 3, 3, [ROD[1], F.bla[2]][i]); P.rect(x + 5, 2, 3, 2, [GUL[1], F.gron[1]][(i + fi) & 1]); }
  P.rect(11, 5, 1, 1, STEN[3]); P.rect(21, 5, 1, 1, STEN[3]);
});
// ---------- bagaget: bandet bakom incheckningen, utloppet på plattan och bagagevagnen ----------
export const BAND = { x0: 104, x1: 184, y: 236 };        // väskornas mittlinje på bandet; x1 = luckan i väggen
export const UTLOPP = { x: 186, y0: 110, y1: 121 };      // bandstumpen ute på plattan, väskorna kommer upp underifrån
export const VAGN = { y: 117, hem: 158 };                 // bagagevagnens körväg längs terminalen och parkeringen
// incheckningens band: gummibandet går åt höger in i luckan i högerväggen
export const incheckBand = (fi) => bild('iband' + (fi & 3), 92, 12, (P) => {
  P.rect(0, 3, 84, 7, STEN[2]); P.rect(0, 3, 84, 1, STEN[1]); P.rect(0, 9, 84, 1, STEN[3]);
  P.rect(1, 4, 82, 4, F.asf[3]);
  for(let x = (fi & 3); x < 82; x += 4) P.rect(1 + x, 4, 1, 4, F.asf[2]);
  P.rect(82, 0, 10, 12, F.vagg[2]); P.rect(82, 0, 10, 1, F.vagg[1]); P.rect(83, 2, 8, 9, F.natt);   // luckan
  for(let i = 0; i < 4; i++) P.rect(83 + i * 2, 2, 1, 8, F.asf[3]);                                  // gummiremsorna
});
// utloppet: en kort bandstump ut genom väggen, bandet går uppåt
export const utlopp = (fi) => bild('utl' + (fi & 3), 10, 20, (P) => {
  P.rect(1, 2, 8, 17, STEN[2]); P.rect(1, 2, 1, 17, STEN[1]); P.rect(8, 2, 1, 17, STEN[3]);
  P.rect(2, 3, 6, 15, F.asf[3]);
  for(let y = 3 + (3 - (fi & 3)); y < 18; y += 4) P.rect(2, y, 6, 1, F.asf[2]);
  P.rect(1, 1, 8, 2, GUL[1]); P.rect(1, 1, 8, 1, GUL[0]);                                             // stoppet längst upp
  P.rect(1, 17, 8, 3, F.natt); for(let i = 0; i < 4; i++) P.rect(2 + i * 2, 17, 1, 3, F.asf[3]);      // luckan i väggen
});
// traktorn som drar bagagesläpet, med föraren i orange väst. dir 2 vänster, 3 höger
export const traktor = (dir) => bild('trak' + dir, 14, 12, (P) => {
  const X = (x) => dir === 3 ? 13 - x : x, r = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(X(x + i), y + j, c); };
  P.skugga(7, 10, 6, 1);
  r(1, 5, 12, 4, F.orange[1]); r(1, 5, 12, 1, F.orange[0]); r(1, 8, 12, 1, F.orange[2]);
  r(1, 6, 3, 2, F.asf[3]);                                                    // kylaren fram
  r(7, 3, 4, 3, STEN[3]);                                                     // sätet
  r(7, 1, 3, 3, PAL.hud[1][1]); r(7, 0, 3, 1, F.orange[2]); r(6, 1, 1, 1, F.orange[2]);   // föraren med keps
  r(7, 4, 3, 2, GUL[1]);                                                      // västen
  r(2, 8, 3, 3, F.asf[4]); r(9, 8, 3, 3, F.asf[4]); r(3, 9, 1, 1, F.asf[2]); r(10, 9, 1, 1, F.asf[2]);
});
export const slap = () => bild('slap', 16, 9, (P) => {
  P.skugga(8, 7, 7, 1);
  P.rect(1, 2, 14, 4, STEN[1]); P.rect(1, 2, 14, 1, STEN[0]); P.rect(1, 5, 14, 1, STEN[3]);
  P.rect(1, 1, 1, 2, STEN[2]); P.rect(14, 1, 1, 2, STEN[2]);
  P.rect(3, 6, 2, 2, F.asf[4]); P.rect(11, 6, 2, 2, F.asf[4]);
});
// säkerhetskön: rutnätet i hallen framför kontrollerna. Rutan [kol, rad], 12×12 bildpunkter, rymmer två resenärer.
export const KO = { x0: 6, y0: 224, r: 12, kol: 8, rad: 4 };
export const koMitt = ([c, r]) => [KO.x0 + c * KO.r + 6, KO.y0 + r * KO.r + 6];
// golvet och repen för en dragen kö (ritas en gång per form). Bilden börjar i (KO.x0 - 1, KO.y0 - 4).
export function koGolv(ko){
  return bild('ko' + ko.join(';'), KO.kol * KO.r + 2, KO.rad * KO.r + 6, (P) => {
    const idx = new Map(ko.map(([c, r], i) => [c + ',' + r, i])), n = ko.length;
    const pos = (c, r) => [1 + c * KO.r, 4 + r * KO.r];
    const stolpar = new Set();
    ko.forEach(([c, r], t) => {
      const [x, y] = pos(c, r);
      P.rect(x, y, 12, 12, F.matta[1]); P.rect(x, y, 12, 1, F.matta[0]);
      for(let i = 0; i < 12; i += 4) P.px(x + i + 2, y + 6, F.matta[2]);
    });
    ko.forEach(([c, r], t) => {
      const [x, y] = pos(c, r);
      const oppen = (dc, dr) => {
        const j = idx.get((c + dc) + ',' + (r + dr));
        if(j != null && Math.abs(j - t) === 1) return true;
        if(t === 0 && dc === 0 && dr === -1) return true;                                   // huvudet: öppet mot kontrollerna
        if(t === n - 1 && t > 0){ const [pc, pr] = ko[t - 1]; if(c - pc === dc && r - pr === dr) return true; }   // slutet: ingången
        return false;
      };
      const rep = (x0, y0, x1, y1) => { if(y0 === y1){ P.rect(x0, y0, x1 - x0 + 1, 1, ROD[2]); P.rect(x0, y0 - 1, x1 - x0 + 1, 1, ROD[1]); } else { P.rect(x0, y0, 1, y1 - y0 + 1, ROD[1]); P.rect(x0 + (x0 % KO.r === 1 ? 1 : -1), y0, 1, y1 - y0 + 1, ROD[2]); }
        stolpar.add(x0 + ',' + y0); stolpar.add(x1 + ',' + y1); };
      if(!oppen(0, -1)) rep(x, y, x + 11, y);
      if(!oppen(0, 1)) rep(x, y + 11, x + 11, y + 11);
      if(!oppen(-1, 0)) rep(x, y, x, y + 11);
      if(!oppen(1, 0)) rep(x + 11, y, x + 11, y + 11);
    });
    for(const s of stolpar){ const [x, y] = s.split(',').map(Number); P.rect(x, y - 4, 1, 5, STEN[0]); P.rect(x, y - 5, 1, 1, GUL[1]); P.px(x, y + 1, STEN[3]); }
  }, false);
}
export const brygga = (len) => bild('brygga' + len, 10, len + 2, (P) => {
  P.rect(1, 1, 8, len, STEN[1]); P.rect(1, 1, 1, len, STEN[0]); P.rect(8, 1, 1, len, STEN[3]);
  for(let y = 3; y < len; y += 4) P.rect(2, y, 6, 1, STEN[2]);
  P.rect(1, 1, 8, 2, F.bla[2]);
});

// =====================================================================================
// planen sedda uppifrån. Klasser: 0 Mås, 1 Tärna, 2 Svala, 3 Trana, 4 Albatross.
// Ritas med nosen åt höger och vrids sedan till riktningen (0 ner, 1 upp, 2 vänster, 3 höger).
// =====================================================================================
export const PLANMATT = [[22, 26], [26, 28], [32, 30], [38, 31], [44, 32]];   // [längd, spännvidd]
function planHoger(P, k, farg, fi){
  const [L, S] = PLANMATT[k], cy = 1 + (S >> 1), kr = FARGER[farg] || FARGER.bla, b = k >= 3 ? 2 : 1;   // b = halva kroppens bredd
  const x0 = 1, x1 = x0 + L - 1;
  // vingarna
  const vx = x0 + Math.round(L * (k >= 2 ? 0.42 : 0.5)), korda = k === 0 ? 4 : k === 1 ? 5 : 6;
  for(let i = 0; i <= (S >> 1) - 1; i++){
    const svep = k >= 2 ? Math.round(i * 0.45) : 0, tjock = Math.max(2, korda - Math.round(i * (k >= 2 ? 0.12 : 0.05)));
    for(const sida of [-1, 1]){ const y = cy + sida * i; P.rect(vx - svep - tjock + 2, y, tjock, 1, VIT[sida < 0 ? 0 : 1]); P.px(vx - svep - tjock + 2, y, VIT[2]); }
  }
  for(const sida of [-1, 1]) P.rect(vx - (k >= 2 ? Math.round(((S >> 1) - 1) * 0.45) : 0) - 1, cy + sida * ((S >> 1) - 1), 2, 1, kr[1]);
  // motorerna
  const mot = k === 1 ? [6] : k === 2 ? [] : k === 3 ? [6] : k === 4 ? [5, 10] : [];
  for(const m of mot) for(const sida of [-1, 1]){ const y = cy + sida * m, mx = vx - (k >= 2 ? Math.round(m * 0.45) : 0) + 1; P.rect(mx - 1, y - 1, 4, 3, STEN[1]); P.rect(mx + 2, y - 1, 1, 3, STEN[3]); P.px(mx - 1, y - 1, STEN[0]); }
  if(k === 2) for(const sida of [-1, 1]) P.rect(x0 + 4, cy + sida * (b + 2) - 1, 5, 3, STEN[1]);
  // stjärtvingen
  const sv = Math.max(4, Math.round(S * 0.22));
  for(let i = 0; i <= sv; i++) for(const sida of [-1, 1]) P.rect(x0 + 1 + Math.round(i * 0.3), cy + sida * i, 3, 1, VIT[sida < 0 ? 0 : 1]);
  // kroppen
  for(let x = x0; x <= x1; x++){
    const t = x - x0, smal = t < 3 ? b - 1 : x > x1 - 2 ? Math.max(0, b - (x - (x1 - 2))) : b;
    for(let y = cy - smal; y <= cy + smal; y++) P.px(x, y, y < cy ? VIT[0] : y > cy ? VIT[2] : VIT[1]);
  }
  P.rect(x0 + 2, cy, L - 5, 1, kr[1]);                                  // flygbolagsranden
  if(k === 4) P.rect(x1 - 12, cy - b, 9, 1, kr[0]);                       // jumbons puckel
  P.rect(x0, cy - 1, 4, 3, kr[2]); P.rect(x0, cy, 4, 1, kr[1]);           // fenan i flygbolagets färg
  P.px(x1 - 2, cy - (b > 1 ? 1 : 0), F.glas[2]); P.px(x1 - 2, cy + (b > 1 ? 1 : 0), F.glas[3]); P.px(x1 - 1, cy, F.glas[1]);
  if(k <= 1){ const s = fi & 1; for(let y = cy - 3; y <= cy + 3; y++) if((y + s) % 2 === 0) P.px(x1 + 1, y, STEN[2]); P.px(x1 + 1, cy, F.natt); }
}
export function plan(k, dir, farg = 'bla', fi = 0){
  const nyckel = `plan${k}${dir}${farg}${k <= 1 ? fi & 1 : 0}`;
  let c = CACHE.get(nyckel); if(c) return c;
  const [L, S] = PLANMATT[k], w = L + 4, h = S + 3;
  const P0 = A.Pix(w, h); planHoger(P0, k, farg, fi);
  const ut = dir === 3 ? P0 : dir === 2 ? A.Pix(w, h) : A.Pix(h, w);
  if(dir !== 3) for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const v = P0.get(x, y); if(v < 0) continue;
    if(dir === 2) ut.px(w - 1 - x, y, v);
    else if(dir === 0) ut.px(h - 1 - y, x, v);
    else ut.px(y, w - 1 - x, v);
  }
  ut.kontur(); c = ut.canvas(); CACHE.set(nyckel, c); return c;
}
// planets skugga på marken (mörk, platt)
export function planSkugga(k, dir){
  const nyckel = 'pskugga' + k + dir; let c = CACHE.get(nyckel); if(c) return c;
  const src = plan(k, dir, 'bla', 0), P = A.Pix(src.width, src.height), d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  for(let i = 0; i < src.width * src.height; i++) if(d[i * 4 + 3] > 0) P.px(i % src.width, (i / src.width) | 0, 0x1e1a14, 0.3);
  c = P.canvas(); CACHE.set(nyckel, c); return c;
}

// =====================================================================================
// små bokstäver och siffror (3×5) för skyltar ritade i grafiken
// =====================================================================================
const SMA = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111' };
function bokstavPx(P, x, y, t, c){ const m = SMA[t]; if(!m) return; for(let i = 0; i < 15; i++) if(m[i] === '1') P.px(x + (i % 3), y + ((i / 3) | 0), c); }
function siffra(P, x, y, n, c){ bokstavPx(P, x, y, String(n), c); }

// =====================================================================================
// ikoner 16×16
// =====================================================================================
const IK = {
  mynt(P){ P.ellips(8, 8, 6, 6, GUL[2]); P.ellips(7, 7, 5, 5, GUL[1]); P.rect(6, 4, 3, 7, GUL[3]); P.rect(7, 5, 1, 5, GUL[0]); P.px(4, 5, GUL[0]); },
  biljett(P){ P.rect(1, 4, 14, 9, F.kram[0]); P.rect(1, 4, 14, 2, F.bla[2]); P.rect(10, 6, 1, 7, F.kram[2]); for(let y = 7; y < 13; y += 2) P.px(10, y, F.kram[0]); P.rect(3, 8, 5, 1, F.bla[3]); P.rect(3, 10, 4, 1, F.kram[3]); P.rect(12, 8, 2, 3, F.orange[1]); },
  plan(P){ P.rect(2, 7, 12, 2, VIT[0]); P.rect(6, 2, 3, 12, VIT[1]); P.rect(6, 2, 3, 1, F.bla[2]); P.rect(6, 13, 3, 1, F.bla[2]); P.rect(1, 5, 2, 6, F.bla[2]); P.rect(13, 7, 2, 2, F.glas[2]); P.rect(3, 7, 10, 1, F.bla[1]); },
  stol(P){ P.rect(4, 2, 8, 8, ROD[2]); P.rect(5, 3, 6, 6, ROD[1]); P.rect(5, 3, 6, 1, ROD[0]); P.rect(3, 10, 10, 3, ROD[2]); P.rect(3, 10, 10, 1, ROD[1]); P.rect(4, 13, 1, 2, STEN[3]); P.rect(11, 13, 1, 2, STEN[3]); },
  mane(P){ for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ const a = (x - 8) ** 2 + (y - 8) ** 2, b = (x - 11) ** 2 + (y - 6) ** 2; if(a <= 40 && b > 26) P.px(x, y, x + y < 12 ? GUL[0] : GUL[1]); } P.px(13, 12, VIT[0]); P.px(14, 3, VIT[0]); P.px(12, 1, VIT[1]); },
  krona(P){ P.rect(2, 7, 12, 6, GUL[1]); P.rect(2, 12, 12, 1, GUL[3]); for(const x of [2, 7, 12]) P.rect(x, 3, 2, 4, GUL[1]); P.px(2, 3, GUL[0]); P.px(7, 3, GUL[0]); P.rect(7, 9, 2, 2, ROD[1]); P.rect(3, 9, 2, 2, F.bla[1]); P.rect(11, 9, 2, 2, F.gron[1]); },
  bunt(P){ for(let i = 0; i < 3; i++){ P.rect(2 + i, 3 + i * 3, 11, 6, F.kram[i ? 1 : 0]); P.rect(2 + i, 3 + i * 3, 11, 1, F.bla[2]); } P.rect(6, 11, 3, 2, F.orange[1]); P.rect(10, 4, 4, 10, GUL[1]); P.rect(10, 4, 1, 10, GUL[0]); },
  gava(P){ P.rect(2, 6, 12, 8, ROD[1]); P.rect(2, 6, 12, 2, ROD[0]); P.rect(7, 6, 2, 8, GUL[1]); P.rect(1, 5, 14, 2, ROD[2]); P.rect(7, 5, 2, 2, GUL[2]); P.ellips(5, 3, 2, 1, GUL[1]); P.ellips(10, 3, 2, 1, GUL[1]); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(2, 3 + i * 4, 12, 2, F.kram[0]); P.rect(2, 4 + i * 4, 12, 1, F.kram[2]); } },
  plus(P){ P.rect(6, 2, 4, 12, F.gron[1]); P.rect(2, 6, 12, 4, F.gron[1]); P.rect(6, 2, 4, 1, F.gron[0]); P.rect(2, 6, 4, 1, F.gron[0]); },
  las(P){ P.rect(3, 7, 10, 7, GUL[2]); P.rect(3, 7, 10, 1, GUL[1]); P.rect(5, 3, 1, 4, STEN[2]); P.rect(10, 3, 1, 4, STEN[2]); P.rect(5, 2, 6, 1, STEN[2]); P.rect(7, 9, 2, 3, GUL[3]); },
  bock(P){ for(let i = 0; i < 4; i++) P.rect(2 + i, 8 + i, 2, 2, F.gron[1]); for(let i = 0; i < 7; i++) P.rect(6 + i, 10 - i, 2, 2, F.gron[1]); P.px(3, 8, F.gron[0]); },
  stjarna(P){ const pts = [[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]];
    for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ let in_ = false; for(let i = 0, j = 9; i < 10; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) in_ = !in_; } if(in_) P.px(x, y, y < 7 ? GUL[0] : GUL[1]); } },
  stjarnaTom(P){ IK.stjarna(P); for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++) if(P.get(x, y) >= 0) P.px(x, y, STEN[y < 7 ? 1 : 2]); },
  karta(P){ P.rect(1, 3, 14, 11, F.kram[1]); P.rect(5, 3, 1, 11, F.kram[2]); P.rect(10, 3, 1, 11, F.kram[2]); P.ellips(4, 7, 2, 2, F.gron[1]); P.ellips(11, 10, 2, 2, F.gron[1]); for(let i = 0; i < 5; i++) P.px(5 + i, 8 + (i >> 1), ROD[1]); P.px(12, 5, ROD[2]); },
  personal(P){ P.ellips(8, 5, 3, 3, PAL.hud[0][1]); P.rect(5, 1, 7, 2, F.bla[3]); P.rect(4, 2, 9, 1, F.natt); P.rect(4, 9, 9, 6, F.bla[2]); P.rect(4, 9, 9, 1, F.bla[1]); P.rect(8, 10, 1, 5, GUL[1]); },
  hammare(P){ P.rect(7, 5, 2, 10, TRA[2]); P.rect(7, 5, 1, 10, TRA[1]); P.rect(3, 2, 10, 4, STEN[2]); P.rect(3, 2, 10, 1, STEN[0]); P.rect(12, 3, 2, 2, STEN[3]); },
  butik(P){ P.rect(2, 6, 12, 8, F.kram[0]); P.rect(2, 3, 12, 3, F.orange[1]); for(let x = 2; x < 14; x += 4) P.rect(x, 3, 2, 3, VIT[0]); P.rect(6, 9, 4, 5, F.bla[2]); P.rect(10, 8, 3, 3, F.glas[2]); },
  musik(P){ P.rect(5, 3, 2, 9, F.natt); P.rect(11, 2, 2, 9, F.natt); P.rect(5, 2, 8, 2, F.natt); P.ellips(4, 12, 2, 2, F.bla[2]); P.ellips(10, 11, 2, 2, F.bla[2]); },
  ljud(P){ P.rect(2, 6, 4, 4, STEN[2]); for(let i = 0; i < 4; i++) P.rect(6 + i, 5 - i, 1, 6 + i * 2, STEN[1]); P.rect(12, 6, 1, 4, F.bla[2]); P.rect(14, 4, 1, 8, F.bla[2]); },
  notis(P){ P.ellips(8, 7, 5, 5, GUL[1]); P.rect(3, 7, 11, 5, GUL[1]); P.rect(2, 11, 13, 2, GUL[2]); P.rect(7, 13, 2, 2, GUL[3]); P.px(6, 4, GUL[0]); },
  sprak(P){ P.ellips(8, 8, 6, 6, F.bla[2]); P.ellips(6, 6, 2, 2, F.gron[1]); P.ellips(10, 10, 3, 2, F.gron[1]); P.rect(2, 8, 12, 1, F.bla[1]); P.rect(8, 2, 1, 12, F.bla[1]); },
  kompis(P){ P.ellips(5, 5, 3, 3, PAL.hud[0][1]); P.ellips(11, 5, 3, 3, PAL.hud[3][1]); P.rect(2, 9, 6, 6, ROD[1]); P.rect(8, 9, 6, 6, F.bla[2]); },
  spel(P){ P.rect(1, 5, 14, 8, LILA[2]); P.rect(1, 5, 14, 1, LILA[1]); P.rect(3, 8, 4, 1, VIT[0]); P.rect(4, 7, 1, 3, VIT[0]); P.px(11, 7, GUL[1]); P.px(12, 9, ROD[1]); },
  dela(P){ P.ellips(4, 8, 2, 2, F.gron[1]); P.ellips(12, 4, 2, 2, F.gron[1]); P.ellips(12, 12, 2, 2, F.gron[1]); P.linje(4, 8, 12, 4, F.gron[3]); P.linje(4, 8, 12, 12, F.gron[3]); },
  betyg(P){ IK.stjarna(P); P.rect(6, 6, 4, 4, ROD[1]); },
  info(P){ P.ellips(8, 8, 6, 6, F.bla[2]); P.rect(7, 7, 2, 5, VIT[0]); P.rect(7, 4, 2, 2, VIT[0]); },
  aterstall(P){ for(let a = 0; a < 26; a++){ const t = a / 26 * 5.2; P.px(Math.round(8 + Math.cos(t) * 5), Math.round(8 + Math.sin(t) * 5), F.gron[2]); P.px(Math.round(8 + Math.cos(t) * 4), Math.round(8 + Math.sin(t) * 4), F.gron[1]); } P.rect(11, 1, 4, 2, F.gron[1]); P.rect(13, 1, 2, 4, F.gron[1]); },
  stang(P){ for(let i = 0; i < 10; i++){ P.rect(3 + i, 3 + i, 2, 2, F.kram[0]); P.rect(12 - i, 3 + i, 2, 2, F.kram[0]); } },
  klocka(P){ P.ellips(8, 8, 6, 6, F.kram[0]); P.ellips(8, 8, 6, 6, -1); P.ellips(8, 8, 6, 6, F.bla[3]); P.ellips(8, 8, 5, 5, F.kram[0]); P.rect(8, 4, 1, 5, F.natt); P.rect(8, 8, 3, 1, F.natt); },
  kaffe(P){ P.rect(3, 6, 8, 8, VIT[0]); P.rect(3, 6, 8, 1, TRA[3]); P.rect(11, 8, 2, 3, VIT[1]); P.rect(3, 13, 8, 1, VIT[2]); P.px(5, 3, VIT[2]); P.px(7, 2, VIT[2]); P.px(6, 4, VIT[2]); },
  vaska(P){ P.rect(3, 5, 10, 9, F.orange[1]); P.rect(3, 5, 10, 1, F.orange[0]); P.rect(12, 5, 1, 9, F.orange[2]); P.rect(6, 2, 4, 3, STEN[3]); P.rect(7, 3, 2, 2, -1); P.rect(5, 14, 2, 1, STEN[4]); P.rect(10, 14, 2, 1, STEN[4]); P.rect(3, 9, 10, 1, F.orange[2]); },
  tanka(P){ P.rect(3, 4, 7, 10, ROD[1]); P.rect(3, 4, 7, 1, ROD[0]); P.rect(4, 6, 5, 3, VIT[0]); P.rect(10, 6, 2, 1, STEN[3]); P.rect(12, 6, 1, 6, STEN[3]); P.rect(11, 12, 2, 2, STEN[2]); P.px(6, 7, GUL[2]); },
  skanner(P){ P.rect(2, 3, 3, 11, STEN[1]); P.rect(11, 3, 3, 11, STEN[1]); P.rect(2, 2, 12, 3, STEN[0]); P.px(8, 3, F.gron[1]); P.rect(6, 7, 4, 6, F.glas[1]); },
  disk(P){ P.rect(1, 7, 14, 7, F.bla[2]); P.rect(1, 7, 14, 2, F.kram[0]); P.rect(9, 4, 4, 3, STEN[1]); P.ellips(5, 4, 2, 2, PAL.hud[1][1]); },
  gate(P){ P.rect(2, 2, 12, 7, F.natt); bokstavPx(P, 4, 3, 'A', GUL[1]); P.rect(9, 4, 3, 1, F.gron[1]); P.rect(7, 9, 2, 6, STEN[3]); },
  bana(P){ P.rect(0, 4, 16, 8, F.asf[2]); for(let x = 1; x < 16; x += 4) P.rect(x, 8, 2, 1, VIT[0]); P.rect(0, 4, 16, 1, F.asf[1]); },
  bank(P){ for(let i = 0; i < 3; i++){ P.rect(1 + i * 5, 5, 4, 5, F.bla[2]); P.rect(1 + i * 5, 5, 4, 1, F.bla[1]); } P.rect(1, 10, 14, 1, STEN[2]); P.rect(2, 11, 1, 3, STEN[3]); P.rect(13, 11, 1, 3, STEN[3]); },
  pil(P){ P.rect(6, 1, 4, 8, VIT[0]); for(let i = 0; i < 6; i++) P.rect(2 + i, 9 + i, 12 - i * 2, 1, VIT[0]); P.rect(9, 1, 1, 8, VIT[2]); },
  turbo(P){ for(let i = 0; i < 6; i++) P.rect(8 - i, 1 + i, 4, 1, GUL[1]); P.rect(4, 7, 8, 2, GUL[1]); for(let i = 0; i < 6; i++) P.rect(8 - i + 4, 9 + i, 4, 1, GUL[2]); },
  glob(P){ IK.sprak(P); },
  ledsen(P){ P.ellips(8, 8, 6, 6, F.kram[0]); P.px(5, 6, F.natt); P.px(10, 6, F.natt); P.rect(6, 11, 4, 1, F.natt); P.px(5, 12, F.natt); P.px(10, 12, F.natt); P.px(4, 8, F.bla[1]); },
  hjarta(P){ P.ellips(5, 6, 3, 3, ROD[1]); P.ellips(11, 6, 3, 3, ROD[1]); for(let i = 0; i < 6; i++) P.rect(2 + i, 8 + i, 13 - i * 2, 1, ROD[1]); P.px(4, 5, ROD[0]); },
  charter(P){ IK.plan(P); for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ const v = P.get(x, y); if(v === F.bla[2] || v === F.bla[1]) P.px(x, y, GUL[1]); } },
  uppdrag(P){ P.rect(3, 2, 10, 13, F.kram[0]); P.rect(5, 1, 6, 2, TRA[2]); for(let i = 0; i < 3; i++){ P.rect(5, 5 + i * 3, 2, 2, F.gron[1]); P.rect(8, 6 + i * 3, 4, 1, F.kram[3]); } },
  tavla(P){ P.rect(1, 3, 14, 10, F.natt); for(let i = 0; i < 3; i++){ P.rect(3, 5 + i * 3, 5, 1, GUL[1]); P.rect(10, 5 + i * 3, 3, 1, VIT[1]); } },
  fontan(P){ P.ellips(8, 11, 6, 3, STEN[1]); P.ellips(8, 11, 4, 1, PAL.vatten[2]); P.rect(7, 4, 2, 7, STEN[0]); P.px(5, 3, PAL.vatten[1]); P.px(11, 3, PAL.vatten[1]); },
  modell(P){ P.rect(4, 10, 8, 5, STEN[1]); P.rect(2, 5, 12, 2, VIT[0]); P.rect(6, 3, 3, 6, F.bla[2]); },
  vaxt(P){ P.rect(5, 10, 6, 5, F.orange[2]); P.ellips(8, 6, 4, 4, GRAS[2]); P.px(6, 4, GRAS[0]); },
  restaurang(P){ P.ellips(8, 9, 6, 3, VIT[0]); P.ellips(8, 8, 4, 2, ROD[1]); P.rect(1, 2, 1, 10, STEN[2]); P.rect(14, 2, 1, 10, STEN[2]); P.rect(13, 2, 3, 3, STEN[2]); },
  taxfree(P){ P.rect(3, 5, 10, 9, LILA[1]); P.rect(3, 5, 10, 1, LILA[0]); P.rect(6, 2, 1, 4, LILA[3]); P.rect(9, 2, 1, 4, LILA[3]); P.rect(6, 2, 4, 1, LILA[3]); P.rect(5, 9, 6, 2, GUL[1]); },
  lounge(P){ P.rect(2, 6, 12, 7, F.bla[3]); P.rect(3, 6, 10, 4, F.bla[2]); P.rect(3, 6, 10, 1, F.bla[1]); P.rect(1, 8, 2, 5, F.bla[3]); P.rect(13, 8, 2, 5, F.bla[3]); },
  bagage(P){ P.rect(1, 9, 14, 4, STEN[3]); for(let x = 2; x < 15; x += 3) P.px(x, 12, STEN[1]); P.rect(3, 4, 5, 5, ROD[1]); P.rect(9, 5, 5, 4, F.bla[2]); },
  farg(P){ P.ellips(8, 8, 6, 6, F.kram[1]); P.ellips(6, 6, 1, 1, ROD[1]); P.ellips(10, 5, 1, 1, F.bla[2]); P.ellips(11, 9, 1, 1, F.gron[1]); P.ellips(6, 10, 1, 1, GUL[1]); },
};
export function ikon(namn){ const f = IK[namn] || IK.info; return bild('ik_' + namn, 16, 16, f); }
export const ikonNamn = () => Object.keys(IK);

// =====================================================================================
// menyerna: boardingkort, skyltplattor och HUD-brickor (måtten i bildpunkter)
// =====================================================================================
// boardingkortet: gräddvitt papper, blå kant upptill, perforering med hål åt höger
export const kort = (w, h, rubrik = true) => bild(`kort${w}x${h}${rubrik ? 1 : 0}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, F.kram[0]);
  P.rect(2, 1, w - 4, 1, VIT[0]); P.rect(1, h - 2, w - 2, 1, F.kram[2]); P.rect(w - 2, 2, 1, h - 3, F.kram[2]);
  if(rubrik){ P.rect(1, 1, w - 2, 9, F.bla[2]); P.rect(1, 1, w - 2, 1, F.bla[1]); P.rect(1, 10, w - 2, 1, F.bla[3]); }
  for(let y = rubrik ? 14 : 4; y < h - 4; y += 3) P.px(w - 14, y, F.kram[2]);
  for(const y of [rubrik ? 12 : 3, h - 4]) P.ellips(w - 14, y, 2, 1, -1);
  P.px(1, 1, -1); P.px(w - 2, 1, -1); P.px(1, h - 2, -1); P.px(w - 2, h - 2, -1);
  // perforeringen gör hål: rensa pixlarna där ellips ritade -1 (px med -1 ignoreras, så rita bakgrundston)
  for(const y of [rubrik ? 12 : 3, h - 4]) for(let dx = -2; dx <= 2; dx++) P.px(w - 14 + dx, y, F.kram[2]);
});
// en rad i en lista: ljusare papper med tunn kant
export const lapp = (w, h, markerad) => bild(`lapp${w}x${h}${markerad ? 1 : 0}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, markerad ? 0xf6f0d0 : VIT[0]); P.rect(1, h - 2, w - 2, 1, F.kram[2]); P.rect(1, 1, 1, h - 2, markerad ? F.gron[1] : F.bla[1]);
  P.px(1, 1, -1);
});
const PLATTA = { bla: F.bla.slice(1), gul: [GUL[0], GUL[1], GUL[2], GUL[3]], gron: F.gron, orange: F.orange, gra: [STEN[0], STEN[1], STEN[2], STEN[3]], natt: [0x5a4c6e, 0x3e3352, F.natt, 0x1c1626], rod: [ROD[0], ROD[1], ROD[2], ROD[3]] };
// knapp: en skyltplatta med läpp som försvinner när den trycks
export const platta = (w, h, farg = 'bla', nere = false) => bild(`pl${w}x${h}${farg}${nere ? 1 : 0}`, w, h, (P) => {
  const r = PLATTA[farg] || PLATTA.bla, lapp = nere ? 0 : 2, top = nere ? 2 : 0;
  P.rect(2, top + 1, w - 4, h - 3 - lapp - top + 1, r[1]);
  P.rect(1, top + 2, w - 2, h - 5 - lapp - top + 1, r[1]);
  P.rect(2, top + 1, w - 4, 1, r[0]); P.rect(1, top + 2, 1, h - 6 - lapp - top + 1, r[0]);
  if(lapp) { P.rect(2, h - 1 - lapp - 1, w - 4, lapp + 1, r[3]); P.rect(1, h - 3 - lapp, w - 2, lapp, r[3]); }
  P.rect(2, h - 2 - lapp, w - 4, 1, r[2]);
});
// HUD-bricka: mörk skylt med gul kant, som en avgångsskylt
export const bricka = (w, h) => bild(`br${w}x${h}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, F.natt); P.rect(2, 1, w - 4, 1, 0x4a3e5e); P.rect(1, h - 2, w - 2, 1, 0x1c1626);
  P.rect(2, 2, w - 4, 1, 0x3a3048); P.px(1, 1, -1); P.px(w - 2, 1, -1);
});
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = { gron: F.gron, gul: [GUL[0], GUL[1], GUL[2]], bla: F.bla.slice(1), orange: F.orange }[farg] || F.gron;
  g.fillStyle = C(F.natt); g.fillRect(x, y, w * 2, h * 2);
  g.fillStyle = '#3e3352'; g.fillRect(x + 2, y + 2, (w - 2) * 2, (h - 2) * 2);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if(f > 0){ g.fillStyle = C(r[1]); g.fillRect(x + 2, y + 2, f * 2, (h - 2) * 2); g.fillStyle = C(r[0]); g.fillRect(x + 2, y + 2, f * 2, 2); }
}
export const prick = () => bild('prick', 8, 8, (P) => { P.ellips(4, 4, 3, 3, ROD[1]); P.px(3, 3, ROD[0]); });
export const konfetti = (i) => bild('konf' + (i % 6), 4, 3, (P) => { P.rect(0, 0, 4, 2, [ROD[1], GUL[1], F.bla[1], F.gron[1], LILA[1], F.orange[1]][i % 6]); P.px(0, 0, VIT[0]); }, false);
export const moln = (i) => bild('moln' + i, 34, 14, (P) => { P.ellips(10, 8, 8, 4, VIT[0]); P.ellips(20, 6, 9, 5, VIT[0]); P.ellips(26, 9, 6, 3, VIT[1]); P.rect(4, 11, 26, 1, VIT[2]); }, false);

// =====================================================================================
// världskartan (pergament med hav och öar), ritas en gång
// =====================================================================================
export const varldskarta = (w, h) => bild(`varld${w}x${h}`, w, h, (P) => {
  P.rect(0, 0, w, h, PAL.papper[1]);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const r = H(x, y, 21); if(r < 0.03) P.px(x, y, PAL.papper[2]); }
  // havet: mjuka fläckar i blått
  for(let y = 2; y < h - 2; y++) for(let x = 2; x < w - 2; x++){
    const n = Math.sin(x * 0.09) + Math.cos(y * 0.11) + Math.sin((x + y) * 0.05) * 1.3 + Math.cos(x * 0.031 - y * 0.04) * 1.2;
    if(n < 0.2) P.px(x, y, n < -1.6 ? PAL.vatten[2] : PAL.vatten[1]);
    else if(n < 0.45) P.px(x, y, PAL.sand[0]);
    else if(H(x, y, 4) < 0.04) P.px(x, y, F.gron[1]);
  }
  P.ram(0, 0, w, h, PAL.papper[4]); P.ram(1, 1, w - 2, h - 2, PAL.papper[3]);
  // kompassros
  const cx = w - 14, cy = h - 14; P.rect(cx, cy - 8, 1, 17, PAL.papper[4]); P.rect(cx - 8, cy, 17, 1, PAL.papper[4]); P.ellips(cx, cy, 3, 3, PAL.papper[3]); P.px(cx, cy - 9, ROD[2]);
}, false);
export const stadPrick = (oppen, nasta) => bild('stad' + (oppen ? 1 : 0) + (nasta ? 1 : 0), 10, 10, (P) => {
  P.ellips(5, 5, 3, 3, oppen ? ROD[1] : nasta ? GUL[1] : STEN[2]); P.px(4, 4, oppen ? ROD[0] : nasta ? GUL[0] : STEN[0]);
});

// =====================================================================================
// appikonen: 64×64 bildpunkter, förstoras ×16 till 1024×1024 (tools/ikon.cjs)
// =====================================================================================
export function appikon(){
  const B = A.Pix(64, 64), P = A.Pix(64, 64);
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++) B.px(x, y, y < 42 ? (y < 16 ? F.bla[0] : 0x8ec4ea) : GRAS[1]);
  for(let y = 42; y < 64; y++) for(let x = 0; x < 64; x++) if(H(x, y, 3) < 0.06) B.px(x, y, GRAS[2]);
  B.rect(0, 48, 64, 10, F.asf[2]); for(let x = 3; x < 64; x += 8) B.rect(x, 52, 4, 2, VIT[0]);
  // moln (bakgrund, utan kontur)
  B.ellips(30, 8, 6, 2, VIT[0]); B.ellips(36, 6, 5, 3, VIT[0]);
  // tornet
  P.rect(51, 24, 6, 24, F.vagg[1]); P.rect(56, 24, 1, 24, F.vagg[3]); P.rect(48, 17, 12, 7, F.bla[3]); P.rect(49, 18, 10, 4, F.glas[1]); P.rect(49, 18, 10, 1, F.glas[0]); P.rect(48, 15, 12, 2, ROD[2]); P.rect(53, 12, 1, 3, STEN[3]);
  // vindstruten
  P.rect(38, 36, 1, 12, STEN[2]); for(let i = 0; i < 4; i++) P.rect(39 + i * 2, 36 + (i > 2 ? 1 : 0), 2, 3, i % 2 ? VIT[0] : F.orange[1]);
  // planet i sidovy, nosen åt höger
  const X0 = 6, X1 = 46, T = 22, U = 30, o = F.orange, bl = F.bla;
  // stjärtfenan
  for(let i = 0; i < 12; i++){ const y = T - 1 - i, x = X0 + 3 - Math.round(i * 0.45), b = 9 - Math.round(i * 0.35); P.rect(x, y, b, 1, o[1]); P.px(x + b - 1, y, o[2]); }
  P.rect(X0 - 1, T - 11, 3, 1, o[0]);
  for(let x = X0; x <= X1; x++){
    let top = T, bot = U;
    if(x < X0 + 9) bot = U - Math.round((X0 + 9 - x) * 0.7);
    if(x > X1 - 6){ const t = x - (X1 - 6); top = T + Math.round(t * t * 0.14); bot = U - Math.round(t * t * 0.06); }
    for(let y = top; y <= bot; y++) P.px(x, y, y === bot ? VIT[2] : (y >= bot - 2 ? VIT[1] : VIT[0]));
    if(x > X0 + 2 && x < X1 - 3 && U - 2 >= top) P.px(x, U - 3, o[1]);
  }
  for(let x = X0 + 12; x < X1 - 8; x += 3){ P.px(x, T + 3, bl[2]); P.px(x, T + 4, bl[3]); }
  P.rect(X1 - 5, T + 2, 3, 2, F.glas[1]); P.px(X1 - 5, T + 2, F.glas[0]);
  P.px(X0 + 16, T + 3, VIT[2]); P.px(X0 + 16, T + 4, VIT[2]); P.px(X0 + 16, T + 5, VIT[2]);
  // höjdrodret
  P.rect(X0 - 1, U - 6, 8, 2, VIT[1]); P.rect(X0 - 1, U - 5, 8, 1, VIT[2]);
  // vingen + motorn
  for(let i = 0; i < 7; i++) P.rect(26 - i * 2, U + 1 + i, 9 - i, 1, i < 2 ? VIT[1] : VIT[2]);
  P.rect(27, U + 2, 7, 3, STEN[1]); P.rect(27, U + 4, 7, 1, STEN[2]); P.rect(33, U + 2, 1, 3, STEN[3]);
  P.kontur(0, 0, 64, 64);
  const c = B.canvas(), c2 = P.canvas(), ut = document.createElement('canvas'); ut.width = ut.height = 1024;
  const g = ut.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#8ec4ea'; g.fillRect(0, 0, 1024, 1024);
  g.drawImage(c, 0, 0, 1024, 1024); g.drawImage(c2, 0, 0, 1024, 1024);
  return ut;
}
