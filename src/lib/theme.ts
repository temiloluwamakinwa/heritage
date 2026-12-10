import type { TextStyle, ViewStyle } from 'react-native';

// MyRoots design system (from the Stitch design): a warm off-white paper base,
// soft stone neutrals and ONE muted terracotta accent for primary actions.
export const colors = {
  bg: '#FAF8F5',
  card: '#FFFFFF',
  ink: '#262220',
  muted: '#5E5752',
  border: '#E0D8CF',
  primary: '#944B34',
  primaryContainer: '#A85D44',
  primaryText: '#FFFFFF',
  soft: '#F4F0EB',
  softer: '#EDE7E0',
  outline: '#857D77',
  // Status colours stay calm: success uses the ink tone, only errors get colour.
  success: '#5E5752',
  danger: '#B42318',
  noticeBg: '#F4F0EB',
  noticeBorder: '#E0D8CF',
  noticeText: '#262220',
  // Kept for older call sites; no longer a second accent colour.
  accent: '#944B34',
  green: '#5E5752',
};

export const radius = 16;
export const radiusLg = 20;
export const radiusXl = 28;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

// Font families loaded in the root layout (Yrsa for headings, PT Sans for body).
export const fonts = {
  heading: 'Yrsa_700Bold',
  headingSemi: 'Yrsa_600SemiBold',
  body: 'PTSans_400Regular',
  bodyBold: 'PTSans_700Bold',
  mono: 'PTMono_400Regular',
};

// Soft, warm, tactile depth without harsh borders.
export const shadow = {
  sm: {
    shadowColor: '#231916',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  } as ViewStyle,
  md: {
    shadowColor: '#231916',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  } as ViewStyle,
  lg: {
    shadowColor: '#231916',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  } as ViewStyle,
};

export const type: Record<'display' | 'headline' | 'title' | 'body' | 'label', TextStyle> = {
  display: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 36, color: colors.ink },
  headline: { fontFamily: fonts.headingSemi, fontSize: 26, lineHeight: 32, color: colors.ink },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.ink },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 18, color: colors.muted },
};
