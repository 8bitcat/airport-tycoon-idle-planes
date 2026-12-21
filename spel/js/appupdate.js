// Självuppdatering med @capgo/capacitor-updater i manuellt läge: version.json på Pages säger vilken spelversion
// som gäller. Ett nyare paket hämtas i bakgrunden och används vid nästa start.
import { VERSION, WEB } from './config.js';

const ios = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const U = () => { try { return ios() ? window.Capacitor.Plugins?.CapacitorUpdater || null : null; } catch { return null; } };
const storre = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for(let i = 0; i < 3; i++){ const d = (x[i] || 0) - (y[i] || 0); if(d) return d > 0; } return false; };
let soker = false;
async function sok(){
  const u = U(); if(!u || soker) return; soker = true;
  try {
    const r = await fetch(WEB + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if(!r.ok) return;
    const v = await r.json();
    if(!v.version || !v.zip || !/^[0-9a-f]{64}$/.test(v.sha256 || '') || !storre(v.version, VERSION)) return;
    const har = ((await u.list())?.bundles || []).find(b => b.version === v.version && b.status !== 'error');
    const paket = har || await u.download({ url: WEB + v.zip, version: v.version, checksum: v.sha256 });
    if(paket?.id) await u.next({ id: paket.id });
  } catch(e){ console.warn('uppdatering', e?.message || e); } finally { soker = false; }
}
export function startaUppdatering(){
  const u = U(); if(!u) return;
  try { u.notifyAppReady(); } catch { /* inget */ }
  setTimeout(sok, 4000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) sok(); });
}
