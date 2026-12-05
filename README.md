# expo-video: a `VideoView` cancels the press of its parent `Pressable` on Android

Reproduction for [expo/expo#54940](https://github.com/expo/expo/issues/54940): on Android, a `Pressable` that wraps a `VideoView` gets `onPressIn` and then `onTouchCancel` instead of `onPress`. Only a tap whose down and up arrive in the same frame gets through, so the bug shows with a finger and with `adb shell input swipe x y x y 100`, and hides behind `adb shell input tap`.

Reproduced on 12/05/26 on an Android 17 emulator with expo 58.1.1 and expo-video 58.0.14. The screen, the cases and the scripts are independent of the issue's reproducer, and the results cover `nativeControls` on and off, a `VideoView` with `pointerEvents="none"` and a working workaround.

## Versions

| | |
| --- | --- |
| expo | 58.1.1 |
| expo-video | 58.0.14 |
| react-native | 0.88.1 (new architecture, Hermes) |
| react | 19.3.0 |
| Emulator | Medium_Phone_API_37.0, Android 17 (API 37), 1080 × 2400 at 420 dpi |

Full details: [media/versions.txt](media/versions.txt).

## Run it

```sh
npm install
npx expo run:android
```

A development build is required. On the screen, press each dashed box with a finger: the counters under the `VideoView` boxes show `pressIn` and `touchCancel` going up and `press` staying, while the plain `View` box counts a `press` every time.

`tools/press.sh <name>` does it on the attached emulator: one instant `adb shell input tap` on every box, then one 100 ms press (`input swipe x y x y 100`), one 400 ms press and one 150 ms press that moves 3 px, with a screenshot after each round in `media/<name>/` and the counters in `media/<name>/log.txt`. `tools/record.sh <name>` records the screen while it runs.

## What the screen shows

Four `Pressable`s of the same size, each with `onPressIn`, `onPress`, `onPressOut`, `onTouchStart`, `onTouchEnd` and `onTouchCancel` counters printed under it:

| Case | Child of the `Pressable` |
| --- | --- |
| A | `VideoView` with `nativeControls={false}`, the issue's case |
| B | `VideoView` with `nativeControls={true}` |
| C | `VideoView` with `nativeControls={false}` and `pointerEvents="none"` |
| D | a plain `View`, the control |
| E | `VideoView` with `nativeControls={false}` inside a `Pressable` with `pointerEvents="box-only"`, the workaround |

Each `VideoView` has its own looping, muted player.

