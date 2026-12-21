"""Airport Tycoon: Idle Planes: promptarna till effekterna (Stable Audio Open). Används av gen_ht_sfx.py och ht_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- receptionen och gästerna ----
    "pling": ("A single small brass hotel reception desk bell being tapped once, bright clear ding with a short ring, "
              "close up foley, isolated", 2, NEG_FOLEY),
    "dorr": ("A hotel room wooden door closing gently with a soft latch click, short, close up foley, isolated",
             1, NEG_FOLEY),
    "buss": ("A small old seaside bus arriving and stopping: short engine putter, soft air brake hiss and the doors "
             "opening, distant seagulls, short, foley", 3, NEG_FOLEY),
    "hjarta": ("A short happy sparkle, two soft rising bell tones with a warm twinkle, a guest is delighted, cozy "
               "video game, isolated", 1, NEG_MAGI),
    "oj": ("A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy "
           "video game, isolated", 1, NEG_MUS),
    # ---- städning och bygge ----
    "stad": ("Quick housekeeping: a pillow being fluffed and bed sheets shaken out with a fabric whoosh, short, "
             "close up foley, isolated", 2, NEG_FOLEY),
    "bygg": ("A few quick hammer taps on wood and a short handsaw stroke, a small room being finished, cheerful "
             "carpentry, short, close up foley", 2, NEG_FOLEY),
    # ---- pengarna ----
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kassa": ("An old hotel cash register ringing: a bright bell ding and the drawer sliding open with coins "
              "jingling, close up foley", 2, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "klick": ("A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    # ---- stjärnor ----
    "fanfar": ("Short cheerful brass fanfare jingle, bright trumpets and vibraphone playing a quick rising happy "
               "melody ending on a major chord, the hotel earns a new star, video game", 3, NEG_MUS),
}
