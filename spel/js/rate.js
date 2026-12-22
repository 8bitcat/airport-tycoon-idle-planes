// Betygsfrågan (Apples egen ruta, bara i glada ögonblick), «Fler spel från 8bitcat», delning och länkar.
import { T, SPRAK } from './i18n.js';
import { APP_STORE_ID, BUNDLE, STATS_APP, WEB, NYCKEL, APPNAMN } from './config.js';

const DYGN = 864e5;
const ios = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plugin = (n) => { try { return ios() ? window.Capacitor.Plugins?.[n] || null : null; } catch { return null; } };
const st = () => window.stats8 || null;

// ---- betyget: minst 3 speldagar eller 3 glada ögonblick, högst var 120:e dag, aldrig från en knapp ----
const BK = NYCKEL + '.betyg';
export function gladStund(varfor, speldagar){
  let b = {}; try { b = JSON.parse(localStorage.getItem(BK) || '{}') || {}; } catch { /* inget */ }
  b.antal = (b.antal | 0) + 1;
  const ruta = plugin('InAppReview') || window.__betygTest;
  const fraga = !!ruta?.requestReview && (speldagar >= 3 || b.antal >= 3) && !(b.sist && Date.now() - b.sist < 120 * DYGN);
  if(fraga){
    b.sist = Date.now(); b.varfor = String(varfor).slice(0, 16);
    try { st()?.betyg('visad'); } catch { /* inget */ }
    try { st()?.h('betyg_fragad', { plats: b.varfor }); } catch { /* inget */ }
    setTimeout(() => { try { ruta.requestReview()?.catch?.(() => {}); } catch { /* inget */ } }, 1600);
  }
  try { localStorage.setItem(BK, JSON.stringify(b)); } catch { /* inget */ }
  return fraga;
}
export function betygLank(){ try { st()?.betyg('knapp'); } catch { /* inget */ } oppna(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); }

// ---- länkar ----
export function oppna(url){ try { window.open(url, '_blank'); } catch { /* inget */ } }
export const integritetUrl = () => WEB + 'spel/privacy.html';

// ---- Fler spel: listan kommer från appar.8bitcat.io; den här är bara reserv utan nät ----
const RESERV = [
  ['6818844405', 'Pixelcity: Life Sim', 'Pixelcity: Familj & husdjur'],
  ['6846571385', 'Cafe Tycoon', 'Cafe Tycoon'],
  ['6843474604', 'Moon Dust Inc', 'Moon Dust Inc'],
  ['6839119728', 'Smartphone Empire: Tycoon', 'Mobilfabriken: Tycoon'],
  ['6840295031', 'Imperium: Laws & Nations', 'Imperium: Lagar & Nationer'],
  ['6844266864', 'Add & Conquer', 'Add & Conquer'],
  ['6849155141', 'Museum Tycoon: Dino Bones', 'Museum Tycoon: Dino Bones'],
].filter(r => r[0] !== APP_STORE_ID);
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${STATS_APP}-flerspel&mt=8`;
let fran_servern = null, hamtar = false;
export function andraSpel(){
  if(!fran_servern && !hamtar && window.flerspel8){
    hamtar = true;
    window.flerspel8.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: RESERV.map(r => ({ id: r[0], bundle: '', namn: SPRAK === 'sv' ? r[2] : r[1], ikon: '', url: butiksLank(r[0]) })) })
      .then(l => { if(Array.isArray(l) && l.length) fran_servern = l.filter(a => a.id !== APP_STORE_ID && a.bundle !== BUNDLE); })
      .catch(() => {}).finally(() => { hamtar = false; });
  }
  return fran_servern || RESERV.map(r => ({ id: r[0], namn: SPRAK === 'sv' ? r[2] : r[1], ikon: '', url: butiksLank(r[0]) }));
}
const ikoner = {};
export function spelIkon(a, px = 40){
  if(a.id in ikoner) return ikoner[a.id];
  ikoner[a.id] = null; if(!a.ikon) return (ikoner[a.id] = false);
  const im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, px, px); ikoner[a.id] = c; };
  im.onerror = () => { ikoner[a.id] = false; };
  im.src = a.ikon; return null;
}
export function oppnaSpel(a){
  try { st()?.flerSpel(String(a.namn || a.id).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30)); } catch { /* inget */ }
  oppna(a.url || butiksLank(a.id));
}
// dela bilden av flygplatsen (s8): filen om telefonen kan dela filer, annars texten med länken som «Bjud in en vän»
export async function delaBild(fil, text){
  const url = `https://apps.apple.com/app/id${APP_STORE_ID}`;
  try {
    if(fil && navigator.canShare?.({ files: [fil] })){ await navigator.share({ files: [fil], text: `${text} ${url}` }); return 'delad'; }
  } catch(e){ if(/cancel|abort/i.test(String(e?.message || e?.name))) return 'avbruten'; }
  return window.flerspel8 ? window.flerspel8.dela({ id: APP_STORE_ID, titel: APPNAMN, text }) : 'avbruten';
}
export function dela(){
  const text = T(['Build a tiny grass strip into a world airport with me in Airport Tycoon: Idle Planes!', 'Bygg en liten gräsbana till en världsflygplats med mig i Airport Tycoon: Idle Planes!']);
  return window.flerspel8 ? window.flerspel8.dela({ id: APP_STORE_ID, titel: APPNAMN, text }) : Promise.resolve('avbruten');
}
