# Airport Tycoon: Idle Planes – överlämning (23 dec 2026, 1.0.1 bygge 6 inskickad, omritningen ute som självuppdatering)

Bundle `io.eightbitcat.airporttycoonidleplanes`, Apple ID 6850307586, repo `8bitcat/airport-tycoon-idle-planes` (publikt,
Pages = startsida, integritet, support och senare version.json). Server: Cloudflare Worker `airport` på
https://airport.8bitcat.io (servertestet godkänt). Koncept: `KONCEPT.md`.

## Läget nu
- **23 dec: 1.0 är godkänd och ute. Självuppdateringen 1.0.1 (omritningen, `a29037e`) är ute sedan 09:00** och kontrollerad mot det publika paketet.
  Nyheterna är dolda i App Store-bygget 1.0 (1) (`spel/js/nytt.js`) och öppnas i appversion 1.0.1. Prov: `node tools/uppdprov.cjs <zip>`.
- **Appversion 1.0.1 (bygge 6, job-000499) är inskickad 23 dec kl. 11:08:** reviewSubmission `87606dbc-260e-49c1-a4ae-daada0378da5`,
  WAITING_FOR_REVIEW, AFTER_APPROVAL, med Färgpaketet (`fargpaket`, $1.99) i samma inskick. **Koppla inte om bygget och dra inte tillbaka inskicket.**
  Ny appikon, 5 nya bilder och nya texter på 15 språk. Bygge 6 är IN_BETA_TESTING och Carl INSTALLED. App Store-bilderna byts med 1.0.1, så siffror före och efter går inte att jämföra rakt av.
- 1.0 (bygge 1): inskick `8066df75`, godkänd och ute med de 6 första köpen.
- **TestFlight:** bygge 1–3 VALID, Carl INSTALLED. Bygge 3 (job-000395) = u1–u5, m1–m8, a1–a11, p1, p2, p4 och AI-ljudet.
  **Bygge 4 (job-000401, VALID 22 dec 13:39 svensk tid, inskickskoll 0 fel/0 varningar, IN_BETA_TESTING, Carl INSTALLED)** = allt till och med `fc55a15`: s1 röntgen, s2 nästa flygplats,
  s3 väskan som trillar, s4 natt och väder, s5 VIP, s6 Veckans resmål, s7 hangaren, s8 dela min flygplats,
  p3 Första klass vid nivå 3/5 och p7 Färgpaketet.
- **Omritningen är klar (22 dec kväll, grenen `omritning`, ihopslagen med master lokalt).** All grafik är omritad i kod i Drömgården-stilen:
  `form.js` (ramper och former), `plan.js` (flygplan), `ikoner.js`, `folk.js`, `ritning.js`. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes-omritning/
  - **Bygge 5 (job-000426)** har omritningen, ny appikon och ny startbild. VALID, IN_BETA_TESTING, Carl INSTALLED (22 dec kl. 19:02), inskickskoll 0 fel/0 varningar.
  - Efterbilder: `node tools/omritning.cjs efter '<regex>'` (LANGX, W, H, UTX, N). Provark: `node tools/ark.cjs plan folk ikoner saker ui ikon`.
- **AI-ljudet väntar på Carls godkännande (23 dec).** 1 låt + 16 effekter ligger i `spel/audio` (bc32300, 7f5b17c), men
  `AI_LJUD = false` i `spel/js/config.js` stänger av dem: bara syntljuden hörs, musikknappen är dold och `app/build.mjs` tar inte med
  filerna. Säger Carl ja: skriv det i BESLUT.md, sätt `AI_LJUD = true` och lägg tillbaka musiken i butikstexten. AI-ljudet har legat i
  TestFlight 1.0 (3), (4) och (5) och på den olänkade webbadressen `/spel/` från 22 dec 19:36, aldrig i App Store.
- **Rapporten** https://kingensdator.taildec823.ts.net/rapport/airport-tycoon-idle-planes/ : 37/39 klara
  (`framsteg.mjs --rapport airport-tycoon-idle-planes`). Kvar:
  - **p5 Produktsidan:** nya bilder följer med 1.0.1. PPO-testet kan göras när 1.0.1 är ute.
  - **p6 In-App Event i januari:** koppla till Veckans resmål (s6, måndag–onsdag).
- **Ingen session arbetar i mappen efter detta.**

## Nästa steg
0. **Släpp balansen (1.0.2)** från grenen `balans` när 1.0.1 är godkänd: `node slapp-gren.mjs` i balansagenten. Se BESLUT.md 23 dec. Kör sedan `node app/build.mjs` så att `app/www` följer med nästa appbygge.
1. **När 1.0.1 är godkänd:** kontrollera att den är ute (`node asc/asc-app.mjs inskick`) och att Färgpaketet är APPROVED.
   Nyheterna visas då av sig själva (`spel/js/nytt.js`). Spelet har inget Game Center, så inga sådana bilder ska bytas.
2. **Vid avslag:** `node asc/asc-app.mjs inskick` visar skälet. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, bygg via
   byggkön, kör `asc-app.mjs bygge` och sedan `skicka`, och skicka det nya id:t till App Store-läget med SendMessage.
3. **Januari:** p6 In-App Event och p5 PPO-test (`framsteg.mjs … --klar p5/p6` när de är gjorda).

## Öppna frågor
- Är AI-ljudet okej att släppa? Det går att höra i TestFlight 1.0 (5). Ställd till Carl 23 dec.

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
