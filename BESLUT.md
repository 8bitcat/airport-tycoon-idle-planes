# Beslut – Airport Tycoon: Idle Planes

Rekommenderade val som togs utan att fråga (appstore.md: «gå på rekommenderade val så långt vi kan gå»). Nyast överst.

## 2026-12-22

- **1.0-rapporten klar (tornet 10:33):** https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes/ med fem
  flikar och 39 förslag. Största fynden: siffrorna 2, 3 och 5 i Pixelify Sans går inte att läsa (u1/a1), första planet
  väntar 18 s på bagagevagnen i guiden (m3) och disken som Siv «bjuder på» kostar 30 mynt (m5). Ingen kod ändrad.
  Arbetsfilerna (skript, bildrutor) ligger i `C:\GamesProjects\airport-rapport`.
- **1.0 bygge 2 till TestFlight (Carl 22 dec: «ja, bygg till TestFlight»):** byggt från master `fc2f4fd` (kö, bagage,
  personal vid gaten) via byggkön (jobb 385), inskickskoll 0 fel/0 varningar, VALID 10:31, IN_BETA_TESTING, Carl
  INSTALLED. Inskicket 8066df75 har kvar bygge 1 och är orört (WAITING_FOR_REVIEW). Inget pushat till Pages.
  1.0-rapporten beställd i tornet eftersom Carl nu är INSTALLED.

## 2026-12-21

- **Incheckning, bagage och säkerhetskö (Carl 21 dec kväll: «Jag ska inte behöva trycka på personerna … ett litet rullband
  bakom incheckningsdisken … en person som hämtar väskorna och kör ut det till planet … Boarding disken ska också ha en
  person … säkerhets kontrollen. Där får man dra en kö. När man sätter upp den är kön bara två rutor»):**
  - Varje disk har alltid en incheckare. Resenärerna ställer sig själva och checkas in på 4 s (Incheckare-uppgraderingen
    sänker till 3,2 → 1,3 s). Tryck på incheckningen skyndar fortfarande på, men behövs inte. Dagens uppdrag «Checka in
    {0} resenärer» räknar alla incheckningar (n 12 → 20).
  - Alla resenärer har en väska i egen färg (8 färger). Klar vid disken: väskan hoppar upp på bandet bakom diskarna, åker
    in i luckan i högerväggen och kommer ut på en bandstump på plattan. Bagagevagnen (traktor + släp, 6 väskor) hämtar
    väskorna till plan som står vid gaten, kör längs terminalen och bagagekillen kastar in dem i planet.
  - Planet väntar på väskorna till dem som är ombord, högst 20 s. Väskor till ett plan som redan gått tar nästa plan vid
    samma gate. Takten är oförändrad: 6 flyg på 90 s för en nivå 3-spelare i både gamla och nya koden (`tools/taktprov.cjs`).
  - Personal vid varje boardingdisk (vinkar under ombordstigningen).
  - Säkerhetskön är ett rutnät 8 × 4 i hallen. När kontrollen byggs är kön 2 rutor (4 platser) och kö-läget öppnas.
    Man drar med fingret från köns slut; varje ruta kostar 60 mynt × 1,32 per ruta. Fingret tillbaka på rutan före
    slutet, eller ett tryck på slutet, tar bort sista rutan med mynten tillbaka. Är kön full väntar resenären vid disken,
    så att incheckningen stannar, och en ruta säger «Säkerhetskön är full!». Kön finns också i Bygg-menyn.
  - Gamla bagagekarusellen till vänster i hallen är borta; Bagagehallen (nivå 3) gör nu bandet och vagnen 15 % snabbare per
    nivå. Markpersonalen gör också vagnen snabbare.
  - Guiden steg 1 är nu «De checkar in själva. Titta: varje väska åker upp på bandet bakom disken!» och går vidare när de
    tre har checkat in. `tools/guideprov.cjs`: klar efter 46 s, inga fel. 13 språk: 0 fel i i18n-koll.
  - Går ut efter att 1.0 är godkänd (granskningen pågår), som självuppdatering eller 1.0.1.
- **Inskickad 21 dec 20:01:** 1.0 bygge 1, id `8066df75-96f6-4df0-90f1-b28f5fd3bd33`, med alla 6 köp, AFTER_APPROVAL.

- **Inskick med bygge 1 (utan AI-ljud), på App Store-lägets begäran:** spelet står inte tyst (syntljud och klick finns i
  `ljud.js` som reserv), så 1.0 väntar inte på GPU-jobb 354. Ljudeffekterna och musiken släpps som självuppdatering
  (version.json + zip på Pages) när 1.0 är ute. Bygge 1: VALID 18:28 (UTC−8 10:28), inskickskoll 0 fel/0 varningar.
- **Carls ändring via tornet (airport-tycoon-idle-planes-fe):** resenärerna går själva till kön, bagageband bakom disken,
  bagagebil som lastar planet, personal vid boardingdisken, säkerhetskontroll som dras ut. Tornsessionen äger
  `spel/js/varld.js`, `folk.js`, `ritning.js` och `skarm.js` tills den säger klart. Ändringen går ut som
  självuppdatering eller 1.0.1 efter godkännandet.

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
- 2026-12-22: u1 + a1 Tydliga siffror: eget typsnitt PixAir (tools/typsnitt/bygg.py, kopierat från Fitness Tycoon) ur Pixelify Sans med raka 2, 3, 5, 6, 9 och B. Valde det framför egna sifferbilder i kit.js: samma storlek och stil som resten av texten och rättar också B («Gagagehallen»). Bara en röd prick åt gången (karta > bygg > uppdrag > gåva > startpaket), texten «Uppdrag» under 📋 på 14 språk (tools/i18n_lagg.py lägger in nya texter).
- 2026-12-22: u2 (+a3) Kartan: tomma pyntplatser är små gräddvita «+» med tryckytan mellan gatediskarna (inte under dem), skylten «Dra ut kön · pris» vid köns slut de första gångerna och 20 s efter full kö, charterplanet har en gul skylt «Charter ×4» i stället för ikonen, tornet har ingen tryckyta (samma som 📋 och låg bakom toppraden).
- 2026-12-22: u3 + m8 Bygg i grupper: «Kan byggas nu» (nivåns mål först, sedan billigast), «Spara till» med «Fattas X mynt · ungefär Y» (räknat på S.takt), «Ställ ut i loungen», och de låsta ihopfällda till en rad «Kommer på nivå 3–8 (5)» med namnen, som fälls ut med +. lista() tar nu rader med egen höjd.
- 2026-12-22: u4 + p1 + p2 Butiken: Startpaketet står överst medan det gäller (72 h). Första klass visar «Ungefär +X mynt/min för dig» (S.takt, bara när spelaren tjänar minst 5/min och inte äger det), både i butiken och som en rad i gatens ruta med köpknapp (kopIAP plats 'gate'). Inga priser ändrade. «≈» togs bort: tecknet syns knappt i typsnittet.
- 2026-12-22: Ljudet (jobb 354) klart: egen musik + 16 effekter. ht_valj.py hade Hotel Tycoons lista (pling, dörr, buss, stad), så de 7 flygplatsljuden (landa, lyft, tanka, dingdong, vaska, stampel, skanner) valdes inte först. Listan är rättad och valet körts om utan grafikkort: manifest 1 låt + 16 effekter, FEL: inga.
- 2026-12-22: u5 + m7 + a4 + p4 Säkerhetskön: när kön är full står de som väntar i rad efter köns slut (V.koVant, koVantPos), inte i en klunga vid diskarna, och lappen «Kön är full! Dra ut den · pris» sitter vid kön tills spelaren tryckt på kön (T.koLapp, ersätter 3 s-toasten). Ovanför sitter skylten «⚡ Rusningstid · 30 🎟», som startar rusningstid direkt (h turbo plats ko) eller öppnar Biljetter om biljetterna inte räcker.
- 2026-12-22: m1–m6 + a2 Guiden: steg 1 har Sivs ruta överst (disk, kö och band syns), steg 1 går till «Tryck på planet» så fort planet tankas (m2), vagnen väntar in alla väskor och tar dem på en vända medan guiden pågår (högst 12 s) och Siv visar vagnen med en streckad ram (m3), steg 3 säger «+24 mynt! …» med Nästa (m4), disken i steg 5 är gratis med knappen «Gratis» (m5), och kartan visar «44/100 mynt, ungefär 2 flyg till» (m6). a2: 3–5 mynt flyger från planet som lyfter till 🪙, räknaren räknar upp och studsar, och de flytande talen stannar under toppraden. guideprov: 42 s, 44 mynt kvar, 2 diskar.
- 2026-12-22: a5–a11 Animationer: konfettin kommer från skärmkanterna och ritas bakom en öppen ruta, och charterlappen väntar tills rutan är stängd (a5). En sned bildruta (45°, 0,14 s) när planen svänger 90° (a6). Gatebryggan ritas efter bagagevagnen (a7). Molnen flyttas per sekund (a8). Tankslang och bränslebubblor medan mätaren fylls (a9). Efter «Härligt!» glider kameran till det som öppnats, med skylten «Ny: X» och en pil i 6 s (a10). En grå köpknapp skakar och säger «Det fattas X mynt» (a11).
- 2026-12-22: s1 Röntgen: var 90:e sekund när någon står i säkerhetskontrollen syns skylten «Röntgen!». Ett tryck på kontrollen visar en väska i röntgen i 10 s med 6 saker ritade i kod (8×8). «Hitta saxen!» eller «Hitta den stora flaskan!». Rätt ger +5 biljetter och konfetti, och fel sak blir röd. Händelserna rontgen_start och rontgen_ratt mäts.
- 2026-12-22: s2 Nya flygplatser: efter Världsflygplatsen (nivå 10) visar rutan «Flytta till Snöfjällets flygplats» (sedan Ökenviken och Palmön). Man börjar om på nivå 1 med 200 mynt, och alla biljetter ger +50 % per klarad flygplats (S.fp, D.FP_BONUS). Köp, färger, biljetter, guide och dagliga saker följer med. Marken får egen ramp per flygplats (snö, sand, tropiskt gräs). Målraden på nivå 10 öppnar rutan. Händelsen ny_flygplats mäts.
- 2026-12-22: s3 Väskan som trillade av: medan bagagevagnen kör med minst 2 väskor trillar ibland en av (högst en per vända, ungefär var fjärde). Den ligger på plattan med en gul «!»-skylt i 10 s. Ett tryck ger +3 biljetter. Väskan går tillbaka till utloppet i båda fallen, så ingen väska försvinner. Första gången kommer en förklarande lapp. Händelsen vaska_plockad mäts.
- 2026-12-22: s4 Natt och väder: natten följer telefonens klocka (skymning 19–21 och 6–7, natt 21–6) med en blå ton över kartan, blinkande landningsljus längs banan och ett rött ljus på planen. Vädret byts varannan timme: ungefär 22 % regn, och snö på vintern och på Snöfjället, men aldrig på Ökenviken. Regn och snö gör flygen 10 % långsammare och säger det en gång med en lapp. ?natt=1 och ?vader=sno|regn i adressen tvingar fram dem i prov.
- 2026-12-22: s5 VIP-resenärer: från nivå 2 är ungefär var 20:e resenär från bussen en VIP (högst en åt gången) med guldväska, hatt och en stjärna med tidmätare. Checkas VIP:n in inom 25 s från bussen betalar hen 5 gånger planets biljett direkt vid disken (tryck på disken skyndar på). Första gången förklarar en lapp. Guldväskan syns också på bandet och vagnen. Händelsen vip_ratt mäts.
- 2026-12-22: s6 Händelsen Veckans resmål: måndag–onsdag (när minst en rutt är öppen) blir veckans resmål en händelse. Skicka 15 flyg dit och vinn färgen Solnedgång (den nya färgen 'sol' i Färger, märkt «Händelsepris»), eller 50 biljetter om färgen redan finns. En lapp när händelsen börjar, och en rad i tornets uppdragsruta med framsteg och tid kvar. Händelserna handelse_start och handelse_klar mäts. In-App Event i App Store sköts under p6.
- 2026-12-22: s7 Hangaren: Meny → Hangaren visar alla fem plantyperna (hur många som står vid gaterna, eller vilken nivå de öppnas på) och alla färger (Välj eller Butik). Med «Ställ ut» väljer spelaren vilket plan flygplansmodellen i loungen visar. Modellen ritas från sidan i flygbolagets färg och blir större ju större planet är. Saknas modellen öppnas pyntrutan direkt. Rekommenderat val: hangaren ligger i menyn och inte som en egen knapp på kartan, eftersom toppraden redan är full.
- 2026-12-22: s8 Dela min flygplats: Meny → «Dela min flygplats» gör en bild av kartan (utan knappar) med flygplatsens namn, nivån och veckans siffror (flyg, resenärer, mynt, räknas från måndag i S.vk). «Dela» skickar bilden med navigator.share om telefonen kan dela filer, annars texten med samma App Store-länk som «Bjud in en vän». Mätning: dela_visad och dela_bild. Rekommenderat val: inga nya inbyggda tillägg, så att bygget inte ändras.
- 2026-12-22: p3 Första klass vid ny nivå: efter «Härligt!» på nivå 3 och 5 visas Första klass-rutan en gång per nivå (S.erbj.fk3/fk5), om köpet inte redan finns. Texten räknar fram vad nästa nivås byggmål kostar (W.malKostnad) och hur många minuter det tar med nuvarande takt mot halva tiden med dubbla biljettintäkter. Pilen «Ny: X» visas när rutan stängs. Mätning: fk_niva_visad, köpets källa 'niva'. Priset är oförändrat ($4.99).
- 2026-12-22: p7 Nya utseenden som köp: Färgpaketet ($1.99, engångsköp, io.eightbitcat.airporttycoonidleplanes.fargpaket) med tre nya flygbolagsfärger: Midnatt, Körsbärsrosa och Koppar. Det ligger under Erbjudanden och syns i Färger med knappen «Färgpaketet». Hela flygbolaget ger alla köpfärger, även dem som tillkommer (även för dem som redan äger det). Köpet är skapat i App Store Connect med 15 språk, pris, länder utom Kina och en granskningsbild, och skickas in med nästa version. Rekommenderade val: ett paket i stället för tre köp (färre saker att granska), pris $1.99 inom rapportens $0.99–1.99. Vid flytt till nästa flygplats följer nu även händelsen, veckans siffror och modellvalet med.
- 2026-12-22: Bygge 4 (job-000401) är VALID i TestFlight med s1–s8, p3 och p7. Inskickskoll 0 fel, 0 varningar. Carl INSTALLED. p5 (bilderna klara) och p6 väntar på att 1.0 blir godkänd.
- 2026-12-22: Omritningen (D:/GamesProjects/OMRITNING.md): all grafik omritad med Opus 5.6 i Drömgården-stilen med flygplatsens färger, 1 bildpunkt = 2×2. Kartans mått och spelets takt är oförändrade. Skog, stad och banor går nu ut till skärmkanten. Ny appikon. Rekommenderat val: bygge 5 till TestFlight medan 1.0 granskas, och resten i 1.0.1.
- 2026-12-22: Bygge 5 (omritningen) är VALID i TestFlight, Carl INSTALLED. Inskicket 8066df75 är orört och väntar på granskning (kollat 19:02).
- 2026-12-23: AI-ljudet stängs av (AI_LJUD = false) i självuppdateringen 1.0.1 och appversion 1.0.1, eftersom inget godkännande från Carl finns nedskrivet. Nyheterna s1–s8, p3 och Färgpaketet är dolda i App Store-bygget 1.0 (1) och kommer med appversion 1.0.1 via granskningen (`spel/js/nytt.js`).
- 2026-12-23: Självuppdateringen 1.0.1 ute 09:00. Appversion 1.0.1 (bygge 6) inskickad 11:08, inskick 87606dbc-260e-49c1-a4ae-daada0378da5, AFTER_APPROVAL, med Färgpaketet. Inga priser på köp som är ute är ändrade.
- 2026-12-23: Balansen (balansagenten, grenen `balans`, för 1.0.2). Nya spelare får regel 2 (`S.bal = 2`, siffrorna i `spel/js/balans.js`). Den som redan spelar behåller regel 1: samma priser, mål, gåvor och bortapengar som i 1.0.1.
  - Ny sak att köpa: Finare stolar vid varje gate (+2 % per steg). Målen räknar flyg i stället för resenärer från nivå 4. Tiden borta ger 2 % av farten (3 % med markpersonal).
  - Gåvan dag 5 och 7 ger 20 och 40 biljetter (30 och 60) och bygguppdraget 15 (20). Gåvans bonus nollas aldrig. Högst ett erbjudande per pass. Märket «Populärast» är borta.
  - `node krav.mjs airporttycoonidleplanes`: «I BALANS: Airport Tycoon: Idle Planes – 16 av 20 mål klaras (mätt 2026-12-23 18:48 UTC)». De 4 andra gäller väntetider, som spelet inte har.
  - Prov: `tools/balansprov.cjs` (gamla sparfiler mot livekoden), `tools/genomspel.cjs` (spelar med riktiga tryck).
