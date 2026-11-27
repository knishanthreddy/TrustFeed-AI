// app/_layout.tsx
import "react-native-url-polyfill/auto";
import "../global.css";
import React, { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Linking from "expo-linking";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { PreferencesProvider } from "@/context/PreferencesContext";

// Keep splash visible while fonts load
SplashScreen.preventAutoHideAsync();

function AppLayout() {
  const { isDark, colors } = useTheme();
  const router = useRouter();

  useEffect(() => {
    // Android Share Intent & Custom Scheme Handler
    const handleDeepLink = (event: { url: string }) => {
      try {
        const data = Linking.parse(event.url);
        if (data.queryParams?.url || data.queryParams?.text || data.queryParams?.image) {
          router.push({
            pathname: "/content-preview",
            params: {
              sharedUrl: data.queryParams.url as string,
              sharedText: data.queryParams.text as string,
              sharedImage: data.queryParams.image as string,
            },
          });
        }
      } catch (err) {
        console.warn("Failed to parse incoming deep link:", err);
      }
    };

    const sub = Linking.addEventListener("url", handleDeepLink);
    Linking.getInitialURL().then((initialUrl) => {
      if (initialUrl) handleDeepLink({ url: initialUrl });
    });

    return () => sub.remove();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold", fontSize: 17 },
          contentStyle: { backgroundColor: colors.bg },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="content-preview"
          options={{
            title: "Content Submission & Preview",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            title: "Settings & Preferences",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="compose"
          options={{
            title: "Create Post",
            headerShown: true,
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="image-verifier"
          options={{
            title: "Image Forensics & AI Check",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="fact-check-detail"
          options={{
            title: "AI Fact-Check Inspection",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <PreferencesProvider>
              <AppLayout />
            </PreferencesProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
