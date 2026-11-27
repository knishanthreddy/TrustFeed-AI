// app/+not-found.tsx
import { View } from "react-native";
import { Link, Stack } from "expo-router";
import { Text, Button } from "@/components/ui";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants";

export default function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 20, backgroundColor: colors.bg }}>
        <Ionicons name="compass-outline" size={72} color={colors.muted} />
        <Text variant="h2" style={{ textAlign: "center" }}>Page not found</Text>
        <Text variant="body" color={colors.subtext} style={{ textAlign: "center" }}>
          This route doesn't exist in TrustFeed AI.
        </Text>
        <Link href="/(tabs)/feed" asChild>
          <Button>Go to Feed</Button>
        </Link>
      </View>
    </>
  );
}
