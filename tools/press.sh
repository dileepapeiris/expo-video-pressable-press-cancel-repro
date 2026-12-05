#!/bin/bash
# Presses every case's box with three kinds of press and prints the counters the screen shows after each
# round. Screenshots go to media/<name>/, the counter readings to media/<name>/log.txt.
# Usage: tools/press.sh <name>
set -u
cd "$(dirname "$0")/.."
NAME=${1:-run}
OUT=media/$NAME
PKG=com.dileepapeiris.expovideopressablepresscancelrepro
mkdir -p "$OUT"
: > "$OUT/log.txt"

say() { echo "$*" | tee -a "$OUT/log.txt"; }
ui() { python3 -I tools/ui.py "$@"; }
shot() { adb exec-out screencap -p > "$OUT/$1.png"; }
counters() { ui counters | tee -a "$OUT/log.txt"; }
press_all() {
  local dx=$1 ms=$2
  for c in A B C D E; do
    read -r x y < <(ui center "target $c")
    if [ "$ms" = tap ]; then adb shell input tap "$x" "$y"; else adb shell input swipe "$x" "$y" $((x + dx)) $((y + dx)) "$ms"; fi
    sleep 1.2
  done
}

