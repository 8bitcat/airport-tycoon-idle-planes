// Ljudet i flygplatsen. Musiken och effekterna i audio/ är gjorda med den lokala AI:n (tools/ljud/: ACE-Step och
// Stable Audio Open). WebAudio spelar dem. Innan en fil har laddats hörs en kort ton, så att tryck alltid låter.
// Obs: Capacitor svarar status 0 på lokala filer, därför godtas både ok och 0.
import { NYCKEL, AI_LJUD } from './config.js';

const LAGER = NYCKEL + '.ljud';
const val = (() => { const v = { musik: true, effekter: true }; try { Object.assign(v, JSON.parse(localStorage.getItem(LAGER) || '{}')); } catch { /* inget */ } return v; })();
let ctx = null, lista = null, musikVol = null, effVol = null, nuSpelas = null, villHa = null;
const klara = {}, pa_vag = {};
const VOL_M = 0.4, VOL_E = 0.85;

function las(typ, namn){
  const id = typ + ':' + namn;
  if(id in klara) return klara[id];
  if(!pa_vag[id] && lista && lista[typ] && lista[typ][namn]){
    pa_vag[id] = fetch('audio/' + lista[typ][namn])
      .then(r => { if(!r.ok && r.status !== 0) throw new Error(r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((ja, nej) => ctx.decodeAudioData(ab, ja, nej)))
      .then(b => { klara[id] = b; if(typ === 'music' && villHa === namn) spelaMusik(namn, true); })
      .catch(() => { klara[id] = null; });
  }
  return null;
}
export function vakna(){
  if(ctx){ if(ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; return; }
  musikVol = ctx.createGain(); musikVol.gain.value = val.musik ? VOL_M : 0; musikVol.connect(ctx.destination);
  effVol = ctx.createGain(); effVol.gain.value = val.effekter ? VOL_E : 0; effVol.connect(ctx.destination);
  if(AI_LJUD) fetch('audio/manifest.json').then(r => (r.ok || r.status === 0) ? r.json() : {}).catch(() => ({})).then(m => {
    lista = m || {}; Object.keys(lista.sfx || {}).forEach(n => las('sfx', n)); if(villHa) spelaMusik(villHa, true); });
}
// reservtoner: [startfrekvens, slutfrekvens, längd, vågform]
const TON = { landa: [180, 90, 0.5, 'sawtooth'], lyft: [90, 260, 0.6, 'sawtooth'], tanka: [300, 180, 0.2, 'sine'], dingdong: [988, 784, 0.45, 'triangle'],
  vaska: [140, 150, 0.15, 'square'], stampel: [220, 120, 0.06, 'square'], skanner: [1320, 1320, 0.1, 'square'], hjarta: [880, 1175, 0.14, 'sine'],
  oj: [392, 196, 0.18, 'sine'], bygg: [260, 180, 0.1, 'square'], mynt: [1250, 1900, 0.08, 'square'], kassa: [880, 1560, 0.16, 'square'],
  kop: [784, 1175, 0.14, 'triangle'], gava: [660, 1320, 0.3, 'triangle'], klick: [620, 620, 0.025, 'square'], fanfar: [523, 1046, 0.55, 'triangle'] };
const senast = {};
export function spela(namn){
  if(!ctx || !val.effekter) return;
  const t = ctx.currentTime; if(t - (senast[namn] || -1) < 0.05) return; senast[namn] = t;
  const b = las('sfx', namn);
  if(b){ const k = ctx.createBufferSource(); k.buffer = b; k.playbackRate.value = 0.95 + Math.random() * 0.1; k.connect(effVol); k.start(); return; }
  const s = TON[namn]; if(!s) return;
  const o = ctx.createOscillator(), v = ctx.createGain();
  o.type = s[3]; o.frequency.setValueAtTime(s[0], t); o.frequency.exponentialRampToValueAtTime(s[1], t + s[2]);
  v.gain.setValueAtTime(0.05, t); v.gain.exponentialRampToValueAtTime(0.0008, t + s[2]);
  o.connect(v); v.connect(effVol); o.start(t); o.stop(t + s[2] + 0.03);
}
export function spelaMusik(namn, igen = false){
  if(villHa === namn && nuSpelas && !igen) return;
  villHa = namn; if(!ctx) return;
  const b = las('music', namn); if(!b || nuSpelas?.namn === namn) return;
  const t = ctx.currentTime;
  if(nuSpelas){ const gammal = nuSpelas; gammal.v.gain.linearRampToValueAtTime(0, t + 0.8); setTimeout(() => { try { gammal.k.stop(); } catch { /* inget */ } }, 1000); }
  const k = ctx.createBufferSource(), v = ctx.createGain(); k.buffer = b; k.loop = true; k.connect(v); v.connect(musikVol);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 1.2); k.start(); nuSpelas = { namn, k, v };
}
export const ljudVal = () => val;
export function sattLjud(typ, pa){
  val[typ] = !!pa; try { localStorage.setItem(LAGER, JSON.stringify(val)); } catch { /* inget */ }
  if(typ === 'musik' && musikVol) musikVol.gain.value = pa ? VOL_M : 0;
  if(typ === 'effekter' && effVol) effVol.gain.value = pa ? VOL_E : 0;
}
document.addEventListener('visibilitychange', () => { if(!ctx) return; (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
