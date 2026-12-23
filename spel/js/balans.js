// Balansen (dec 2026): priser, mål och tiden borta för nya spelare. Regel 2 gäller sparfiler som börjar efter 1.0.1. Den som redan
// spelade behåller regel 1 (siffrorna i data.js): samma priser, mål och bortapengar som förut. Mätt med balansagenten.
import * as D from './data.js';

export const REGEL = 2;
// andel av farten som planen tjänar medan spelaren är borta: utan och med markpersonal
const BORTA = { 1: [0.4, 1], 2: [0.02, 0.03] };
export const bortaAndel = (regel, markpersonal) => (BORTA[regel] || BORTA[1])[markpersonal > 0 ? 1 : 0];

// Finare stolar: åtta steg per planstorlek och gate, +2 % på gatens biljetter per steg
export const KABIN = { perKlass: 8, bonus: 0.02, pris: Array.from({ length: 40 }, (_, n) => { const p = 25 * Math.pow(1.37, n), e = Math.pow(10, Math.floor(Math.log10(p)) - 1); return Math.round(p / e) * e; }) };

// priserna och målen i regel 2; det som inte står här är som i data.js
const NY = {
  RUTTER: [100, 650, 3500, 20000, 120000, 450000, 1800000, 2000000, 10000000, 130000000],
  GATER: [0, 400, 6000, 110000, 1300000, 12000000],
  DISKAR: [0, 30, 1500, 30000],
  KONTROLLER: [300, 9000, 700000],
  BANA: [0, 1500, 40000, 1500000],
  banaB: 450000,
  PLAN: [0, 1800, 45000, 600000, 2400000],
  stn: { taxfree: [5000, 15000, 80000, 500000, 3000000], restaurang: [70000, 200000, 1000000, 5000000, 25000000] },
  pynt: { modell: 900000 },
  // fler flyg i målen: den som köper mynt eller biljetter kommer fram högst dubbelt så fort, och nivå 9 väntar inte bara på resenärer
  avg: { 4: 100, 5: 170, 7: 400, 8: 640, 9: 1000, 10: 2150 },
  // gratisspelaren tjänar in högst 65 % av biljetterna som går att använda
  gava: { 4: 20, 6: 40 }, uppdrag: { bygg: 15 },
  // flygplansmodellen kommer på nivå 9, när det finns minst annat som är nytt
  niva: { modell: 9 },
};
const TABELL = ['GATER', 'DISKAR', 'KONTROLLER', 'BANA', 'PLAN', 'RUTTER'];
const kopia = (x) => JSON.parse(JSON.stringify(x));
const GAMLA = { mal: D.NIVAER.map(n => n && kopia(n.mal)), banaB: D.BANA_B.pris, stn: {}, pers: {}, pynt: {}, pyntNiva: {}, gava: D.DAGKORT.map(k => k.b), uppdrag: Object.fromEntries(D.UPPDRAG.map(u => [u.t, u.b])) };
for(const t of TABELL) GAMLA[t] = D[t].map(r => r.pris);
for(const k in D.STATIONER) GAMLA.stn[k] = D.STATIONER[k].pris;
for(const k in D.PERSONAL) GAMLA.pers[k] = D.PERSONAL[k].pris;
for(const k in D.PYNTDATA){ GAMLA.pynt[k] = D.PYNTDATA[k].pris; GAMLA.pyntNiva[k] = D.PYNTDATA[k].niva; }
// lägger in reglernas siffror i tabellerna i data.js, så att resten av spelet läser dem som vanligt
export function anvand(regel){
  const n = regel === 2 ? NY : {};
  for(const t of TABELL) D[t].forEach((r, i) => { r.pris = n[t]?.[i] ?? GAMLA[t][i]; });
  D.BANA_B.pris = n.banaB ?? GAMLA.banaB;
  for(const k in D.STATIONER) D.STATIONER[k].pris = n.stn?.[k] ?? GAMLA.stn[k];
  for(const k in D.PERSONAL) D.PERSONAL[k].pris = n.pers?.[k] ?? GAMLA.pers[k];
  for(const k in D.PYNTDATA){ D.PYNTDATA[k].pris = n.pynt?.[k] ?? GAMLA.pynt[k]; D.PYNTDATA[k].niva = n.niva?.[k] ?? GAMLA.pyntNiva[k]; }
  D.DAGKORT.forEach((k, i) => { const b = n.gava?.[i] ?? GAMLA.gava[i]; if(b) k.b = b; });
  for(const u of D.UPPDRAG) u.b = n.uppdrag?.[u.t] ?? GAMLA.uppdrag[u.t];
  D.NIVAER.forEach((x, i) => { if(x) x.mal = n.avg?.[i] ? [...GAMLA.mal[i].filter(m => m.t !== 'res'), { t: 'avg', n: n.avg[i] }] : GAMLA.mal[i]; });
}
