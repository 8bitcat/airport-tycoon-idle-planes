# Ljud i Airport Tycoon: Idle Planes

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/terminal.m4a | 89.4 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art small island airport tycoon game, high quality, light cheerful travel music, warm acoustic guitar fingerpicking with bright glockenspiel melody, soft shaker and gentle brushed snare, round upright bass, sunny holiday departure morning, breezy and hopeful, seamless loop, G major, 100 bpm |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/landa.m4a | 2.79 s | A small propeller airplane landing on a grass airstrip: engine humming down, soft wheels bumping on turf, propeller winding down, short, outdoor foley |
| sfx/lyft.m4a | 2.38 s | A small airplane taking off: engine revving up to a smooth roar and a soft whoosh passing by, fading into the sky, short, outdoor foley |
| sfx/tanka.m4a | 1.05 s | Refueling a small airplane: fuel hose nozzle clunk and a short liquid gurgle glug, close up foley, isolated |
| sfx/dingdong.m4a | 1.54 s | A friendly two tone airport public address chime, soft electric piano ding dong, high then low, clean, isolated |
| sfx/vaska.m4a | 0.92 s | A rolling suitcase with small plastic wheels being pulled over a smooth tiled floor, short, close up foley, isolated |
| sfx/stampel.m4a | 0.32 s | A check in desk: a rubber stamp thump on paper and a small boarding pass printer whirr, short, close up foley, isolated |
| sfx/skanner.m4a | 0.39 s | An airport security scanner: a short soft electronic double beep and a conveyor belt hum, friendly, close up, isolated |
| sfx/hjarta.m4a | 0.53 s | A short happy sparkle, two soft rising bell tones with a warm twinkle, a traveler is delighted, cozy video game, isolated |
| sfx/oj.m4a | 0.25 s | A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy video game, isolated |
| sfx/bygg.m4a | 1.28 s | A few quick hammer taps on metal and wood and a short power drill whirr, something small being built, cheerful, short, close up foley |
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kassa.m4a | 1.20 s | A cash register ringing: a bright bell ding and the drawer sliding open with coins jingling, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/fanfar.m4a | 2.06 s | Short cheerful brass fanfare jingle, bright trumpets and glockenspiel playing a quick rising happy melody ending on a major chord, the airport reaches a new level, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
