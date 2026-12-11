import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { colors, fonts, shadow, space } from '../lib/theme';
import { Text } from './ui';

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.lg, paddingTop: 64, paddingBottom: 48, maxWidth: 480, width: '100%', alignSelf: 'center' }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 22,
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: space.md,
            ...shadow.md,
          }}
        >
          <Text style={{ fontSize: 36 }}>📖</Text>
        </View>
        {eyebrow ? <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 4 }}>{eyebrow}</Text> : null}
        <Text style={{ fontFamily: fonts.heading, fontSize: 36, lineHeight: 42, color: colors.ink }}>{title}</Text>
        {subtitle ? (
          <Text style={{ fontSize: 18, color: colors.muted, marginTop: 8, marginBottom: space.xl, lineHeight: 27 }}>{subtitle}</Text>
        ) : (
          <View style={{ height: space.lg }} />
        )}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: colors.noticeBg, borderColor: colors.noticeBorder, borderWidth: 1, padding: space.md, borderRadius: 14, marginBottom: space.md }}>
      <Text style={{ color: colors.noticeText }}>{children}</Text>
    </View>
  );
}
