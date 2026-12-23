// Köpen i App Store (StoreKit 2 via @capgo/native-purchases). Id i App Store Connect: <bundle>.<nyckel>
// (asc/asc-iap.mjs skapar dem). once = engångsköp som går att återställa, annars förbrukas köpet.
// I webbläsaren svarar kop() 'web'. ?testkop=1 låtsas att köpet gick igenom (proven).
import { BUNDLE } from './config.js';

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const ios = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const NP = () => { try { return ios() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
const st = () => window.stats8 || null;

export const PRODUKTER = {
  helabolaget: { usd: '$24.99', kr: 249, once: true, ikon: 'krona', namn: ['The Whole Airline', 'Hela flygbolaget'],
    text: ['First Class and Night Flights, all airline colours and 8,000 tickets.', 'Första klass och Nattflyg, alla flygbolagsfärger och 8 000 biljetter.'], marke: ['Everything', 'Allt'] },
  forstaklass: { usd: '$4.99', kr: 49, once: true, ikon: 'stol', namn: ['First Class', 'Första klass'],
    text: ['Double ticket income, forever.', 'Dubbla biljettintäkter, för alltid.'] },
  nattflyg: { usd: '$5.99', kr: 59, once: true, ikon: 'mane', namn: ['Night Flights', 'Nattflyg'],
    text: ['Flights keep earning for 24 hours while you are away, instead of 8.', 'Flygen tjänar i 24 timmar medan du är borta, i stället för 8.'] },
  startpaket: { usd: '$1.99', kr: 19, once: true, ikon: 'plan', namn: ['Starter Pack', 'Startpaketet'],
    text: ['An extra propeller plane, 500 tickets and the red airline colour.', 'Ett extra propellerplan, 500 biljetter och den röda flygbolagsfärgen.'], marke: ['72 h', '72 h'] },
  fargpaket: { usd: '$1.99', kr: 19, once: true, ikon: 'plan', namn: ['Livery Pack', 'Färgpaketet'],
    text: ['Three new airline colours: Midnight, Cherry pink and Copper.', 'Tre nya flygbolagsfärger: Midnatt, Körsbärsrosa och Koppar.'] },
  biljettbunt: { usd: '$9.99', kr: 99, ikon: 'bunt', namn: ['Ticket Bundle', 'Biljettbunt'],
    text: ['5,000 tickets to finish buildings and open routes faster.', '5 000 biljetter för att bygga klart och öppna rutter fortare.'], marke: ['Best value', 'Bäst värde'] },
  biljettficka: { usd: '$0.99', kr: 10, ikon: 'biljett', namn: ['Ticket Pocket', 'Biljettficka'],
    text: ['300 tickets.', '300 biljetter.'] },
};
const FORLED = BUNDLE + '.';
const LATSAS = Q.has('testkop');
export const kanKopa = () => !!NP() || LATSAS;
const priser = {};
export const pris = (k) => priser[k] || (NP() ? '...' : PRODUKTER[k].usd);   // kopkollen: inget pris förrän App Store har svarat

let ge = () => false, sett = () => false, minns = () => {}, ager = () => false;
export function kopplaKop(o){ ge = o.ge; sett = o.sett; minns = o.minns; ager = o.ager; }

function boka(tx){
  const id = String(tx?.productIdentifier || '');
  if(!id.startsWith(FORLED) || tx.revocationDate) return null;
  const k = id.slice(FORLED.length); if(!PRODUKTER[k]) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if(tid && sett(tid)) return null;
  const gick = ge(k); if(tid) minns(tid);
  return gick ? k : null;
}
let pagar = false;
// svar: 'ok' | 'avbrutet' | 'vantar' | 'fel' | 'web' | 'agt'
export async function kop(k, plats){
  const p = PRODUKTER[k]; if(!p) return 'fel';
  if(p.once && ager(k)) return 'agt';
  try { st()?.kopStart(k, plats); } catch { /* inget */ }
  const np = NP();
  if(!np){ if(LATSAS){ ge(k); try { st()?.kop(k, p.kr, 'SEK', plats); } catch { /* inget */ } return 'ok'; } return 'web'; }
  pagar = true;
  try {
    const tx = await np.purchaseProduct({ productIdentifier: FORLED + k, productType: 'inapp', quantity: 1, isConsumable: !p.once });
    if(!boka(tx) && !tx?.transactionId) ge(k);
    const ps = String(pris(k));
    try { st()?.kop(k, parseFloat(ps.replace(/[^0-9.,]/g, '').replace(',', '.')) || p.kr, ps.replace(/[0-9.,\s]/g, '').slice(0, 3) || 'USD', plats); } catch { /* inget */ }
    return 'ok';
  } catch(e){
    const m = String(e?.message || e || '');
    const svar = /pending|deferred/i.test(m) ? 'vantar' : /cancel/i.test(m) ? 'avbrutet' : 'fel';
    try { if(svar === 'avbrutet') st()?.kopAvbrutet(k, plats, 'avbrot'); else if(svar === 'vantar') st()?.kopVantar(k, plats); else st()?.kopFel(k, plats, m.slice(0, 80)); } catch { /* inget */ }
    return svar;
  } finally { pagar = false; }
}
// antal engångsköp som kom tillbaka, eller 'web' / 'fel'
export async function aterstall(tyst = false){
  const np = NP(); if(!np) return LATSAS ? 0 : 'web';
  try {
    if(!tyst){ await np.restorePurchases(); try { st()?.aterstall(); } catch { /* inget */ } }
    const r = await np.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0; for(const tx of r?.purchases || []) if(boka(tx)) n++;
    return n;
  } catch { return 'fel'; }
}
export function startaKop(nyhet){
  const np = NP(); if(!np) return;
  try { np.addListener?.('transactionUpdated', (tx) => { const k = boka(tx); if(k){ if(!pagar) try { st()?.h('kop'); } catch { /* inget */ } nyhet?.(k); } }); } catch { /* inget */ }
  np.getProducts({ productIdentifiers: Object.keys(PRODUKTER).map(k => FORLED + k), productType: 'inapp', vantaTills: true }).then((r) => {
    for(const pr of r?.products || []){ const k = String(pr.identifier || pr.productIdentifier || '').slice(FORLED.length);
      if(PRODUKTER[k] && pr.priceString) priser[k] = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); }
    nyhet?.(null);
  }).catch(() => {});
  setTimeout(() => aterstall(true).then(n => { if(n > 0) nyhet?.(null); }).catch(() => {}), 3000);
}
