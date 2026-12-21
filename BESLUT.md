# Beslut – Airport Tycoon: Idle Planes

Rekommenderade val som togs utan att fråga (appstore.md: «gå på rekommenderade val så långt vi kan gå»). Nyast överst.

## 2026-12-21

- **Likhetskoll före inskick:** första körningen gav 30 % mot Hotel Tycoon (gränsen). Nästan allt kom från `figur.js`
  (569 rader, delad med Hotel, Hospital och Drömgården), som bara användes till Sivs porträtt. Jag tog bort den och ritade
  Siv i flygplatsens egen kod (`folk.siv()`: headset, marinblå uniform, orange slips). Nu: Hotel 10 %, Hospital 6 %,
  Drömgården 6 %, Fitness 6 %, Museum 5 %, övriga 0–4 %. Kvar som delad kod: `kit.js` (stilens ritverktyg, pixelstil.md
  kräver den) och hjälpfilerna.
- **Egen mekanik mot Hospital Tycoon (byggs samtidigt):** flygplatsen har köer mellan stationer (incheckning →
  säkerhetskontroll → gate → ombordstigning), plan som landar, tankas vid gaten och lyfter, två banor, världskarta med
  rutter och veckans destination. Inga rum, inga sängar.
- **Kartan uppifrån, egna småfigurer (12×16 bildpunkter) på kartan** i stället för Drömgårdens 50 px-figurer, så att
  skalan stämmer mot plan och gater. Samma regel: 1 bildpunkt = 2×2 px överallt.
- **Infrastrukturen kopierad från Hotel Tycoon** (byggkedja, ASC-verktyg, server, vänner, notiser, butik) och skriven
  om för flygplatsen: pushtexter på 15 språk, landningssida, integritet och support.
- **Köp (G3):** utöver konceptets fem köp lades **Biljettficka $0.99 (300 biljetter)** till, så att det finns ett köp
  ≤ $0.99. Hela flygbolaget $24.99 (≥ $19.99, märkt «Allt»). Första klass «Populärast», Biljettbunt «Bäst värde».
  Priserna i spelets butik = priserna i App Store Connect.
- **Startpaketet (G2):** visas från tredje sessionen, efter minst 60 s och när kön är ≥ 5 eller nivå ≥ 2, i 72 timmar.
- **Röster (Orpheus) hoppas över i 1.0.** Siv talar med text. Musik (ACE-Step) och ljud (Stable Audio) görs i
  GPU-kön (jobb 354); tills dess finns syntljud som reserv i `ljud.js`.
- **Ekonomi:** sena rutter sänktes efter balanskörningen (Isfjord 1,2 M, Korallön 5 M, Ökenport 20 M, Fjärranstad 80 M)
  så att nivå 7–10 nås utan köp. Med en tryckning i sekunden: nivå 2 efter 2 min, 4 efter 30 min, 6 efter ~3 h.
- **Rutt med biljetter:** kostar `ceil(rest/pris × (40 + 40 × nivå))` biljetter, minst 1, så att biljetter är en genväg men
  aldrig ett krav.
- **Kompisar:** kompislistan visar dagens resenärer ur `idag.stjarnor` (serverns fält), inte `stjarnor`.
- **Guiden:** 9 steg, spelaren trycker på riktiga saker (disken, planet, Bygg, disk 2, Karta); bara förklarande steg har
  «Nästa». «Hoppa över» ligger inne i guiderutan (låg förut ovanpå uppdragsknappen). Kan visas igen från menyn.
- **Appikonen:** ett plan i sidovy med orange stjärtfena, tornet och vindstruten över banan, ritad i kod i stilen
  (`ritning.appikon()`), RGB utan alfa.
- **Butiksbilder:** fem per språk från riktigt spel på nivå 8: flygplatsen, världskartan, byggmenyn, Sivs uppdrag,
  välkommen tillbaka. Inga titelbilder.
