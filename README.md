# expo-video: a `VideoView` cancels the press of its parent `Pressable` on Android

Reproduction for [expo/expo#54940](https://github.com/expo/expo/issues/54940): on Android, a `Pressable` that wraps a `VideoView` gets `onPressIn` and then `onTouchCancel` instead of `onPress`. Only a tap whose down and up arrive in the same frame gets through, so the bug shows with a finger and with `adb shell input swipe x y x y 100`, and hides behind `adb shell input tap`.

Reproduced on 12/05/26 on an Android 17 emulator with expo 58.1.1 and expo-video 58.0.14. The screen, the cases and the scripts are independent of the issue's reproducer, and the results cover `nativeControls` on and off, a `VideoView` with `pointerEvents="none"` and a working workaround. A fix is proposed in [expo/expo#54989](https://github.com/expo/expo/pull/54989); the [Fix](#fix) section has the before and after runs.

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

A development build is required. `package.json` makes expo-video build from source (`expo.autolinking.android.buildFromSource`), so a change in `node_modules/expo-video/android` takes effect on the next `npx expo run:android`; SDK 58 would use the precompiled artifact otherwise. On the screen, press each dashed box with a finger: the counters under the `VideoView` boxes show `pressIn` and `touchCancel` going up and `press` staying, while the plain `View` box counts a `press` every time.

`tools/press.sh <name>` does it on the attached emulator: one instant `adb shell input tap` on every box, then one 100 ms press (`input swipe x y x y 100`), one 400 ms press and one 150 ms press that moves 3 px, with a screenshot after each round in `media/<name>/` and the counters in `media/<name>/log.txt`. `tools/record.sh <name>` records the screen while it runs.

## What the screen shows

Five `Pressable`s of the same size, each with `onPressIn`, `onPress`, `onPressOut`, `onTouchStart`, `onTouchEnd` and `onTouchCancel` counters printed under it, then two `VideoView`s with their own touch counters and no `Pressable`:

| Case | Child of the `Pressable` |
| --- | --- |
| A | `VideoView` with `nativeControls={false}`, the issue's case |
| B | `VideoView` with `nativeControls={true}` |
| C | `VideoView` with `nativeControls={false}` and `pointerEvents="none"` |
| D | a plain `View`, the control |
| E | `VideoView` with `nativeControls={false}` inside a `Pressable` with `pointerEvents="box-only"`, the workaround |
| F | no `Pressable`: `VideoView` with `nativeControls={false}` and its own `onTouchStart`, `onTouchEnd`, `onTouchCancel` (the case of [expo/expo#34630](https://github.com/expo/expo/issues/34630)) |
| G | no `Pressable`: the same with `nativeControls={true}` |

Each `VideoView` has its own looping, muted player.

## Results

One press per box per round, counters are cumulative ([media/run/log.txt](media/run/log.txt), [media/results.txt](media/results.txt)). This first run had cases A to E only.

| Round | A: controls off | B: controls on | C: pointerEvents none | D: plain View | E: box-only Pressable |
| --- | --- | --- | --- | --- | --- |
| instant tap | press ✅ | press ✅ | press ✅ | press ✅ | press ✅ |
| 100 ms press | **touchCancel, no press** | **touchCancel, no press** | **touchCancel, no press** | press ✅ | press ✅ |
| 400 ms press | **touchCancel, no press** | **touchCancel, no press** | **touchCancel, no press** | press ✅ | press ✅ |
| 150 ms press moving 3 px | **touchCancel, no press** | **touchCancel, no press** | **touchCancel, no press** | press ✅ | press ✅ |

After all four rounds the `press` counter of A, B and C is still 1 (the instant tap), while D and E are at 4. The 100 ms press on B also shows the native controller for a moment, so the `PlayerView` under the `Pressable` did receive the touch.

## Media

| File | What it is |
| --- | --- |
| [instant-tap-vs-100ms-press.png](media/instant-tap-vs-100ms-press.png) | the counters after the instant taps (left) and after the 100 ms presses (right) |
| [all-rounds.png](media/all-rounds.png) | launch and the four rounds side by side |
| [run/01-launch.png](media/run/01-launch.png) … [run/05-after-3px-moves.png](media/run/05-after-3px-moves.png) | one screenshot per round |
| [run/log.txt](media/run/log.txt) | the counters after every round |
| [run.mp4](media/run.mp4) | screen recording of the whole run |
| [run.gif](media/run.gif) | the four press rounds as a GIF |
| [before-vs-after-100ms-presses.png](media/before-vs-after-100ms-presses.png) | after the 100 ms presses, stock expo-video (left) and with the fix (right) |
| [before-vs-after-3px-moves.png](media/before-vs-after-3px-moves.png) | the same after the final round |
| [before/](media/before/), [after/](media/after/) | screenshots and counters of the two runs in the [Fix](#fix) section |
| [before.mp4](media/before.mp4), [after.mp4](media/after.mp4), [before.gif](media/before.gif), [after.gif](media/after.gif) | recordings of those runs |
| [results.txt](media/results.txt), [versions.txt](media/versions.txt) | results tables and environment |

![After the instant taps every box counts a press; after the 100 ms presses the VideoView boxes count a touchCancel instead](media/instant-tap-vs-100ms-press.png)

## Recording

Instant taps, 100 ms presses, 400 ms presses, then presses that move 3 px, each on A to E in turn:

<img src="media/run.gif" width="300" alt="The four press rounds on the Android 17 emulator" />

## Cause

[`VideoView.kt`](https://github.com/expo/expo/blob/main/packages/expo-video/android/src/main/java/expo/modules/video/VideoView.kt) sends every `MotionEvent` it receives to JavaScript itself, through `reactNativeEventDispatcher.dispatchMotionEvent`: from `onTouchEvent` when the native controls are off, and from `onInterceptTouchEvent` when they are on. That was added in [expo/expo#35479](https://github.com/expo/expo/pull/35479) because React Native's own touch delivery never reached the view: `TouchTargetHelper` walks down to the deepest view under the finger and back up to the first view with a positive id, and the inflated `PlayerView` has an Android resource id, so the touch goes to a tag no React component owns.

The re-dispatched stream breaks a `Pressable` in two ways. When the `Pressable` becomes the JS responder, React Native's `JSResponderHandler` makes it intercept the next event that is not an `UP`; Android then delivers `ACTION_CANCEL` to the `VideoView`, which forwards it to JavaScript as `touchCancel`, and the press is terminated. And the `MotionEvent` a child receives is in the child's own coordinates, so the `pageX`/`pageY` sent to JavaScript are relative to the `VideoView`; on the first `MOVE`, `Pressability` sees the touch outside the responder's region and leaves the press. An instant tap has no `MOVE`, so neither happens. `pointerEvents="none"` on the `VideoView` changes nothing because Expo views do not apply it natively.

## Fix

[expo/expo#54989](https://github.com/expo/expo/pull/54989) makes `VideoView` implement `ReactPointerEventsView` with `PointerEvents.BOX_ONLY`, so `TouchTargetHelper` stops at the `VideoView` and React Native's root delivers the normal touch stream to it, and removes the manual re-dispatch. Both runs below use the same app, with expo-video 58.0.14 built from source before and after the patch ([media/before/log.txt](media/before/log.txt), [media/after/log.txt](media/after/log.txt)).

| Case | Before | After |
| --- | --- | --- |
| A `Pressable` > `VideoView`, controls off | press only from the instant tap, **touchCancel** on the other three | press ✅ on all four |
| B `Pressable` > `VideoView`, controls on | press only from the instant tap, **touchCancel** on the other three | press ✅ on all four |
| C `Pressable` > `VideoView`, `pointerEvents="none"` | press only from the instant tap, **touchCancel** on the other three | press ✅ on all four |
| D `Pressable` > plain `View` | press ✅ on all four | press ✅ on all four |
| E box-only `Pressable` > `VideoView` | press ✅ on all four | press ✅ on all four |
| F `VideoView` with its own touch handlers, controls off | touchStart and touchEnd on all four | touchStart and touchEnd on all four |
| G the same with controls on | touchStart and touchEnd on all four | touchStart and touchEnd on all four |

F and G show that the fix keeps the touch events of expo/expo#34630 working, and a tap on B or G still shows the native controls.

After the 100 ms presses, before (left) and after (right):

![After the 100 ms presses: before, the VideoView boxes count a touchCancel and no press; after, every box counts a press](media/before-vs-after-100ms-presses.png)

Before (left) and after (right), the four press rounds:

<img src="media/before.gif" width="260" alt="Stock expo-video: the VideoView boxes count touchCancel" /> <img src="media/after.gif" width="260" alt="With the fix: every box counts a press" />

## Workaround

Until the fix ships, `pointerEvents="box-only"` on the `Pressable` (case E): the `Pressable` then takes the touch itself and never hands it to the `VideoView`, and `onPress` fires on every press. Two things that do not help: `pointerEvents="none"` on the `VideoView` (case C), and a transparent `View` with `StyleSheet.absoluteFill` laid over the `VideoView` inside the `Pressable`, which was cancelled the same way as A in an earlier run (the touch falls through to the native view).

## Notes

- The counters are also exposed as `accessibilityLabel`s so `tools/ui.py` can read them with `uiautomator dump`.
- The app asks for the nearby devices permission on first launch; that comes from expo-video's casting support and is unrelated.
