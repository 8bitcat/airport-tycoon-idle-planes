# Airport Tycoon: Idle Planes – överlämning (22 dec 2026 kl. 13:30, bygge 2 i TestFlight, rapporten klar, AI-ljudet blockerat av D:)

Bundle `io.eightbitcat.airporttycoonidleplanes`, Apple ID 6850307586, repo `8bitcat/airport-tycoon-idle-planes` (publikt,
Pages = startsida, integritet, support och senare version.json). Server: Cloudflare Worker `airport` på
https://airport.8bitcat.io (servertestet godkänt). Koncept: `KONCEPT.md`.

## Läget nu
- **1.0 (bygge 1) är inskickad till App Review:** id `8066df75-96f6-4df0-90f1-b28f5fd3bd33`, WAITING_FOR_REVIEW, AFTER_APPROVAL.
  Alla 6 köp (biljettficka 0.99, startpaket 1.99, forstaklass 4.99, nattflyg 5.99, biljettbunt 9.99, helabolaget 24.99)
  ligger i samma inskick.
- **TestFlight:** bygge 1 och **bygge 2** är VALID och IN_BETA_TESTING. Carl står som **INSTALLED** (22 dec 10:40).
- **Bygge 2 (22 dec 10:31, byggjobb 385, inskickskoll 0 fel/0 varningar, 2.3.8 ok)** är 1.0 från master `fc2f4fd`:
  incheckning av sig själv, väskorna på bandet bakom diskarna, bagagevagnen ut till planen, personal vid boardingdisken
  och säkerhetskön som man drar (2 rutor från start). **Bara för Carl i TestFlight**: det är INTE kopplat till
  versionen som granskas (8066df75 har kvar bygge 1), och inget är pushat till Pages (ingen självuppdatering).
- **1.0-rapporten är klar** (22 dec 13:30): https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes/
  Fem flikar, 39 förslag med rutan «Börja med detta». Carl väljer där, och tornet skickar valet hit. Största fynden:
  siffrorna 2, 3 och 5 (u1/a1), 18 s väntan på bagagevagnen i guiden (m3), disken som «bjuds» kostar 30 mynt (m5).
  Arbetsfilerna (bilder.cjs, film.cjs, klipp.py, bildrutor) ligger i `C:\GamesProjects\airport-rapport`.
- **Bygge 1 har inget AI-ljud.** Spelet använder syntljuden i `spel/js/ljud.js`. Det var App Store-lägets beslut, som
  står i BESLUT.md.
- **AI-ljudet är BLOCKERAT av hårddisken D: (22 dec 11:25). GPU-jobb 354 är PAUSAT.**
  - Musiken (terminal, 2 tagningar) och 4 av 16 effekter (landa, lyft, tanka, dingdong) finns i `tools/ljud/ut/`.
    12 effekter saknas: vaska, stampel, skanner, hjarta, oj, bygg, mynt, kassa, kop, gava, klick, fanfar.
  - 21 dec dödade minnesvakten i `ai-ljud/santa_kor.py` Stable Audio tre gånger (PowerShell-mätningen gav 0 under last).
    Rättat i `ht_kedja.sh`: skripten körs direkt, utan santa_kor (`HT_SANTA=1` slår på den igen). santa_kor.py är orörd.
  - 22 dec hängde i stället själva `import torch` i över 5 min, i både `venv` och `venv-ace`, också när jag körde det för
    hand utanför kedjan. Python startar (17 s) och numpy går (3 s), men torch laddar flera GB från `D:\GamesProjects\ai-ljud`
    (D: = den långsamma hårddisken), och `du` på torch-mappen tog över en minut. Felet är disken, inte kedjan.
  - Kedjan hoppar nu över musik som redan finns, så nästa körning går direkt till de 12 effekterna.
  - **STOPP (22 dec 11:35): «Miljöljud i tycoonspel» flyttar `D:\GamesProjects\ai-ljud` till NVMe
    (`C:\GamesProjects\ai-ljud`, junction kvar i D:). Starta INGET som använder ai-ljud, venv eller modellerna förrän
    den sessionen skriver «ai-ljud på NVMe klart».** Kör ingen vänteloop. Sedan gäller stegen nedan.
  - **Starta om när D: är lugn:** `python -c "import torch"` i `D:\GamesProjects\ai-ljud\venv` ska ta under en minut.
    Sedan `jobb.mjs fortsätt job-000354` och
    `powershell Start-Process -WindowStyle Hidden cmd -ArgumentList '/c','C:\GamesProjects\airport-tycoon-idle-planes\tools\ljud\ht_start.cmd','gpu:92'`.
    Varaktig lösning (Carls beslut, rör alla spel): flytta `D:\GamesProjects\ai-ljud` till NVMe (C:) med en junction,
    som apparna flyttades 15 dec.
  - Bygge 1 och 2 har syntljuden i `ljud.js`, så spelet är inte tyst.
- **Carls speländring (i bygge 2):** fe-sessionen gjorde incheckning av sig själv, bagageband och bagagevagn, personal vid
  gaten och en säkerhetskö som man drar. Den ligger som commit `fc2f4fd` på master, lokalt och **inte pushad**. Enligt
  fe ger i18n-koll 0 fel på 13 språk och guideprovet går igenom. Den ingår inte i bygge 1 (som granskas) men finns i bygge 2 i TestFlight, och går ut till alla efter godkännandet.
- **Ingen session arbetar i mappen nu.** Inga vakter, loopar eller bakgrundsskal körs. Byggkön har inget jobb från appen.

## Vad som väntar och på vad
- **Apple:** granskningen av 1.0 och köpen.
- **Grafikkortet:** inget. Ljudjobbet 354 är pausat tills D: är lugn (se Läget nu).
- **Carl:** att trycka View in TestFlight i inbjudningsmejlet (kolla skräpposten).

## Nästa steg
0. **När ljudjobbet 354 har startats om och är klart** (tornet väcker sessionen): kolla `tools/ljud/ut/kedja.log` («GPU-DELEN KLAR»),
   `valj.log` och att `spel/audio/manifest.json` har musiken och 16 effekter och är committad. Lyssna i webbläsaren.
   Står 1.0 fortfarande i granskning: **bygg 1.0 bygge 3 till TestFlight** (byggkön, `bygg.sh airport 1.0`), kör
   `asc-testflight.mjs`, och säg till Carl vad som är nytt (ljudet). Koppla inte om och dra inte tillbaka 8066df75.
   Misslyckas ljudet: läs `sfx-*.log`. Kör inte samma sak en fjärde gång (autonom-korning.md, tre varv).
1. **1.0-rapporten är klar** (22 dec). Beställ ingen ny. När Carl kryssar förslag skickar tornet dem hit: bygg dem i
   `spel/js` (aldrig app/www), kör texter/i18n-koll/guideprov, och bygg ett nytt TestFlight-bygge medan 1.0 granskas
   (rules/appstore.md: koppla inte om, dra inte tillbaka inskicket).
2. **(Gjort 22 dec, se Läget nu) Ljudet:** minnesvakten är förbigången i `ht_kedja.sh`. Gamla anteckningar:
   - Rätta minnesvakten i det ai-ljud-skript som gen_ht_sfx.py kör (texten «minnesvakten får inga värden»; samma kod
     finns i `D:/GamesProjects/ai-ljud/burger_kor.py` rad ~150). Den ska fortsätta utan vakt i stället för att döda
     jobbet. Alternativet är att generera de 12 ljud som saknas i mindre satser.
   - Kör sedan `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs fortsätt job-000354` och starta kedjan fristående:
     `powershell Start-Process -WindowStyle Hidden cmd -ArgumentList '/c','C:\GamesProjects\airport-tycoon-idle-planes\tools\ljud\ht_start.cmd','gpu:92'`
     (gpu-numret kan ha ändrats, se `jobb.mjs lista`). Färdiga ljud hoppas över om skriptet gör det; kontrollera i sfx-loggen.
   - När den är klar committar `ht_commit.sh` `spel/audio`. Kontrollera `spel/audio/manifest.json` och lyssna i
     webbläsaren. `ljud.js` har redan rättningen för status 0, och musiken heter `terminal`.
3. **När 1.0 är godkänd:**
   - Pusha `fc2f4fd` (`bash tools/push.sh`). Släpp sedan ljudet och fe:s ändring som självuppdatering. `appupdate.js` läser `WEB + 'version.json'` med `{version, zip,
     sha256}`. Filen finns inte än, och appen hoppar då tyst över uppdateringen. Gör zip:en av `app/www` efter
     `node app/build.mjs` och lägg den och version.json i repots rot (Pages). Förlaga: något spel med `tools/slapp.mjs`.
   - Ändras native-delen (nya plugins) krävs i stället 1.0.1 via byggkön:
     `jobb.mjs ny --ko bygg …`, sedan
     `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/airport-tycoon-idle-planes/ios-linux/bygg.sh airport 1.0.1`
     och `node asc/asc-ny-version.mjs 1.0.1`.
   - Kontrollera köpen (`node asc/asc-iap.mjs lista` → APPROVED), skriv en rad i BESLUT.md och kör `klart.mjs --typ slappt`.
4. **Vid avslag:** `node asc/asc-app.mjs inskick` visar skälet. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, bygg via
   byggkön, kör `asc-app.mjs bygge` och sedan `skicka`, och skicka det nya id:t till App Store-läget med SendMessage.

## Öppna frågor
- Inga till Carl. Det enda som saknas är rättningen av ljudkedjan (steg 2), och den är teknisk.

## Fällor från i kväll
- **Apples API svarade 429** (den delade nyckeln) i ~40 min. Verktygen väntar 60 s och försöker igen. Kör dem utan
  `timeout`, annars dödas de mitt i (exit 143).
- **Redigera `spel/`, aldrig `app/www/`.** `app/www` är byggets kopia (build.mjs).
- **Likhetskoll före varje inskick:** `python D:/GamesProjects/mobilfabriken/ios-linux/likhetskoll.py airport-tycoon-idle-planes/spel <andra spel/spel>`.
  Den var max 10 % (Hotel) den 21 dec. Kopiera aldrig in `figur.js` igen, eftersom den gav 30 %.
- **Nya texter:** kör `node tools/texter.mjs`. Lägg till samma nycklar i alla 13 filer i `spel/js/i18n/`, och
  `node tools/i18n-koll.mjs <kod>` ska ge 0 fel. Guideprovet är `node tools/guideprov.cjs`.
- **Butiksbilder:** `node tools/storebilder.cjs alla`, sedan `node asc/asc-app.mjs bilder`. Köpens granskningsbild skapas
  med `storebilder.cjs iap`.

## Var bevisen finns
- `BESLUT.md`: alla rekommenderade val, likhetskollen och inskicket.
- Bygge 1: inskickskoll 0 fel, 0 varningar. VALID 21 dec 19:28 svensk tid.
- Servertest: `cd server && node test.mjs` (SERVERTEST GODKÄNT).
- Guideprovet: 9 steg på 29 s utan fel.
