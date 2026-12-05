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

