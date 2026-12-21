# Airport Tycoon: Idle Planes

*Idle-bygge (flygplats)* · koncept k-202612211632-2 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 17:23:05

**Carls kommentar vid släppet:** Samma upplägg som Drömgården (Drömgården-stilen enligt pixelstil.md, kopiera kit.js). Flygplatsen: spelaren bygger stationer (incheckning, säkerhetskontroll, bagage, gater, butiker, café, landningsbanor) med köer som går mellan stationerna, och ställer ut saker som bänkar. TIO progressionsnivåer att avancera genom, med större flygplan (propellerplan → jetplan → jumbojet), fler gater, längre banor och nya stationer.

> Gör en gräsbana med ett vindstrut till en storflygplats med terminaler, butiker och rutter över hela världen.

Du ärver en liten gräsbana på ön Måsholmen med ett skjul, ett propellerplan och en vindstrut. Du ställer själv ut incheckningen, säkerhetskontrollen, gaterna och kaféerna och anställer piloter, markpersonal och flygvärdinnor. På världskartan öppnar du nya rutter till påhittade städer, och planen blir större för varje steg.

## Namn och sökord
Undertitel: **Build Gates & Run an Airline**. «Airport Tycoon: Idle Planes» innehåller sökordet «airport tycoon»: de tio första träffarna i App Store har 189 k betyg tillsammans, och 0 av dem har över 100 000. Det ger 56 poäng, mot 52 för «Airline Tycoon: Cozy Airport».

Sökord: airport, airport tycoon, idle airport, airline, plane, airplane game, tycoon

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 4, bygga 5 = **18** – En terminal i genomskärning med massor av små resenärer, personal och plan är precis vad kit.js i Drömgården-stilen är byggt för, och bara Pocket Planes i topp 10 ser ut så.
- vektor/platt: genre 3, målgrupp 3, sticker ut 4, bygga 4 = **14** – Platta former går snabbt att bygga och syns inte i topp 10, men de ger för lite charm och liv åt ett bygg- och samlarspel med många figurer.
- low poly: genre 4, målgrupp 5, sticker ut 1, bygga 2 = **12** – Målgruppen är van vid 3D-flygplatser i low poly, men nästan hela topp 10 (Airport Simulator, Idle Airport Tycoon, Airport Idle) ser redan ut så och varje plan och byggnad kräver egna Blender-modeller.

## Så spelas det
- Ett propellerplan landar och resenärer kliver av med sina väskor
- Resenärer går till incheckningen och sedan till säkerhetskontrollen och ställer sig i kö
- Dra bagagevagnen och tanka planet, och planet lyfter mot nästa stad på kartan
- Biljettintäkter och mynt från kaféet trillar in
- Bygg en ny gate, en längre bana eller en taxfreebutik
- Öppna en ny rutt på världskartan när målet är klart
- Kom tillbaka och se att flygen har gått och tjänat pengar medan du var borta

## Kärnloop
- Plan landar och resenärer kliver av
- Resenärer checkar in, går genom kontrollen och handlar
- Planet tankas och lyfter mot nästa stad
- Mynt används till gater, banor och personal
- Nya rutter och större plan låses upp

## Huvudskärmen (skiss)
```
 Nv3  ✈ 6 rutter   $3 120
+----------------------------+
|  ~~~ BANA 1 ~~~~~~~~ >>    |
|   [plan]   [plan laddar]   |
|[GATE A][GATE B][GATE + ]   |
|  ooo     oo       bygg     |
|[KONTROLL]  [TAXFREE] [CAFE]|
|   o o o       o       o    |
|[INCHECK]  [BAGAGE]         |
+----------------------------+
 Nasta rutt: Solvik 4800/6000
 [Bygg][Karta][Butik][Mer]
```

## Progression
Fem flygplatsnivåer (gräsbana, regional, nationell, internationell, storflygplats) med större plan för varje nivå: propellerplan, jetplan och jumbojet. Världskartan visar nästa stad med pris och en mätare, och den låsta gaten står gråtonad på rutnätet.

## Skäl att komma tillbaka
- Flygen går och tjänar pengar medan man är borta, upp till 8 timmar
- Dagens tre uppdrag och ett charterplan med sällsynta resenärer varje dag
- Veckans resmål (skidresor, sommarsol) med ett eget tema i terminalen

## Notiser
- Lokal: «Jumbojeten till Solvik har landat, 3 200 mynt väntar»
- Lokal: «Kön i säkerhetskontrollen växer, öppna en kontroll till?»
- Server: «Din kompis Leo öppnade just rutten till Norrhamn»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Ett litet propellerplan landar på gräsbanan med ett skumpande ljud och fem resenärer kliver av. Spelaren trycker på incheckningen och planet lyfter mot världskartan, och en linje dras till första staden. Den första biljettintäkten räcker precis till en andra incheckningsdisk.

**Loopen** (kärnloopen och varför man spelar en runda till): Plan landar, resenärer flyter genom terminalen och mynten räcker hela tiden nästan till nästa gate eller rutt. Mätaren mot nästa stad på kartan fylls synligt för varje avgång.

**Återkomsten** (varför man kommer tillbaka i morgon): Flygen tjänar pengar medan man är borta, och ett charterplan med sällsynta resenärer väntar varje dag. Världskartan har tomma städer som lockar, och veckans resmål ger ett eget terminaltema.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen från 1.0: Startpaketet 19 kr, Första klass 49 kr, Nattflyg 59 kr, Biljettbunt 99 kr och Hela flygbolaget 249 kr. Inga annonser och ingen spårning.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Nattflyg erbjuds när spelaren kommer tillbaka till en full kassa. Startpaketet visas när andra staden just öppnats och kön i terminalen växer. Biljettbunten visas när nästa rutt syns på kartan med en mätare som står på över 70 %.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fart, längre tid borta och kosmetik, men alla rutter, plan och terminalnivåer går att nå gratis. Det finns ingen tävling där köp ger övertag.

## Så får vi folk att betala
Gratis att spela med mynt och biljetter. Köpen ger fart, fler plan i luften samtidigt och kosmetik för planen och terminalen. Spelaren betalar för att komma fortare till nästa rutt, aldrig för att få spela.

- Startpaketet (19 kr): Ett extra propellerplan, 500 biljetter och en röd flygbolagsfärg – erbjuds: En gång efter första nya rutten, från tredje speltillfället, i 72 timmar
- Första klass (49 kr): Dubbla biljettintäkter för alltid – erbjuds: I butiken och när dagens intäkter visas
- Nattflyg (59 kr): Flyg går i 24 timmar medan man är borta i stället för 8 – erbjuds: När spelaren kommer tillbaka och kassan är full
- Biljettbunt (99 kr): 5 000 biljetter, märkt «Bäst värde» – erbjuds: I butiken
- Hela flygbolaget (249 kr): Första klass, Nattflyg, alla flygbolagsfärger och 8 000 biljetter – erbjuds: Längst ner i butiken som jämförelse

Första erbjudandet: Startpaketet visas efter första nya rutten, från tredje speltillfället. Inga annonser och ingen spårning. Alla rutter, plan och terminaler går att nå med det man tjänar i spelet, och köpen gör det bara snabbare eller snyggare.

## Stil
Grafikstil: **pixel** – Pixel får högst summa (18 mot 14 och 12) eftersom den passar ett idle-bygge med en terminal i genomskärning och många små figurer, och den går snabbast att bygga med kit.js. Nästan hela topp 10 för «airport tycoon» är 3D eller low poly, så den varma Drömgården-pixeln sticker ut utan att kännas fel för genren. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: terminalen i genomskärning ovanför en bana i gräs och asfalt. Små resenärer med rullväskor och ryggsäckar, piloter med mössa, markpersonal i orange västar, propellerplan, jetplan och en jumbojet i flygbolagsfärger, en vindstrut, ett torn och en världskarta i pergament.

Palett: #2b2238, #4f7fa8, #fdf0d8, #f08a3c, #8cc96b

## Ljud
Lätt, resglad akustisk gitarr och klockspel från ACE-Step. Planets mjuka brus vid start, ett «ding-dong» i högtalarna, rullväskor och myntklirr från Stable Audio. Korta utrop från Orpheus («Gate B öppen!»).

## Motor
Tycoonmotorn från Pixel Pizza (pizzeria) med världskartan och offline-intäkterna från Hotel Tycoon och Roller Coaster Builder

## Konkurrensen i App Store (App Store-data)
- Airport Security: Fly Safe (Kwalee Ltd): 456638 betyg, 4.7★, Free
- Airport City Manager Simulator (Game Insight UAB): 60129 betyg, 4.6★, Free
- Airport Master - Plane Tycoon (Panteon Yazilim Oyun Egitim Teknolojileri ve Hizmetleri Sanayi Ticaret Anonim Sirketi): 36726 betyg, 4.7★, Free
- Airlines Manager: Plane Tycoon (Playrion SARL): 21836 betyg, 4.6★, Free
- Idle Airplane Inc. Tycoon (Kolibri Games GmbH): 19446 betyg, 4.6★, Free

## Risker
- Många flygplatsspel finns redan, så namnet och skärmdumparna måste visa det mysiga och egna
- Planens rörelser på banan måste kännas levande utan att det blir rörigt
- Liknar Hotel Tycoon, så spelet behöver världskartan och planen som egen kärna

## Varför
Flygplatser lockar en bred publik. Resan från gräsbana till storflygplats ger en tydlig progression, och kartan med rutter ger nya mål varje dag.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
