import { Redirect } from "expo-router";
import { useApp } from "@/contexts/AppContext";
import { View, ActivityIndicator } from "react-native";
import { Colors } from "@/constants/colors";

export default function Index() {
  const { hasCompletedOnboarding, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (hasCompletedOnboarding) {
    return <Redirect href="/(tabs)/discover" />;
  }

  return <Redirect href="/onboarding" />;
}
