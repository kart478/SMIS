import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SMIS</Text>
      <Text style={styles.description}>
        A secure, multi-school platform for Ghanaian learning communities.
      </Text>
      <Text style={styles.status}>Platform foundation in progress</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: "#f5f7f5",
  },
  title: {
    color: "#17231e",
    fontSize: 44,
    fontWeight: "700",
    letterSpacing: -2,
  },
  description: {
    maxWidth: 340,
    marginTop: 16,
    color: "#52635a",
    fontSize: 18,
    lineHeight: 28,
    textAlign: "center",
  },
  status: {
    marginTop: 24,
    color: "#43735c",
    fontSize: 14,
    fontWeight: "600",
  },
});
