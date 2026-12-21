"""Airport Tycoon: Idle Planes: promptarna till effekterna (Stable Audio Open). Används av gen_ht_sfx.py och ht_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- planen ----
    "landa": ("A small propeller airplane landing on a grass airstrip: engine humming down, soft wheels bumping "
              "on turf, propeller winding down, short, outdoor foley", 3, NEG_FOLEY),
    "lyft": ("A small airplane taking off: engine revving up to a smooth roar and a soft whoosh passing by, "
             "fading into the sky, short, outdoor foley", 3, NEG_FOLEY),
    "tanka": ("Refueling a small airplane: fuel hose nozzle clunk and a short liquid gurgle glug, close up foley, "
              "isolated", 2, NEG_FOLEY),
    "dingdong": ("A friendly two tone airport public address chime, soft electric piano ding dong, high then low, "
                 "clean, isolated", 2, NEG_MUS),
    # ---- terminalen och resenärerna ----
    "vaska": ("A rolling suitcase with small plastic wheels being pulled over a smooth tiled floor, short, close up "
              "foley, isolated", 2, NEG_FOLEY),
    "stampel": ("A check in desk: a rubber stamp thump on paper and a small boarding pass printer whirr, short, "
                "close up foley, isolated", 1, NEG_FOLEY),
    "skanner": ("An airport security scanner: a short soft electronic double beep and a conveyor belt hum, "
                "friendly, close up, isolated", 1, NEG_SFX),
    "hjarta": ("A short happy sparkle, two soft rising bell tones with a warm twinkle, a traveler is delighted, cozy "
               "video game, isolated", 1, NEG_MAGI),
    "oj": ("A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy "
           "video game, isolated", 1, NEG_MUS),
    "bygg": ("A few quick hammer taps on metal and wood and a short power drill whirr, something small being "
             "built, cheerful, short, close up foley", 2, NEG_FOLEY),
    # ---- pengarna ----
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kassa": ("A cash register ringing: a bright bell ding and the drawer sliding open with coins jingling, "
              "close up foley", 2, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "klick": ("A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    "fanfar": ("Short cheerful brass fanfare jingle, bright trumpets and glockenspiel playing a quick rising happy "
               "melody ending on a major chord, the airport reaches a new level, video game", 3, NEG_MUS),
}
