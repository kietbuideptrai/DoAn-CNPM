import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { Language } from "../../../shared/types";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { LocalDataProvider, useLocalData } from "@/context/LocalDataContext";
import { QrSessionProvider, useQrSession } from "@/context/QrSessionContext";
import { createSharedStyles, ThemeProvider, useTheme } from "@/theme";
import { isDemoMode } from "@/api/client";
import { useTranslation } from "@/utils/i18n";
import { languages } from "@/utils/languages";

function AppNavigator() {
  const { isLoading, language, setLanguage } = useLanguage();
  const { t } = useTranslation();
  const { isLoading: isLocalDataLoading } = useLocalData();
  const { isReady: isQrSessionReady, isLocked: isQrSessionLocked } = useQrSession();
  const { colors, isLoading: isThemeLoading, mode } = useTheme();
  const sharedStyles = createSharedStyles(colors);
  const navigatorStyles = createNavigatorStyles(colors);
  const [startupState, setStartupState] = useState<
    "selecting" | "saving" | "welcome" | "ready"
  >("selecting");
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const languageChoice = selectedLanguage ?? language;
  const [welcomeAnimation] = useState(() => new Animated.Value(0));
  const isChoosingLanguage = useRef(false);
  const startupStyles = createStartupStyles(colors);

  useEffect(() => {
    if (startupState !== "welcome") {
      return;
    }

    welcomeAnimation.setValue(0);
    Animated.timing(welcomeAnimation, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start();

    const timeout = setTimeout(() => setStartupState("ready"), 2200);
    return () => clearTimeout(timeout);
  }, [startupState, welcomeAnimation]);

  // Mở từ QR/deep link hiện vật thì bỏ qua màn chọn ngôn ngữ + chào mừng
  // để vào thẳng trang thuyết minh.
  useEffect(() => {
    let isActive = true;
    void Linking.getInitialURL().then((url) => {
      if (isActive && url && url.includes("/artifacts/")) {
        setStartupState("ready");
      }
    });
    return () => {
      isActive = false;
    };
  }, []);

  async function handleConfirmLanguage() {
    if (isChoosingLanguage.current) {
      return;
    }

    isChoosingLanguage.current = true;
    setStartupState("saving");
    try {
      await setLanguage(languageChoice);
      setStartupState("welcome");
    } finally {
      isChoosingLanguage.current = false;
    }
  }

  // Luôn mount Stack để expo-router nhận deep link ngay khi mở app;
  // màn tải/chọn ngôn ngữ/chào mừng chỉ là lớp phủ bên trên.
  let overlay: ReactNode = null;
  if (isQrSessionReady && isQrSessionLocked) {
    overlay = (
      <SafeAreaView style={startupStyles.screen}>
        <StatusBar style={mode === "dark" ? "light" : "dark"} />
        <View style={startupStyles.lockedContent}>
          <Text accessibilityRole="header" style={startupStyles.lockedTitle}>
            Phiên xem hiện vật đã kết thúc
          </Text>
          <Text accessibilityRole="text" style={startupStyles.lockedMessage}>
            Để xem lại, hãy mở camera điện thoại và quét lại mã QR trên trang
            web.
          </Text>
        </View>
      </SafeAreaView>
    );
  } else if (isLoading || isLocalDataLoading || isThemeLoading) {
    overlay = (
      <View
        style={[
          sharedStyles.screen,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <ActivityIndicator color={colors.primary} size="large" />
        <Text accessibilityRole="text" style={{ color: colors.muted }}>
          {t("loadingApp")}
        </Text>
      </View>
    );
  } else if (startupState === "selecting" || startupState === "saving") {
    overlay = (
      <SafeAreaView style={startupStyles.screen}>
        <StatusBar style={mode === "dark" ? "light" : "dark"} />
        <ScrollView
          contentContainerStyle={startupStyles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={startupStyles.title}>{t("startupPrompt")}</Text>
          <View style={startupStyles.languageList}>
            {languages.map((item) => {
              const isSelected = languageChoice === item.code;
              return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: isSelected,
                      disabled: startupState === "saving",
                    }}
                    disabled={startupState === "saving"}
                    key={item.code}
                    onPress={() => setSelectedLanguage(item.code)}
                    style={({ pressed }) => [
                      startupStyles.languageOption,
                      isSelected && startupStyles.selectedLanguageOption,
                      pressed && startupStyles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        startupStyles.languageLabel,
                        isSelected && startupStyles.selectedLanguageLabel,
                      ]}
                    >
                      {item.label}
                    </Text>
                    {isSelected ? (
                      <Text style={startupStyles.selectedMark}>✓</Text>
                    ) : null}
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={startupState === "saving"}
            onPress={() => void handleConfirmLanguage()}
            style={({ pressed }) => [
              startupStyles.confirmButton,
              pressed && startupStyles.pressed,
              startupState === "saving" && startupStyles.disabledButton,
            ]}
          >
            {startupState === "saving" ? (
              <ActivityIndicator color={colors.paper} />
            ) : (
              <Text style={startupStyles.confirmButtonText}>
                {t("confirmLanguage")}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  } else if (startupState === "welcome") {
    overlay = (
      <SafeAreaView style={startupStyles.screen}>
        <StatusBar style={mode === "dark" ? "light" : "dark"} />
        <Animated.View
          accessibilityLiveRegion="polite"
          style={[
            startupStyles.welcomeContent,
            {
              opacity: welcomeAnimation,
              transform: [
                {
                  translateY: welcomeAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text accessibilityRole="header" style={startupStyles.welcomeText}>
            {t("welcomeGreeting")}
          </Text>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <View style={navigatorStyles.container}>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      {isDemoMode() ? (
        <View accessibilityRole="text" style={navigatorStyles.demoNotice}>
          <Text style={navigatorStyles.demoNoticeText}>
            {t("demoModeNotice")}
          </Text>
        </View>
      ) : null}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.paper },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="artifacts/[slug]"
          options={{ title: t("artifactDetails") }}
        />
        <Stack.Screen name="translate" options={{ title: t("translatePhrase") }} />
        <Stack.Screen
          name="translation-history"
          options={{ title: t("translationHistory") }}
        />
      </Stack>
      {overlay ? (
        <View style={StyleSheet.absoluteFill}>{overlay}</View>
      ) : null}
    </View>
  );
}

function createNavigatorStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    demoNotice: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      backgroundColor: colors.highlight,
    },
    demoNoticeText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "600",
      textAlign: "center",
    },
  });
}

function createStartupStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 32 },
  title: { marginBottom: 24, color: colors.ink, fontSize: 26, fontWeight: "800", textAlign: "center" },
  languageList: { overflow: "hidden", borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.paper },
  languageOption: { minHeight: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  selectedLanguageOption: { backgroundColor: colors.highlight },
  languageLabel: { color: colors.ink, fontSize: 17 },
  selectedLanguageLabel: { color: colors.primary, fontWeight: "700" },
  selectedMark: { color: colors.primary, fontSize: 20, fontWeight: "700" },
  confirmButton: { minHeight: 50, alignItems: "center", justifyContent: "center", marginTop: 20, borderRadius: 12, backgroundColor: colors.primary },
  confirmButtonText: { color: colors.paper, fontSize: 16, fontWeight: "700" },
  disabledButton: { opacity: 0.7 },
  pressed: { opacity: 0.75 },
  welcomeContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  welcomeText: { color: colors.ink, fontSize: 28, fontWeight: "800", lineHeight: 40, textAlign: "center" },
  lockedContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  lockedTitle: { marginBottom: 12, color: colors.ink, fontSize: 24, fontWeight: "800", textAlign: "center" },
  lockedMessage: { color: colors.muted, fontSize: 16, lineHeight: 24, textAlign: "center" },
});
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <LocalDataProvider>
          <QrSessionProvider>
            <ThemeProvider>
              <AppNavigator />
            </ThemeProvider>
          </QrSessionProvider>
        </LocalDataProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
