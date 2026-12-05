import { useVideoPlayer, VideoView } from "expo-video";
import { StatusBar } from "expo-status-bar";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const SOURCE =
  "https://storage.googleapis.com/exoplayer-test-media-0/BigBuckBunny_320x180.mp4";

type Counts = Record<
  "pressIn" | "press" | "pressOut" | "touchStart" | "touchEnd" | "touchCancel",
  number
>;
const zero: Counts = {
  pressIn: 0,
  press: 0,
  pressOut: 0,
  touchStart: 0,
  touchEnd: 0,
  touchCancel: 0,
};

function Case({
  id,
  title,
  boxOnly,
  children,
}: {
  id: string;
  title: string;
  boxOnly?: boolean;
  children: ReactNode;
}) {
  const [counts, setCounts] = useState<Counts>(zero);
  const bump = (key: keyof Counts) => () =>
    setCounts((c) => ({ ...c, [key]: c[key] + 1 }));
  const summary = `${id}: pressIn ${counts.pressIn} press ${counts.press} pressOut ${counts.pressOut} touchStart ${counts.touchStart} touchEnd ${counts.touchEnd} touchCancel ${counts.touchCancel}`;
  return (
    <View style={styles.caseBlock}>
      <Text style={styles.caseTitle}>
        {id}. {title}
      </Text>
      <Pressable
        accessibilityLabel={`target ${id}`}
        pointerEvents={boxOnly ? "box-only" : "auto"}
        style={styles.target}
        onPressIn={bump("pressIn")}
        onPress={bump("press")}
        onPressOut={bump("pressOut")}
        onTouchStart={bump("touchStart")}
        onTouchEnd={bump("touchEnd")}
        onTouchCancel={bump("touchCancel")}
      >
        {children}
      </Pressable>
      <Text accessibilityLabel={summary} style={styles.counts}>
        pressIn {counts.pressIn} · press {counts.press} · pressOut{" "}
        {counts.pressOut}
        {"\n"}touchStart {counts.touchStart} · touchEnd {counts.touchEnd} ·
        touchCancel {counts.touchCancel}
      </Text>
    </View>
  );
}

function VideoCase({
  id,
  title,
  nativeControls,
}: {
  id: string;
  title: string;
  nativeControls: boolean;
}) {
  const [counts, setCounts] = useState<Counts>(zero);
  const bump = (key: keyof Counts) => () =>
    setCounts((c) => ({ ...c, [key]: c[key] + 1 }));
  const player = usePlayingVideo();
  const summary = `${id}: pressIn ${counts.pressIn} press ${counts.press} pressOut ${counts.pressOut} touchStart ${counts.touchStart} touchEnd ${counts.touchEnd} touchCancel ${counts.touchCancel}`;
  return (
    <View style={styles.caseBlock}>
      <Text style={styles.caseTitle}>
        {id}. {title}
      </Text>
      <VideoView
        accessibilityLabel={`target ${id}`}
        style={styles.target}
        player={player}
        nativeControls={nativeControls}
        onTouchStart={bump("touchStart")}
        onTouchEnd={bump("touchEnd")}
        onTouchCancel={bump("touchCancel")}
      />
      <Text accessibilityLabel={summary} style={styles.counts}>
        touchStart {counts.touchStart} · touchEnd {counts.touchEnd} ·
        touchCancel {counts.touchCancel} (no Pressable)
      </Text>
    </View>
  );
}

function usePlayingVideo() {
  return useVideoPlayer(SOURCE, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
}

export default function App() {
  const playerA = usePlayingVideo();
  const playerB = usePlayingVideo();
  const playerC = usePlayingVideo();
  const playerE = usePlayingVideo();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Pressable around a VideoView</Text>
      <Case id="A" title="VideoView, nativeControls={false}">
        <VideoView
          style={styles.fill}
          player={playerA}
          nativeControls={false}
        />
      </Case>
      <Case id="B" title="VideoView, nativeControls={true}">
        <VideoView style={styles.fill} player={playerB} nativeControls />
      </Case>
      <Case
        id="C"
        title='VideoView, nativeControls={false}, pointerEvents="none"'
      >
        <VideoView
          style={styles.fill}
          player={playerC}
          nativeControls={false}
          pointerEvents="none"
        />
      </Case>
      <Case id="D" title="plain View (control)">
        <View style={[styles.fill, styles.plain]} />
      </Case>
      <Case
        id="E"
        title='VideoView, nativeControls={false}, Pressable pointerEvents="box-only"'
        boxOnly
      >
        <VideoView
          style={styles.fill}
          player={playerE}
          nativeControls={false}
        />
      </Case>
      <VideoCase
        id="F"
        title="VideoView with its own onTouch handlers, nativeControls={false}"
        nativeControls={false}
      />
      <VideoCase
        id="G"
        title="VideoView with its own onTouch handlers, nativeControls={true}"
        nativeControls
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: "#fff", padding: 16, paddingTop: 36, gap: 4 },
  title: { color: "#111", fontSize: 18, fontWeight: "700" },
  caseBlock: { gap: 2 },
  caseTitle: { color: "#111", fontSize: 13, fontWeight: "600" },
  target: {
    width: 240,
    height: 56,
    borderWidth: 2,
    borderColor: "#f59e0b",
    borderStyle: "dashed",
  },
  fill: { flex: 1 },
  plain: { backgroundColor: "#4a90d9" },
  counts: {
    color: "#b45309",
    fontFamily: "monospace",
    fontSize: 11,
    lineHeight: 14,
  },
});
