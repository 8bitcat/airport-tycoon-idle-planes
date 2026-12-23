// Nyheterna efter 1.0 (röntgen, nya flygplatser, väskan som trillar, natt och väder, VIP, händelsen, hangaren, delningsbilden,
// Första klass-rutan vid ny nivå och Färgpaketet) går via Apples granskning, inte som självuppdatering. I den app som
// granskades som 1.0 (bygge 1) är de därför dolda; från nästa app-version och på webben syns de. ?skal=1.0 provar det dolda läget.
const LAGER = 'idleplanes.skal';
const app = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.App || null : undefined; } catch { return undefined; } };
let pa = app() === undefined;
if(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('skal') === '1.0') pa = false;
else if(!pa){
  try { pa = localStorage.getItem(LAGER) === 'nytt'; } catch { /* inget lager */ }   // svaret från förra starten, så att menyn inte hoppar
  app()?.getInfo?.().then(i => { pa = !(i.version === '1.0' && String(i.build) === '1'); try { localStorage.setItem(LAGER, pa ? 'nytt' : '1.0'); } catch { /* fullt */ } }).catch(() => {});
}
export const nyheter = () => pa;
export const farg10 = (f) => pa || !(f.handelse || f.kop === 'fargpaket');   // färgerna som finns i 1.0
