# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Airport Tycoon: Idle Planes har bara en variant.
#   . ios-linux/variant.sh [airport]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-airport}
case "$VARIANT" in
  airport) APPNAMN=AirportTycoon; BUNDLE=io.eightbitcat.airporttycoonidleplanes; APPID=6850307586; NAMN="Airport Tycoon: Idle Planes"; SCHEMA=airporttycoon ;;
  *) echo "okänd variant «$VARIANT» (airport)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
