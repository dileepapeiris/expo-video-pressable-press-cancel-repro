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
  while read -r c x y; do
    if [ "$ms" = tap ]; then adb shell input tap "$x" "$y" < /dev/null; else adb shell input swipe "$x" "$y" $((x + dx)) $((y + dx)) "$ms" < /dev/null; fi
    sleep 1
  done <<< "$CENTERS"
}

say "device: $(adb shell getprop ro.product.model | tr -d '\r'), Android $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
say "expo-video $(node -p "require('./node_modules/expo-video/package.json').version"), expo $(node -p "require('./node_modules/expo/package.json').version"), react-native $(node -p "require('./node_modules/react-native/package.json').version")"
adb shell am force-stop $PKG
adb shell am start -n $PKG/.MainActivity > /dev/null
for _ in $(seq 1 40); do ui center 'target G' > /dev/null 2>&1 && break; sleep 1; done
sleep 3
CENTERS=$(ui centers)
shot 01-launch; say "== at launch =="; counters

press_all 0 tap; shot 02-after-instant-taps
say "== after one instant tap (adb shell input tap) on each box =="; counters

press_all 0 100; shot 03-after-100ms-presses
say "== after one 100 ms press (input swipe x y x y 100) on each box =="; counters

press_all 0 400; shot 04-after-400ms-presses
say "== after one 400 ms press on each box =="; counters

press_all 3 150; shot 05-after-3px-moves
say "== after one 150 ms press that moves 3 px on each box =="; counters
