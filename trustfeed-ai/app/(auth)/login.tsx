// app/(auth)/login.tsx
import React, { useState } from "react";
import {
  View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text, Button, Input, Card } from "@/components/ui";
import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";
import { Colors } from "@/constants";

export default function LoginScreen() {
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      router.replace("/(tabs)/feed");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text variant="h2">Welcome back 👋</Text>
            <Text variant="body" color={colors.subtext} style={{ marginTop: 6 }}>
              Sign in to your TrustFeed AI account
            </Text>
          </View>

          <Card>
            <View style={{ gap: 16 }}>
              <Input
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                leftIcon={<Ionicons name="mail-outline" size={18} color={colors.muted} />}
              />
              <Input
                label="Password"
                placeholder="Your password"
                value={password}
                onChangeText={setPassword}
                isPassword
                leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.muted} />}
              />

              {error ? (
                <View style={[styles.errorBox, { borderColor: Colors.trustLow + "60" }]}>
                  <Ionicons name="alert-circle" size={16} color={Colors.trustLow} />
                  <Text variant="caption" color={Colors.trustLow}>{error}</Text>
                </View>
              ) : null}

              <TouchableOpacity style={{ alignSelf: "flex-end" }}>
                <Text variant="caption" color={Colors.primary}>Forgot password?</Text>
              </TouchableOpacity>

              <Button loading={loading} onPress={handleLogin} size="lg">
                Sign In
              </Button>
            </View>
          </Card>

          {/* Signup link */}
          <View style={styles.signupRow}>
            <Text variant="body" color={colors.subtext}>Don&apos;t have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/signup")}>
              <Text variant="body" color={Colors.primary}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, gap: 24 },
  back:   { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  header: { gap: 4, marginBottom: 4 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    backgroundColor: Colors.trustLow + "15",
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
