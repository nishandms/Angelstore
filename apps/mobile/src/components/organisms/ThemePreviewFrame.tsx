import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LayoutBlock } from '@angelstore/shared';
import { COLORS } from '../../theme/styles';

interface ThemePreviewFrameProps {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  bannerTitle?: string;
  bannerSubtitle?: string;
  bannerImageUrl?: string;
  carouselImages?: string[];
  blocks: LayoutBlock[];
  storeName: string;
}

export const ThemePreviewFrame: React.FC<ThemePreviewFrameProps> = ({
  primaryColor,
  accentColor,
  backgroundColor,
  textColor,
  fontFamily,
  bannerTitle,
  bannerSubtitle,
  bannerImageUrl,
  carouselImages,
  blocks,
  storeName,
}) => {
  const enabledBlocks = blocks.filter((b) => b.enabled);
  const activeHeroImg = (carouselImages && carouselImages.length > 0) ? carouselImages[0] : bannerImageUrl;
  const slideCount = (carouselImages && carouselImages.length > 0) ? carouselImages.length : 1;

  return (
    <View style={styles.outerFrame}>
      <View style={styles.phoneSpeaker} />

      <View style={[styles.innerScreen, { backgroundColor }]}>
        {/* Mock Store Header */}
        <View style={[styles.mockHeader, { borderBottomColor: primaryColor + '20' }]}>
          <Text style={[styles.mockStoreName, { color: primaryColor }]}>
            {storeName}
          </Text>
          <View style={styles.mockHeaderIcons}>
            <View style={[styles.mockIcon, { backgroundColor: primaryColor }]} />
            <View style={[styles.mockIcon, { backgroundColor: primaryColor }]} />
          </View>
        </View>

        {/* Mock Hero Section with Carousel Support */}
        <View style={[styles.mockHero, { backgroundColor: primaryColor, position: 'relative', overflow: 'hidden' }]}>
          {Boolean(activeHeroImg) && (
            <Image
              source={{ uri: activeHeroImg }}
              style={[StyleSheet.absoluteFill, { opacity: 0.35 }]}
              resizeMode="cover"
            />
          )}
          <Text style={styles.mockHeroTitle} numberOfLines={1}>
            {bannerTitle || 'Summer Collection'}
          </Text>
          <Text style={styles.mockHeroSubtitle} numberOfLines={1}>
            {bannerSubtitle || 'Shop the new drop'}
          </Text>
          <View style={[styles.mockCta, { backgroundColor: accentColor }]}>
            <Text style={styles.mockCtaText}>Shop Now</Text>
          </View>

          {/* Mini Carousel Dots */}
          {slideCount > 1 && (
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 8, alignItems: 'center' }}>
              {Array.from({ length: Math.min(slideCount, 5) }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === 0 ? 12 : 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: i === 0 ? accentColor : 'rgba(255,255,255,0.4)',
                  }}
                />
              ))}
            </View>
          )}
        </View>

        {/* Mock Blocks */}
        <View style={styles.mockBlocksList}>
          {enabledBlocks.slice(0, 3).map((block, idx) => (
            <View key={idx} style={[styles.mockBlockCard, { backgroundColor: COLORS.surface }]}>
              <View style={[styles.mockBlockDot, { backgroundColor: accentColor }]} />
              <Text style={[styles.mockBlockTitle, { color: textColor }]}>
                {block.title || block.type.toUpperCase()}
              </Text>
            </View>
          ))}
        </View>

        {/* Live Font & Color Badge */}
        <View style={styles.pillContainer}>
          <Text style={styles.pillText}>
            🎨 {primaryColor} • {fontFamily}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerFrame: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 10,
    alignItems: 'center',
    marginVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  phoneSpeaker: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    marginBottom: 8,
  },
  innerScreen: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  mockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  mockStoreName: {
    fontSize: 13,
    fontWeight: '800',
  },
  mockHeaderIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  mockIcon: {
    width: 14,
    height: 14,
    borderRadius: 7,
    opacity: 0.8,
  },
  mockHero: {
    padding: 14,
    alignItems: 'center',
  },
  mockHeroTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  mockHeroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  mockCta: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  mockCtaText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  mockBlocksList: {
    padding: 10,
    gap: 6,
  },
  mockBlockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    gap: 8,
  },
  mockBlockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  mockBlockTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  pillContainer: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 4,
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
