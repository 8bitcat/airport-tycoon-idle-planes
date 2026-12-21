// Notiser: lokala påminnelser som planeras när appen går i bakgrunden, och pushkoden till vår server
// (airport.8bitcat.io: kompispush och kom tillbaka-push efter 3/7/14 dagar). Högst två lokala per dag,
// aldrig 21–08, inget efter 14 dagar. ?testnotis=1 låtsas att notiser finns (proven).
import { T, SPRAK } from './i18n.js';
import { NYCKEL } from './config.js';
import { vanner } from './vanner.js';
export { vanner };

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const ios = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plugin = (n) => { try { return ios() ? window.Capacitor.Plugins?.[n] || null : null; } catch { return null; } };
const st = () => window.stats8 || null;
const h = (n, f) => { try { st()?.h(n, f); } catch { /* inget */ } };
const DYGN = 864e5;
const LOK = () => plugin('LocalNotifications') || (Q.has('testnotis') ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PUSH = () => plugin('PushNotifications');

const NK = NYCKEL + '.notis';
const N = (() => { const d = { fragad: false, av: false, token: '', timme: 18 }; try { Object.assign(d, JSON.parse(localStorage.getItem(NK) || '{}')); } catch { /* inget */ } return d; })();
const minns = () => { try { localStorage.setItem(NK, JSON.stringify(N)); } catch { /* inget */ } };
const ID = { kassa: 711, charter: 712, ko: 713, gava: 714, tre: 715, sju: 716 };

let lage = () => ({}), info = () => ({});
const dagKl = (d, t, m = 0) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(t, m, 0, 0); return x.getTime(); };
const vaken = (ms) => { const x = new Date(ms); if(x.getHours() >= 21){ x.setDate(x.getDate() + 1); x.setHours(9, 0, 0, 0); } else if(x.getHours() < 8) x.setHours(9, 0, 0, 0); return x.getTime(); };
// lage() → { kassaFull: ms|null, flygplats, belopp, stad }
export function planera(nu = Date.now()){
  const s = lage(), t = Math.min(20, Math.max(9, N.timme | 0)), ut = [];
  if(s.kassaFull && s.kassaFull > nu + 30 * 60e3) ut.push({ id: ID.kassa, p: 0, t: s.kassaFull, text: T(['The jumbo jet to {0} has landed. Your coins are waiting at {1}!', 'Jumbojeten till {0} har landat. Mynten väntar på {1}!'], s.stad, s.flygplats) });
  ut.push({ id: ID.charter, p: 1, t: dagKl(1, t, 5), text: T(['Today\'s charter plane is on its way with rare travellers. Is a gate free?', 'Dagens charterplan är på väg med sällsynta resenärer. Finns en ledig gate?']) });
  ut.push({ id: ID.gava, p: 2, t: dagKl(2, t, 5), text: T(['A gift from the control tower is waiting for you.', 'En gåva från flygledartornet väntar på dig.']) });
  const serverSkoter = !!(N.token && !N.av);
  if(!serverSkoter){
    ut.push({ id: ID.ko, p: 2, t: dagKl(3, t, 10), text: T(['The queue at security is growing. Open another lane?', 'Kön i säkerhetskontrollen växer. Öppna en kontroll till?']) });
    ut.push({ id: ID.sju, p: 2, t: dagKl(7, t, 10), text: T(['New routes are waiting on the world map. Where will {0} fly next?', 'Nya rutter väntar på världskartan. Vart flyger {0} härnäst?'], s.flygplats) });
  }
  const perDag = {}, valda = [];
  for(const n of ut.sort((a, b) => a.p - b.p)){ n.t = vaken(n.t); const d = new Date(n.t).toDateString(); if((perDag[d] | 0) < 2){ perDag[d] = (perDag[d] | 0) + 1; valda.push(n); } }
  return valda.filter(n => n.t > nu && n.t < nu + 14 * DYGN).sort((a, b) => a.t - b.t);
}
async function farVisa(){ const l = LOK(); if(!l) return false; try { return (await l.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function rensa(){ const l = LOK(); if(!l?.cancel) return; try { await l.cancel({ notifications: Object.values(ID).map(id => ({ id })) }); } catch { /* inget */ } }
async function lagg(){
  const l = LOK(); if(!l?.schedule || N.av || !(await farVisa())) return;
  try { await rensa(); const p = planera(); if(p.length) await l.schedule({ notifications: p.map(n => ({ id: n.id, title: 'Airport Tycoon', body: n.text, schedule: { at: new Date(n.t), allowWhileIdle: true } })) }); }
  catch(e){ console.warn('notiser', e?.message || e); }
}
let rapporterat = '';
export function tillServern(){
  try {
    const i = info() || {};
    vanner.reg({ sprak: SPRAK, token: N.token && !N.av ? N.token : null, rang: i.niva | 0, streak: i.svit | 0 }).then(() => {
      if(i.idag > 0){ const d = new Date(), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if(rapporterat !== dag + i.idag){ rapporterat = dag + i.idag; vanner.rapportera({ dag, stjarnor: Math.min(99, i.idag), streak: i.svit | 0, rang: i.niva | 0 }); } }
    }).catch(() => {});
  } catch { /* inget nät */ }
}
async function pushReg(){ const p = PUSH(); if(!p) return; try { if((await p.checkPermissions())?.receive === 'prompt') await p.requestPermissions(); if((await p.checkPermissions())?.receive === 'granted') await p.register(); } catch { /* inget */ } }
export const kanFraga = () => !N.fragad && !!LOK();
export async function fraga(){
  if(N.fragad) return; N.fragad = true; minns();
  const l = LOK(); if(!l) return;
  try { if((await l.checkPermissions())?.display === 'prompt'){ const r = await l.requestPermissions(); h(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* inget */ }
  pushReg();
}
export function avsta(){ N.fragad = true; N.av = true; minns(); h('notis_nej'); }
export const notiserPa = () => N.fragad && !N.av;
export function sattNotiser(pa){ N.av = !pa; minns(); if(pa){ if(N.fragad) pushReg(); else fraga(); } else rensa(); tillServern(); }
export function startaNotiser(o){
  lage = o.lage; info = o.info || info;
  N.timme = new Date().getHours(); minns();
  const l = LOK(), p = PUSH();
  l?.addListener?.('localNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
  if(p?.addListener){
    p.addListener('registration', (t) => { if(t?.value){ N.token = t.value; minns(); tillServern(); } });
    p.addListener('pushNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
    if(N.fragad && !N.av) pushReg();
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) lagg(); else { rensa(); tillServern(); } });
  rensa(); tillServern();
}
