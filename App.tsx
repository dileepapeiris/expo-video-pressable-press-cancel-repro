import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text } from 'react-native';

export default function App() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Pressable around a VideoView</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#fff', padding: 16, paddingTop: 40, gap: 8 },
  title: { color: '#111', fontSize: 18, fontWeight: '700' },
});
