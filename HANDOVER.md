# Airport Tycoon: Idle Planes – överlämning (22 dec 2026 kväll, 37 av 39 rapportförslag byggda, omritningen i TestFlight 1.0 bygge 5)

Bundle `io.eightbitcat.airporttycoonidleplanes`, Apple ID 6850307586, repo `8bitcat/airport-tycoon-idle-planes` (publikt,
Pages = startsida, integritet, support och senare version.json). Server: Cloudflare Worker `airport` på
https://airport.8bitcat.io (servertestet godkänt). Koncept: `KONCEPT.md`.

## Läget nu
- **23 dec: 1.0 är godkänd och ute. Självuppdateringen 1.0.1 (omritningen, `a29037e`) är ute sedan 09:00** och kontrollerad mot det publika paketet.
  Nyheterna är dolda i App Store-bygget 1.0 (1) (`spel/js/nytt.js`) och öppnas i appversion 1.0.1. Prov: `node tools/uppdprov.cjs <zip>`.
- **Appversion 1.0.1 (bygge 6, job-000499) är på väg in:** versionen är skapad, texter, Nyheter och noter är uppladdade på 15 språk 23 dec, och nya skärmbilder på
  11 språk. Kvar när timkvoten tillåter (`node asc/kvot.mjs`): bilderna för pl, tr, id, ms (`asc-app.mjs bilder --om --sprak pl,tr,id,ms`), Färgpaketets
  granskningsbild, uppladdning av bygget, `asc-testflight.mjs`, `asc-app.mjs bygge` och `skicka`. App Store-bilderna byts med 1.0.1, så siffror före och efter går inte att jämföra rakt av.
- **1.0 (bygge 1) granskas:** reviewSubmission `8066df75-96f6-4df0-90f1-b28f5fd3bd33`, WAITING_FOR_REVIEW, AFTER_APPROVAL,
  med de 6 första köpen. **Koppla inte om bygget och dra inte tillbaka inskicket.**
- **Master är pushad till origin (22 dec kväll).** Ingen `version.json` finns på Pages, så inget går ut som självuppdatering. Skapa den inte förrän 1.0 är godkänd.
- **TestFlight:** bygge 1–3 VALID, Carl INSTALLED. Bygge 3 (job-000395) = u1–u5, m1–m8, a1–a11, p1, p2, p4 och AI-ljudet.
  **Bygge 4 (job-000401, VALID 22 dec 13:39 svensk tid, inskickskoll 0 fel/0 varningar, IN_BETA_TESTING, Carl INSTALLED)** = allt till och med `fc55a15`: s1 röntgen, s2 nästa flygplats,
  s3 väskan som trillar, s4 natt och väder, s5 VIP, s6 Veckans resmål, s7 hangaren, s8 dela min flygplats,
  p3 Första klass vid nivå 3/5 och p7 Färgpaketet.
- **Omritningen är klar (22 dec kväll, grenen `omritning`, ihopslagen med master lokalt).** All grafik är omritad i kod i Drömgården-stilen:
  `form.js` (ramper och former), `plan.js` (flygplan), `ikoner.js`, `folk.js`, `ritning.js`. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes-omritning/
  - **Bygge 5 (job-000426)** har omritningen, ny appikon och ny startbild. VALID, IN_BETA_TESTING, Carl INSTALLED (22 dec kl. 19:02), inskickskoll 0 fel/0 varningar.
  - **Till 1.0.1:** ny appikon, nya produktbilder på 15 språk (`app/store/skarmbilder`) och granskningsbilden för köpen, allt i den nya grafiken.
  - Efterbilder: `node tools/omritning.cjs efter '<regex>'` (LANGX, W, H, UTX, N). Provark: `node tools/ark.cjs plan folk ikoner saker ui ikon`.
- **AI-ljudet väntar på Carls godkännande (23 dec).** 1 låt + 16 effekter ligger i `spel/audio` (bc32300, 7f5b17c), men
  `AI_LJUD = false` i `spel/js/config.js` stänger av dem: bara syntljuden hörs, musikknappen är dold och `app/build.mjs` tar inte med
  filerna. Säger Carl ja: skriv det i BESLUT.md, sätt `AI_LJUD = true` och lägg tillbaka musiken i butikstexten. AI-ljudet har legat i
  TestFlight 1.0 (3), (4) och (5) och på den olänkade webbadressen `/spel/` från 22 dec 19:36, aldrig i App Store.
- **Rapporten** https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes/ : 37/39 klara
  (`framsteg.mjs --rapport airport-tycoon-idle-planes`). Kvar:
  - **p5 Produktsidan:** nya bilder i `app/store/skarmbilder/<språk>/` (storebilder.cjs alla, 22 dec). De kan inte laddas upp
    medan 1.0 granskas. Ladda upp med nästa version (`node asc/asc-app.mjs bilder`), och gör PPO-testet när spelet är ute.
  - **p6 In-App Event i januari:** kräver att spelet är ute. Koppla till Veckans resmål (s6, måndag–onsdag).
- **Nytt köp som väntar på inskick:** `io.eightbitcat.airporttycoonidleplanes.fargpaket` ($1.99, NON_CONSUMABLE,
  READY_TO_SUBMIT, 15 språk, granskningsbild). **Det måste skickas med nästa version** (1.0.1) i samma reviewSubmission
  som `inAppPurchaseVersion`, annars avslag 2.1. Koden finns i bygge 4.
- **Ingen session arbetar i mappen efter detta.**

## Nästa steg
1. **När 1.0 är godkänd:** Eftersom Färgpaketet är ett nytt köp och
   bygge 5 har kod som 1.0 saknar: gör **1.0.1** av bygge 5:s kod (omritningen) (`node asc/asc-ny-version.mjs 1.0.1`, bygg via byggkön
   med `bygg.sh airport 1.0.1`), ladda upp de nya produktbilderna (`asc-app.mjs bilder`) och skicka in med Färgpaketet.
   Kör likhetskollen, startprovet och guiden på alla språk först (APPLE-FEL.md + grundreglerna).
2. **Vid avslag:** `node asc/asc-app.mjs inskick` visar skälet. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, bygg via
   byggkön, kör `asc-app.mjs bygge` och sedan `skicka`, och skicka det nya id:t till App Store-läget med SendMessage.
3. **Januari:** p6 In-App Event och p5 PPO-test (`framsteg.mjs … --klar p5/p6` när de är gjorda).

## Öppna frågor
- Inga till Carl.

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
