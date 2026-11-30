#!/bin/sh
# One command: FIBRE TO FABRIC (Pictogram Motion), 60 s, 1920×1080, 24 fps
#   sh build.sh              voice (if missing), captions, events, picture, mix, master, readcheck, poster
#   VOICE=1 sh build.sh      regenerate the narration
#   WORKERS=4 sh build.sh    more render workers (default 3)
# Needs the Lemo-Opuscar library with the core and voice tiers, and ffmpeg 7+ on PATH (a static build in $LIB/bin is used first).
set -e
LIB=${LIB:-/root/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -x "$LIB/bin/ffmpeg" ] && export PATH="$LIB/bin:$PATH"
PY="$LIB/.venv/bin/python"
NAME=fibre-to-fabric
WORKERS=${WORKERS:-3}
cd "$LIB"
if [ "${VOICE:-0}" = "1" ] || [ ! -f "$HERE/out/voice/L10.wav" ]; then
  "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/out/voice"
fi
"$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/out/voice" --lang en || echo "! speech check did not pass or could not run (see above)"
"$PY" "$HERE/tools/cues.py"                                                      # voice/cues.js + subtitles_en.srt
node core/render/events.mjs "$HERE"                                               # → events.json
node core/render/video.mjs "$HERE" --fps 24 --workers "$WORKERS" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"                                                             # → out/mix.wav
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 24 0
node core/render/readcheck.mjs "$HERE" --step 0.1 > "$HERE/out/readcheck.txt" && echo "readcheck ok" || { grep -v '^OK' "$HERE/out/readcheck.txt" | tail -8; }
node core/render/still.mjs "$HERE" 58 --q nocap=1 --out "$HERE/out/poster" > /dev/null
ffmpeg -v error -y -i "$HERE/out/poster/t_58.jpg" -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
