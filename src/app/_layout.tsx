import { PTMono_400Regular } from '@expo-google-fonts/pt-mono';
import { PTSans_400Regular, PTSans_700Bold } from '@expo-google-fonts/pt-sans';
import { Yrsa_600SemiBold, Yrsa_700Bold } from '@expo-google-fonts/yrsa';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppProvider } from '../lib/session';
import { colors, fonts } from '../lib/theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Yrsa_600SemiBold,
    Yrsa_700Bold,
    PTSans_400Regular,
    PTSans_700Bold,
    PTMono_400Regular,
  });

  // If a font fails to load the app still opens, using the system font.
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: fonts.headingSemi, fontSize: 20 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="sign-up" options={{ headerShown: false }} />
        <Stack.Screen name="check-email" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="story/[id]" options={{ title: 'Story', headerBackTitle: 'Back' }} />
        <Stack.Screen name="terms" options={{ title: 'Terms and Conditions', headerBackTitle: 'Back' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy Policy', headerBackTitle: 'Back' }} />
      </Stack>
    </AppProvider>
  );
}
