import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
  primary: '#111413',        // Onyx Noir (Logo Monogram 'A' & Luxury Wordmark)
  primaryDark: '#080A09',    // Deep Royal Obsidian
  primaryLight: '#F5F2ED',   // Warm Champagne Silk Tint
  secondary: '#C5A059',      // Fine Imperial Champagne Gold (Luxury Jewelry Accent)
  secondaryDark: '#967634',  // Burnished Antique Gold
  accent: '#C5A059',         // Fine Champagne Gold
  accentDark: '#967634',     // Deep Bronze Gold
  accentLight: '#FBF6EE',    // Pale Gold Alabaster
  sage: '#7C9885',           // Signature Sage Green (Logo Ribbon 'S')
  sageLight: '#EDF3F0',      // Soft Sage Pearl
  sparkle: '#DFC08A',        // Logo 4-point Diamond Star Accent
  success: '#2E5A44',        // Imperial Jade Emerald
  warning: '#C28434',        // Warm Topaz Gold
  danger: '#B53E3E',         // Deep Ruby Crimson
  background: '#FAF8F5',     // Ivory Velvet / Silk Alabaster Canvas
  surface: '#FFFFFF',        // Pure White Vitrine Showcase
  surfaceSubtle: '#F4EFE6',  // Champagne-tinted Neutral Surface
  border: '#E8E2D6',         // Fine Jewelry Showcase Border
  borderGold: '#DFD3C2',     // Delicate Gold Accent Border
  borderDark: '#CDC7BD',     // Medium Pearl Border
  text: '#111413',           // Onyx Noir Text
  textMuted: '#5F6662',      // Cashmere Slate Muted Text
  textLight: '#949995',      // Soft Pearl Slate
  white: '#FFFFFF',
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#141816',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: COLORS.text,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  headingLarge: {
    fontSize: 24,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: COLORS.text,
    letterSpacing: 0.8,
  },
  headingMedium: {
    fontSize: 18,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  bodyRegular: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 21,
    letterSpacing: 0.2,
  },
});
