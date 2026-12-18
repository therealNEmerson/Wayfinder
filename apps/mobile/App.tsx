import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#16324f',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: '#334155',
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default function App() {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Wayfinder
      </Text>
      <Text style={styles.subtitle}>Campus wayfinding starts here.</Text>
      <StatusBar style="auto" />
    </View>
  );
}
