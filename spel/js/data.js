// Flygplatsens regler i siffror: tio nivåer, fem plantyper, stationerna, personalen, pynten och rutterna.
// Alla texter är par [engelska, svenska]. Priserna är i mynt om inget annat står.

// ---------- planen ----------
// pax = platser, figurer = hur många små resenärer som syns per plan, biljett = mynt per plats,
// flyg = sekunder borta på en tur, bana = lägsta banans nivå som planet kan starta från
export const PLAN = [
  { id: 'mas', namn: ['Gull', 'Mås'], typ: ['propeller plane', 'propellerplan'], pax: 6, figurer: 6, biljett: 8, flyg: 14, bana: 0, niva: 1, pris: 0 },
  { id: 'tarna', namn: ['Tern', 'Tärna'], typ: ['twin-prop plane', 'tvåmotorigt propellerplan'], pax: 12, figurer: 6, biljett: 12, flyg: 18, bana: 1, niva: 3, pris: 1800 },
  { id: 'svala', namn: ['Swallow', 'Svala'], typ: ['jet plane', 'jetplan'], pax: 30, figurer: 6, biljett: 18, flyg: 22, bana: 2, niva: 5, pris: 26000 },
  { id: 'trana', namn: ['Crane', 'Trana'], typ: ['big jet', 'stort jetplan'], pax: 60, figurer: 6, biljett: 28, flyg: 28, bana: 2, niva: 7, pris: 380000 },
  { id: 'albatross', namn: ['Albatross', 'Albatross'], typ: ['jumbo jet', 'jumbojet'], pax: 120, figurer: 6, biljett: 44, flyg: 36, bana: 3, niva: 9, pris: 4500000 },
];

// ---------- nivåerna ----------
// mål: avg = avgångar, res = resenärer, rutt = öppna rutten, disk/kontroll = antal, gate = antal gater,
// station = byggd station (nivå n), bana = banans nivå, banaB = bana 2, plan = minst a plan av klass k eller större
export const NIVAER = [
  null,
  { namn: ['Grass Strip', 'Gräsbanan'], mal: [{ t: 'avg', n: 3 }, { t: 'disk', n: 2 }, { t: 'rutt', id: 'solvik' }] },
  { namn: ['Flying Club', 'Flygklubben'], mal: [{ t: 'kontroll', n: 1 }, { t: 'gate', n: 2 }, { t: 'station', id: 'cafe', n: 1 }, { t: 'rutt', id: 'norrhamn' }] },
  { namn: ['Village Airfield', 'Byflygfältet'], mal: [{ t: 'station', id: 'bagage', n: 1 }, { t: 'bana', n: 1 }, { t: 'plan', k: 1, a: 1 }, { t: 'res', n: 150 }] },
  { namn: ['Regional Airport', 'Regionala flygplatsen'], mal: [{ t: 'station', id: 'taxfree', n: 1 }, { t: 'gate', n: 3 }, { t: 'kontroll', n: 2 }, { t: 'rutt', id: 'lovo' }] },
  { namn: ['Coastal Airport', 'Kustflygplatsen'], mal: [{ t: 'bana', n: 2 }, { t: 'plan', k: 2, a: 1 }, { t: 'disk', n: 4 }, { t: 'rutt', id: 'palmvik' }] },
  { namn: ['National Airport', 'Nationella flygplatsen'], mal: [{ t: 'station', id: 'restaurang', n: 1 }, { t: 'gate', n: 4 }, { t: 'rutt', id: 'bergstad' }, { t: 'avg', n: 250 }] },
  { namn: ['International Airport', 'Internationella flygplatsen'], mal: [{ t: 'banaB' }, { t: 'plan', k: 3, a: 1 }, { t: 'kontroll', n: 3 }, { t: 'rutt', id: 'isfjord' }] },
  { namn: ['Continental Hub', 'Kontinentala navet'], mal: [{ t: 'station', id: 'lounge', n: 1 }, { t: 'gate', n: 5 }, { t: 'rutt', id: 'korallon' }, { t: 'plan', k: 2, a: 4 }] },
  { namn: ['Great Airport', 'Storflygplatsen'], mal: [{ t: 'bana', n: 3 }, { t: 'plan', k: 4, a: 1 }, { t: 'rutt', id: 'okenport' }, { t: 'res', n: 60000 }] },
  { namn: ['World Airport', 'Världsflygplatsen'], mal: [{ t: 'gate', n: 6 }, { t: 'rutt', id: 'fjarranstad' }, { t: 'plan', k: 4, a: 3 }] },
];
export const MAXNIVA = 10;
// Flygplatserna efter nivå 10 (rapporten s2): man börjar om och alla biljetter ger +50 % per flygplats man klarat
export const FLYGPLATSER = [
  { id: 'masholmen', namn: ['Gull Island Airport', 'Måsholmens flygplats'], mark: 'gras' },
  { id: 'snofjall', namn: ['Snowpeak Airport', 'Snöfjällets flygplats'], mark: 'sno' },
  { id: 'okenvik', namn: ['Dune Bay Airport', 'Ökenvikens flygplats'], mark: 'sand' },
  { id: 'palmon', namn: ['Palm Isle Airport', 'Palmöns flygplats'], mark: 'o' }];
export const FP_BONUS = 0.5;

// ---------- byggen ----------
// gater: nivå som krävs och pris (gate A finns från början, med ett Mås-plan)
export const GATER = [{ niva: 1, pris: 0 }, { niva: 2, pris: 400 }, { niva: 4, pris: 5000 }, { niva: 6, pris: 70000 }, { niva: 8, pris: 900000 }, { niva: 10, pris: 9000000 }];
export const DISKAR = [{ niva: 1, pris: 0 }, { niva: 1, pris: 30 }, { niva: 3, pris: 1500 }, { niva: 5, pris: 20000 }];
export const KONTROLLER = [{ niva: 2, pris: 300 }, { niva: 4, pris: 7000 }, { niva: 7, pris: 450000 }];
export const BANA = [   // banans nivåer (bana 1)
  { namn: ['Grass strip', 'Gräsbana'], niva: 1, pris: 0 },
  { namn: ['Asphalt runway', 'Asfaltbana'], niva: 3, pris: 1500 },
  { namn: ['Long runway', 'Lång bana'], niva: 5, pris: 24000 },
  { namn: ['Jumbo runway', 'Jumbobana'], niva: 9, pris: 3500000 },
];
export const BANA_B = { namn: ['Second runway', 'Bana 2'], niva: 7, pris: 300000 };
// stationer med nivåer: bonus per nivå
export const STATIONER = {
  cafe: { niva: 2, pris: [250, 900, 4000, 20000, 120000], ikon: 'kaffe', namn: ['Café', 'Kafé'], text: ['Travellers buy coffee while they wait: +{0} coins each.', 'Resenärerna köper kaffe medan de väntar: +{0} mynt var.'], per: 3 },
  bagage: { niva: 3, pris: [1800, 6000, 30000, 200000, 1500000], ikon: 'bagage', namn: ['Baggage hall', 'Bagagehallen'], text: ['Faster belt and baggage cart: the bags reach the planes {0}% sooner.', 'Snabbare band och bagagevagn: väskorna når planen {0} % fortare.'], per: 15 },
  taxfree: { niva: 4, pris: [3200, 15000, 80000, 500000, 3000000], ikon: 'taxfree', namn: ['Duty free', 'Taxfree'], text: ['Travellers shop before boarding: +{0} coins each.', 'Resenärerna handlar före ombordstigningen: +{0} mynt var.'], per: 12 },
  restaurang: { niva: 6, pris: [45000, 200000, 1000000, 5000000, 25000000], ikon: 'restaurang', namn: ['Restaurant', 'Restaurang'], text: ['A meal before take-off: +{0} coins each.', 'En måltid före avgång: +{0} mynt var.'], per: 60 },
  lounge: { niva: 8, pris: [500000, 2500000, 12000000, 60000000, 300000000], ikon: 'lounge', namn: ['First class lounge', 'Första klass-lounge'], text: ['All tickets cost {0}% more.', 'Alla biljetter kostar {0} % mer.'], per: 10 },
};
// pynt som ställs ut i loungen (sex platser); bonus = högre biljettpris i procent
export const PYNTDATA = {
  bank: { niva: 1, pris: 40, bonus: 2, namn: ['Bench', 'Bänk'] },
  vaxt: { niva: 2, pris: 180, bonus: 3, namn: ['Potted plant', 'Krukväxt'] },
  tavla: { niva: 3, pris: 1500, bonus: 5, namn: ['Departure board', 'Avgångstavla'] },
  fontan: { niva: 5, pris: 30000, bonus: 8, namn: ['Fountain', 'Fontän'] },
  modell: { niva: 7, pris: 400000, bonus: 12, namn: ['Plane model', 'Flygplansmodell'] },
};

// ---------- personalen (nivå 0 = ingen) ----------
export const PERSONAL = {
  incheckare: { niva: 1, pris: [0, 60, 800, 10000, 140000], ikon: 'disk', namn: ['Check-in staff', 'Incheckare'],
    text: ['Faster check-in at every desk.', 'Snabbare incheckning vid varje disk.'] },
  markpersonal: { niva: 1, pris: [0, 120, 1600, 22000, 280000], ikon: 'tanka', namn: ['Ground crew', 'Markpersonal'],
    text: ['Refuel the planes by themselves and drive the bags out faster.', 'Tankar planen själva och kör ut väskorna fortare.'] },
  vakter: { niva: 2, pris: [0, 500, 9000, 120000, 1400000], ikon: 'skanner', namn: ['Security staff', 'Säkerhetsvakter'],
    text: ['Faster security check.', 'Snabbare säkerhetskontroll.'] },
  vardinnor: { niva: 2, pris: [0, 900, 16000, 320000], ikon: 'stol', namn: ['Cabin crew', 'Kabinpersonal'],
    text: ['Faster boarding and +8% on every ticket per level.', 'Snabbare ombordstigning och +8 % på varje biljett per nivå.'] },
  piloter: { niva: 3, pris: [0, 2500, 45000, 950000], ikon: 'plan', namn: ['Pilots', 'Piloter'],
    text: ['Shorter flights: the planes are back 15% sooner per level.', 'Kortare flygningar: planen är tillbaka 15 % fortare per nivå.'] },
};
export const INCHECK_TAKT = [4.0, 3.2, 2.5, 1.8, 1.3];   // sekunder per resenär och disk (nivå 0 = den första incheckaren vid varje disk)
export const KONTROLL_TID = [3.0, 2.4, 1.8, 1.3, 1.0];
export const MARK_FART = [0, 0.14, 0.22, 0.32, 0.46];     // andel av tankning och lastning per sekund

// ---------- världen ----------
// x, y i procent av kartan; Måsholmen är hemmaön
export const HEM = { namn: ['Gull Island', 'Måsholmen'], x: 46, y: 56 };
export const RUTTER = [
  { id: 'solvik', namn: ['Sunbay', 'Solvik'], pris: 100, niva: 1, x: 62, y: 44 },
  { id: 'norrhamn', namn: ['Northport', 'Norrhamn'], pris: 650, niva: 2, x: 40, y: 22 },
  { id: 'kvarnby', namn: ['Millbury', 'Kvarnby'], pris: 3500, niva: 3, x: 24, y: 48 },
  { id: 'lovo', namn: ['Leafholm', 'Lövö'], pris: 14000, niva: 4, x: 70, y: 70 },
  { id: 'palmvik', namn: ['Palm Cove', 'Palmvik'], pris: 70000, niva: 5, x: 84, y: 54 },
  { id: 'bergstad', namn: ['Peakton', 'Bergstad'], pris: 350000, niva: 6, x: 18, y: 18 },
  { id: 'isfjord', namn: ['Icefjord', 'Isfjord'], pris: 1200000, niva: 7, x: 58, y: 10 },
  { id: 'korallon', namn: ['Coral Isle', 'Korallön'], pris: 5000000, niva: 8, x: 88, y: 84 },
  { id: 'okenport', namn: ['Dune Gate', 'Ökenport'], pris: 20000000, niva: 9, x: 12, y: 80 },
  { id: 'fjarranstad', namn: ['Farhaven', 'Fjärranstad'], pris: 80000000, niva: 10, x: 90, y: 16 },
];
export const RUTT_BONUS = 0.25;        // +25 % biljettpris per öppen rutt

// ---------- flygbolagsfärger ----------
export const FARGVAL = [
  { id: 'bla', namn: ['Sky blue', 'Himmelsblå'], biljetter: 0 },
  { id: 'rod', namn: ['Robin red', 'Rödhakeröd'], biljetter: 0, kop: 'startpaket' },
  { id: 'gron', namn: ['Meadow green', 'Ängsgrön'], biljetter: 300 },
  { id: 'lila', namn: ['Dusk violet', 'Skymningslila'], biljetter: 300 },
  { id: 'guld', namn: ['Gold', 'Guld'], biljetter: 900 },
  { id: 'sol', namn: ['Sunset', 'Solnedgång'], biljetter: 0, handelse: true },   // pris i händelsen Veckans resmål (s6)
  { id: 'midnatt', namn: ['Midnight', 'Midnatt'], biljetter: 0, kop: 'fargpaket' },   // färgpaketet (p7)
  { id: 'rosa', namn: ['Cherry pink', 'Körsbärsrosa'], biljetter: 0, kop: 'fargpaket' },
  { id: 'koppar', namn: ['Copper', 'Koppar'], biljetter: 0, kop: 'fargpaket' },
];
export const HANDELSE_MAL = 15;

// ---------- dagliga saker ----------
export const DAGKORT = [{ m: 100 }, { b: 10 }, { m: 200 }, { b: 15 }, { m: 300, b: 30, sallsynt: 1 }, { m: 500 }, { m: 1000, b: 60, stor: 1 }];
// dagens tre uppdrag väljs ur de här (n skalas med nivån)
export const UPPDRAG = [
  { t: 'avg', n: 6, b: 10, text: ['Send off {0} flights', 'Skicka iväg {0} flyg'] },
  { t: 'res', n: 40, b: 10, text: ['Fly {0} travellers', 'Flyg {0} resenärer'] },
  { t: 'tank', n: 8, b: 10, text: ['Refuel planes {0} times', 'Tanka planen {0} gånger'] },
  { t: 'incheck', n: 20, b: 15, text: ['Check in {0} travellers', 'Checka in {0} resenärer'] },
  { t: 'handla', n: 15, b: 15, text: ['{0} purchases in the shops', '{0} köp i butikerna'] },
  { t: 'bygg', n: 2, b: 20, text: ['Build or upgrade {0} things', 'Bygg eller uppgradera {0} saker'] },
];
