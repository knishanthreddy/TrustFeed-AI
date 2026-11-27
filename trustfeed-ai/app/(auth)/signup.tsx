// app/(auth)/signup.tsx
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

export default function SignupScreen() {
  const { colors } = useTheme();
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={styles.successWrap}>
          <View style={[styles.successIcon, { backgroundColor: Colors.trustHigh + "20" }]}>
            <Ionicons name="checkmark-circle" size={64} color={Colors.trustHigh} />
          </View>
          <Text variant="h2" style={{ textAlign: "center" }}>Account Created! 🎉</Text>
          <Text variant="body" color={colors.subtext} style={{ textAlign: "center" }}>
            Check your email for a confirmation link, then sign in.
          </Text>
          <Button onPress={() => router.replace("/(auth)/login")} size="lg">
            Go to Sign In
          </Button>
        </View>
      </SafeAreaView>
    );
  }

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
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text variant="h2">Create account</Text>
            <Text variant="body" color={colors.subtext} style={{ marginTop: 6 }}>
              Join TrustFeed AI — the trusted social network.
            </Text>
          </View>

          <Card>
            <View style={{ gap: 16 }}>
              <Input
                label="Full name"
                placeholder="Your full name"
                value={name}
                onChangeText={setName}
                leftIcon={<Ionicons name="person-outline" size={18} color={colors.muted} />}
              />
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
                placeholder="At least 8 characters"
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

              <Button loading={loading} onPress={handleSignup} size="lg">
                Create Account
              </Button>
            </View>
          </Card>

          <View style={styles.loginRow}>
            <Text variant="body" color={colors.subtext}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
              <Text variant="body" color={Colors.primary}>Sign in</Text>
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
  header: { gap: 4 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    backgroundColor: Colors.trustLow + "15",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  successWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 20,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
});
