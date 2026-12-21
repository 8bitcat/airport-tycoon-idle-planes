# Airport Tycoon: Idle Planes – överlämning (21 dec 2026 kl. 20:55, efter inskicket av 1.0)

Bundle `io.eightbitcat.airporttycoonidleplanes`, Apple ID 6850307586, repo `8bitcat/airport-tycoon-idle-planes` (publikt,
Pages = startsida, integritet, support och senare version.json). Server: Cloudflare Worker `airport` på
https://airport.8bitcat.io (servertestet godkänt). Koncept: `KONCEPT.md`.

## Läget nu
- **1.0 (bygge 1) är inskickad till App Review:** id `8066df75-96f6-4df0-90f1-b28f5fd3bd33`, WAITING_FOR_REVIEW, AFTER_APPROVAL.
  Alla 6 köp (biljettficka 0.99, startpaket 1.99, forstaklass 4.99, nattflyg 5.99, biljettbunt 9.99, helabolaget 24.99)
  ligger i samma inskick.
- **TestFlight:** bygge 1 är VALID och IN_BETA_TESTING. Carl stod som **INVITED** kl. 19:30, och inbjudan är skickad igen.
- **Bygge 1 har inget AI-ljud.** Spelet använder syntljuden i `spel/js/ljud.js`. Det var App Store-lägets beslut, som
  står i BESLUT.md.
- **AI-ljudet är INTE klart, och GPU-jobb 354 är PAUSAT (21 dec 20:55).**
  - Musiken (terminal, 2 tagningar) och 4 av 16 ljudeffekter (landa, lyft, tanka, dingdong) är gjorda.
  - Stable Audio stoppades tre gånger med rc 137 (19:13, ~19:40, 19:47). Loggen säger «santa_kor: minnesvakten får inga
    värden, avbryter». Minnesvakten i ai-ljud-skriptet ger alltså upp efter 30 avläsningar utan värde och dödar jobbet.
    Felet ligger alltså i vakten, inte i att minnet tar slut.
  - `ht_start.cmd` gav upp 19:48 (`kedja.log`: «LJUD MISSLYCKADES»). Jobbet stod kvar som QUEUED utan någon process
    som körde det. Jag pausade det så att det inte blockerar kön. Ingen ljudprocess körs.
  - Inget i `spel/audio` är committat än. Loggar: `tools/ljud/ut/kedja.log`, `sfx-1..3.log`, `vakt.log`.
- **Carls speländring är klar:** fe-sessionen gjorde incheckning av sig själv, bagageband och bagagevagn, personal vid
  gaten och en säkerhetskö som man drar. Den ligger som commit `fc2f4fd` på master, lokalt och **inte pushad**. Enligt
  fe ger i18n-koll 0 fel på 13 språk och guideprovet går igenom. Den ingår inte i bygge 1 och går ut efter godkännandet.
- **Ingen session arbetar i mappen nu.** Inga vakter, loopar eller bakgrundsskal körs. Byggkön har inget jobb från appen.

## Vad som väntar och på vad
- **Apple:** granskningen av 1.0 och köpen.
- **Grafikkortet:** inget. Ljudjobbet 354 är pausat och väntar på att någon rättar minnesvakten (se nästa steg 2).
- **Carl:** att trycka View in TestFlight i inbjudningsmejlet (kolla skräpposten).

## Nästa steg
1. **Carl ACCEPTED eller INSTALLED** (`node asc/asc-testflight.mjs --bundle io.eightbitcat.airporttycoonidleplanes`):
   beställ 1.0-rapporten i tornet (rules/appstore.md). Rapporten finns inte än.
   `curl -s -X POST http://127.0.0.1:7377/api/rapport -H "x-tornet: 1" -H "Content-Type: application/json" -d '{"app":"Airport Tycoon: Idle Planes","extra":"Första rapporten efter 1.0 i TestFlight"}'`
2. **Ljudet (inte bråttom, bygge 1 har syntljud):** byt strategi, kör inte samma kedja en fjärde gång.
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
