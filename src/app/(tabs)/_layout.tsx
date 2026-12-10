import { Redirect, Tabs } from 'expo-router';
import React, { useEffect } from 'react';
import { type ColorValue } from 'react-native';

import { Text } from '../../components/ui';
import { flushQueue } from '../../lib/queue';
import { useApp } from '../../lib/session';
import { colors, fonts } from '../../lib/theme';

function icon(glyph: string) {
  return ({ color }: { color: ColorValue }) => <Text style={{ fontSize: 22, color }}>{glyph}</Text>;
}

export default function TabsLayout() {
  const { session, loading } = useApp();

  useEffect(() => {
    if (!session) return;
    flushQueue().catch(() => undefined);
    const t = setInterval(() => flushQueue().catch(() => undefined), 30000);
    return () => clearInterval(t);
  }, [session]);

  if (!loading && !session) return <Redirect href="/sign-in" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.ink, fontFamily: fonts.headingSemi, fontSize: 22 },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 13 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, minHeight: 64, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Stories', tabBarIcon: icon('📖') }} />
      <Tabs.Screen name="record" options={{ title: 'Record', tabBarIcon: icon('🎙') }} />
      <Tabs.Screen name="book" options={{ title: 'Book', tabBarIcon: icon('📕') }} />
      <Tabs.Screen name="family" options={{ title: 'Family', tabBarIcon: icon('👪') }} />
    </Tabs>
  );
}
