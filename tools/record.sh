#!/bin/bash
# Records the emulator screen while tools/press.sh runs. Usage: tools/record.sh <name>
set -u
cd "$(dirname "$0")/.."
NAME=${1:-run}
adb shell screenrecord --time-limit 150 /sdcard/$NAME.mp4 &
REC=$!
sleep 1
tools/press.sh "$NAME"
sleep 1
adb shell pkill -INT screenrecord
wait $REC 2>/dev/null
sleep 2
adb pull /sdcard/$NAME.mp4 media/$NAME.mp4
