import React from 'react';
import { ScrollView, View } from 'react-native';

import { colors, fonts, radius, space } from '../lib/theme';
import { Text } from './ui';
import type { LegalBlock } from '../content/legal';

// Renders the structured legal content (Terms / Privacy) used by src/app/terms.tsx
// and src/app/privacy.tsx, styled with the app's own design system.
export function LegalDoc({ title, updated, blocks }: { title: string; updated: string; blocks: LegalBlock[] }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.lg, paddingBottom: space.xl * 2 }}
    >
      <Text style={{ fontFamily: fonts.heading, fontSize: 26, color: colors.ink, marginBottom: space.xs }}>{title}</Text>
      <Text style={{ color: colors.muted, fontSize: 14, marginBottom: space.lg }}>Last updated: {updated}</Text>

      {blocks.map((block, i) => {
        switch (block.type) {
          case 'notice':
            return (
              <View
                key={i}
                style={{
                  backgroundColor: colors.noticeBg,
                  borderColor: colors.noticeBorder,
                  borderWidth: 1,
                  borderRadius: radius,
                  padding: space.md,
                  marginBottom: space.lg,
                }}
              >
                <Text style={{ color: colors.noticeText, fontSize: 15, lineHeight: 22 }}>{block.text}</Text>
              </View>
            );
          case 'heading':
            return (
              <Text
                key={i}
                style={{ fontFamily: fonts.headingSemi, fontSize: 19, color: colors.ink, marginTop: space.lg, marginBottom: space.sm }}
              >
                {block.text}
              </Text>
            );
          case 'paragraph':
            return (
              <Text key={i} style={{ color: colors.ink, fontSize: 15, lineHeight: 23, marginBottom: space.sm }}>
                {block.text}
              </Text>
            );
          case 'note':
            return (
              <Text key={i} style={{ color: colors.muted, fontSize: 14, lineHeight: 21, fontStyle: 'italic', marginBottom: space.sm }}>
                {block.text}
              </Text>
            );
          case 'bullets':
            return (
              <View key={i} style={{ marginBottom: space.sm }}>
                {block.items.map((item, j) => (
                  <View key={j} style={{ flexDirection: 'row', marginBottom: 6 }}>
                    <Text style={{ color: colors.ink, fontSize: 15, lineHeight: 23, marginRight: 8 }}>{'\u2022'}</Text>
                    <Text style={{ color: colors.ink, fontSize: 15, lineHeight: 23, flex: 1 }}>{item}</Text>
                  </View>
                ))}
              </View>
            );
          case 'table':
            return (
              <View
                key={i}
                style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius, overflow: 'hidden', marginBottom: space.md }}
              >
                <View style={{ flexDirection: 'row', backgroundColor: colors.soft }}>
                  {block.headers.map((h, hi) => (
                    <Text
                      key={hi}
                      style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink, padding: space.sm }}
                    >
                      {h}
                    </Text>
                  ))}
                </View>
                {block.rows.map((row, ri) => (
                  <View
                    key={ri}
                    style={{
                      flexDirection: 'row',
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                      backgroundColor: ri % 2 === 0 ? colors.card : colors.bg,
                    }}
                  >
                    {row.map((cell, ci) => (
                      <Text key={ci} style={{ flex: 1, fontSize: 13, lineHeight: 19, color: colors.ink, padding: space.sm }}>
                        {cell}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            );
          default:
            return null;
        }
      })}
    </ScrollView>
  );
}
