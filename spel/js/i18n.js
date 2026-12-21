// Språket i flygplatsen. Varje text i koden skrivs som ett par: T(['English', 'Svenska'], ...arg).
// Övriga 13 språk: js/i18n/<kod>.js exporterar { "English": "översättning" }. Saknas en rad visas engelskan.
// ?lang=xx väljer språk för prov och skärmbilder. Byte av språk sparas och laddar om sidan.
import { NYCKEL } from './config.js';

export const SPRAKEN = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'],
  ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'], ['fi', 'Suomi'], ['pl', 'Polski'],
  ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'],
];
const KODER = new Set(SPRAKEN.map(s => s[0]));
const SPARAD = NYCKEL + '.sprak';

function forstaVal(){
  const ur = (v) => { const b = String(v || '').toLowerCase().split(/[-_]/)[0]; const m = { no: 'nb', nn: 'nb', in: 'id' }[b] || b; return KODER.has(m) ? m : null; };
  try { const q = ur(new URL(location.href).searchParams.get('lang')); if(q) return q; } catch { /* inget */ }
  try { const s = ur(localStorage.getItem(SPARAD)); if(s) return s; } catch { /* inget */ }
  const lista = (typeof navigator === 'object' && (navigator.languages || [navigator.language])) || [];
  for(const l of lista){ const k = ur(l); if(k) return k; }
  return 'en';
}
export const SPRAK = typeof window === 'object' ? forstaVal() : 'en';

let ordbok = {};
if(SPRAK !== 'en' && SPRAK !== 'sv'){
  try { ordbok = (await import(`./i18n/${SPRAK}.js`)).default || {}; } catch(e){ console.warn('saknar språkfil', SPRAK); }
}

export function T(par, ...arg){
  let ut;
  if(!Array.isArray(par)) ut = String(par ?? '');
  else if(SPRAK === 'sv') ut = par[1];
  else if(SPRAK === 'en') ut = par[0];
  else ut = ordbok[par[0]] ?? par[0];
  for(let i = 0; i < arg.length; i++) ut = ut.replaceAll('{' + i + '}', String(arg[i]));
  return ut;
}
export const sprakNamn = (k = SPRAK) => (SPRAKEN.find(s => s[0] === k) || SPRAKEN[0])[1];
export function bytSprak(k){
  if(!KODER.has(k) || k === SPRAK) return;
  try { localStorage.setItem(SPARAD, k); } catch { /* inget */ }
  const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
}
// ett namn inne i en mening: små bokstäver, utom på tyska
export const liten = (s) => SPRAK === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1);
