import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  Switch,
  Linking,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { Button } from '../components/atoms/Button';
import { Input } from '../components/atoms/Input';
import { ColorSwatch } from '../components/atoms/ColorSwatch';
import { ThemePreviewFrame } from '../components/organisms/ThemePreviewFrame';
import { DEFAULT_THEMES, LayoutBlock } from '@angelstore/shared';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface ThemeSelectorScreenProps {
  onBack: () => void;
}

const STOREFRONT_URL =
  process.env.EXPO_PUBLIC_STOREFRONT_URL ||
  (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(':4000', ':3000');

const DEFAULT_HERO_CAROUSEL = [
  'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
];

const HERO_IMAGE_PRESETS = [
  {
    label: 'Luxury Hamper',
    url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Fine Jewellery',
    url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Keepsake Trunk',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Celebration Box',
    url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
  },
];

const DEFAULT_PILLARS = [
  {
    number: 1,
    title: 'Artisanal Hamper Curation',
    description: 'Hand-assembled with gourmet delicacies, handcrafted brass keepsake wares, and regal satin linings.',
  },
  {
    number: 2,
    title: 'Master Goldsmithing',
    description: 'Certified 18K solid gold, BIS hallmarked creations, and hand-selected rare gemstones.',
  },
  {
    number: 3,
    title: 'Custom Keepsake Trunks',
    description: 'Personalized name engravings, custom colorway ribbons, and bespoke wax-sealed celebration cards.',
  },
  {
    number: 4,
    title: 'Insured White-Glove Dispatch',
    description: 'Discreet tamper-proof packaging, temperature-controlled delivery, and 100% transit insurance.',
  },
];

const DEFAULT_BENTO_CARDS = [
  {
    title: 'Wax Seals & Calligraphy',
    description: 'Handwritten notes & custom gold crests.',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=300&q=80',
    ctaText: 'More Details',
  },
  {
    title: 'Hallmarked 18K Gold',
    description: 'BIS certified solid gold craftsmanship.',
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Rare Gemstones',
    description: 'Certified solitaire diamonds & emeralds.',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Keepsake Trunks',
    description: 'Heirloom wooden & velvet trunk boxes.',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Signature Satin Ribbons',
    description: 'Sage green & champagne bow ribbons.',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Cherished Celebrations',
    description: '10,000+ weddings & festive moments.',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  },
];

interface SectionMeta {
  type: string;
  name: string;
  defaultTitle: string;
  defaultSubtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  badge: string;
  description: string;
}

const SECTION_METADATA: Record<string, SectionMeta> = {
  hero: {
    type: 'hero',
    name: 'Hero Banner & Carousel',
    defaultTitle: 'Timeless Luxury For Life Celebrations',
    defaultSubtitle: 'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.',
    icon: 'auto-awesome',
    badge: 'Centerpiece Carousel',
    description: 'Rotating luxury hero carousel with custom headlines, call-to-action button, and photos.',
  },
  categories: {
    type: 'categories',
    name: 'Shop by Category Grid',
    defaultTitle: 'Curated Celebrations by Category',
    defaultSubtitle: 'Discover fresh flowers, gourmet cakes, hampers, and fine jewels.',
    icon: 'category',
    badge: 'Category Cards',
    description: 'Quick-access browsing tiles for all active categories with photos and badge counts.',
  },
  featured_products: {
    type: 'featured_products',
    name: 'New Arrivals & Curated Collections',
    defaultTitle: 'Artisanal Curated Hampers & Fine Keepsakes',
    defaultSubtitle: 'Discover our newest arrivals across fine jewels, curated hampers, and bespoke trunks.',
    icon: 'card-giftcard',
    badge: 'Live Products Grid',
    description: 'Interactive category tabs and live product grid with prices, badges, and Add to Bag.',
  },
  feature_spotlight: {
    type: 'feature_spotlight',
    name: 'The Pillars of Craftsmanship',
    defaultTitle: 'Four Hallmarks of Goldsmithing Excellence',
    defaultSubtitle: '✦ Master Atelier Standards ✦',
    icon: 'diamond',
    badge: '4 Distinctions',
    description: 'Customize the centerpiece jewel photo and edit each of the 4 craftsmanship pillars individually.',
  },
  dark_showcase: {
    type: 'dark_showcase',
    name: 'Signature Jewels & Keepsakes',
    defaultTitle: 'Imperial Crown Jewels & Keepsake Trunks',
    defaultSubtitle: '✦ The Private Vault ✦',
    icon: 'military-tech',
    badge: 'Dark Showcase',
    description: 'Editorial midnight noir showcase highlighting heirloom fine gold and keepsake trunks.',
  },
  craftsmanship_bento: {
    type: 'craftsmanship_bento',
    name: 'Crafted for Beauty and Distinction',
    defaultTitle: 'Six Principles of Heirloom Perfection',
    defaultSubtitle: '✦ Certified Luxury Assurance ✦',
    icon: 'dashboard-customize',
    badge: 'Bento Grid',
    description: 'Customize the 6 hallmark distinction cards with titles, descriptions, and custom photos.',
  },
  occasions_banner: {
    type: 'occasions_banner',
    name: 'Modern Elegance For Every Occasion',
    defaultTitle: 'Modern Elegance For Every Occasion',
    defaultSubtitle: 'Customized trunks with brass wax seals and personalized calligraphy.',
    icon: 'celebration',
    badge: 'Occasions Banner',
    description: 'Customize the celebrations banner headline, buttons, and showcase photo.',
  },
  occasions: {
    type: 'occasions',
    name: 'Celebrations by Occasion',
    defaultTitle: 'Gifts Tailored for Every Occasion',
    defaultSubtitle: 'Birthdays, Anniversaries, Weddings, and Festive Celebrations.',
    icon: 'celebration',
    badge: 'Occasion Tiles',
    description: 'Occasion-based curation tiles with festive celebration imagery and direct gifting links.',
  },
  bestsellers: {
    type: 'bestsellers',
    name: 'Bestselling Celebrations',
    defaultTitle: 'Bestselling Celebrations',
    defaultSubtitle: 'Our most celebrated confections, grand floral bouquets, and signature keepsakes.',
    icon: 'star',
    badge: 'Bestsellers Showcase',
    description: 'Showcase your most popular and bestselling luxury items at the top of the store.',
  },
  sameday: {
    type: 'sameday',
    name: 'Same-Day Express Delivery',
    defaultTitle: 'Same-Day Express Delivery',
    defaultSubtitle: 'Order now for prompt, temperature-controlled delivery directly to their doorstep today.',
    icon: 'bolt',
    badge: 'Express Gifting',
    description: 'Highlight gifts eligible for instant same-day express courier dispatch.',
  },
  personalized: {
    type: 'personalized',
    name: 'Personalized Keepsakes Collection',
    defaultTitle: 'Personalized Gifts Collection',
    defaultSubtitle: 'Immortalize cherished memories with laser-engraved frames, custom initials, and photo keepsakes.',
    icon: 'edit-note',
    badge: 'Bespoke Keepsakes',
    description: 'Customizable gifts with names, initials, messages, and uploaded photos.',
  },
  brand_story: {
    type: 'brand_story',
    name: 'The AngelStore Atelier Heritage',
    defaultTitle: 'Our Centuries-Old Goldsmithing Heritage',
    defaultSubtitle: '✦ The AngelStore Provenance ✦',
    icon: 'history-edu',
    badge: 'Brand Heritage',
    description: 'Your brand storytelling narrative, master artisan dedication, and timeless provenance.',
  },
  reviews: {
    type: 'reviews',
    name: 'Customer Reviews & Trust Badges',
    defaultTitle: 'Cherished by Connoisseurs & Celebrants',
    defaultSubtitle: '✦ Over 10,000+ Five-Star Gifting Moments ✦',
    icon: 'rate-review',
    badge: 'Trust & Reviews',
    description: 'Verified reviews and buyer ratings that build brand confidence.',
  },
  testimonials: {
    type: 'testimonials',
    name: 'Customer Reviews & Trust Badges',
    defaultTitle: 'Cherished by Connoisseurs & Celebrants',
    defaultSubtitle: '✦ Over 10,000+ Five-Star Gifting Moments ✦',
    icon: 'rate-review',
    badge: 'Trust & Reviews',
    description: 'Verified reviews and buyer ratings that build brand confidence.',
  },
  newsletter: {
    type: 'newsletter',
    name: 'Join The AngelStore Salon',
    defaultTitle: 'Join The Private Connoisseur Circle',
    defaultSubtitle: 'Receive VIP access to rare gemstone releases and bespoke trunk launches.',
    icon: 'mail',
    badge: 'VIP Newsletter',
    description: 'Private Salon newsletter subscription with exclusive seasonal invitations.',
  },
};

export const ThemeSelectorScreen: React.FC<ThemeSelectorScreenProps> = ({ onBack }) => {
  const { activeStore, themeConfig, updateTheme, applyPreset, uploadImage } = useStoreManager();

  const [activeTab, setActiveTab] = useState<'sections' | 'colors' | 'presets'>('sections');
  const [expandedSection, setExpandedSection] = useState<string | null>('hero');
  const [showPreviewFrame, setShowPreviewFrame] = useState<boolean>(false);

  // Sub-item editors state
  const [selectedPillarIndex, setSelectedPillarIndex] = useState<number>(0);
  const [selectedBentoCardIndex, setSelectedBentoCardIndex] = useState<number>(0);
  const [customSpotlightUrl, setCustomSpotlightUrl] = useState<string>('');
  const [customOccasionsUrl, setCustomOccasionsUrl] = useState<string>('');
  const [customBentoUrl, setCustomBentoUrl] = useState<string>('');

  // Colors & Typography
  const [primaryColor, setPrimaryColor] = useState(themeConfig?.primaryColor || '#111413');
  const [accentColor, setAccentColor] = useState(themeConfig?.accentColor || '#C5A059');
  const [backgroundColor, setBackgroundColor] = useState(themeConfig?.backgroundColor || '#FAF8F5');
  const [textColor, setTextColor] = useState(themeConfig?.textColor || '#111413');
  const [fontFamily, setFontFamily] = useState(themeConfig?.fontFamily || 'Cormorant Garamond');

  // Hero section states
  const [bannerTitle, setBannerTitle] = useState(
    themeConfig?.bannerTitle || 'Timeless Luxury For Life Celebrations'
  );
  const [bannerSubtitle, setBannerSubtitle] = useState(
    themeConfig?.bannerSubtitle ||
      'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.'
  );
  const [bannerImageUrl, setBannerImageUrl] = useState(
    themeConfig?.bannerImageUrl || DEFAULT_HERO_CAROUSEL[0]
  );
  const [carouselImages, setCarouselImages] = useState<string[]>(DEFAULT_HERO_CAROUSEL);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [ctaText, setCtaText] = useState('Explore Collections');
  const [ctaLink, setCtaLink] = useState('#products');

  // Normalization helper ensuring all 8 sections are always loaded
  const normalizeBlocks = (rawBlocks?: LayoutBlock[]): LayoutBlock[] => {
    const list = rawBlocks && rawBlocks.length > 0 ? [...rawBlocks] : [...DEFAULT_THEMES.minimal.blocks];
    const existingTypes = new Set(list.map((b) => (b.type || '').toLowerCase()));
    const missingDefaults = DEFAULT_THEMES.minimal.blocks.filter(
      (db) => !existingTypes.has((db.type || '').toLowerCase())
    );
    const combined = [...list, ...missingDefaults];
    return combined
      .map((b, idx) => ({
        ...b,
        order: b.order !== undefined ? b.order : idx,
      }))
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  };

  const [blocks, setBlocks] = useState<LayoutBlock[]>(normalizeBlocks(themeConfig?.blocks));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (themeConfig) {
      setPrimaryColor(themeConfig.primaryColor || '#111413');
      setAccentColor(themeConfig.accentColor || '#C5A059');
      setBackgroundColor(themeConfig.backgroundColor || '#FAF8F5');
      setTextColor(themeConfig.textColor || '#111413');
      setFontFamily(themeConfig.fontFamily || 'Cormorant Garamond');
      setBannerTitle(themeConfig.bannerTitle || 'Timeless Luxury For Life Celebrations');
      setBannerSubtitle(
        themeConfig.bannerSubtitle ||
          'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.'
      );
      if (themeConfig.bannerImageUrl) {
        setBannerImageUrl(themeConfig.bannerImageUrl);
      }
      const normalized = normalizeBlocks(themeConfig.blocks);
      setBlocks(normalized);

      const hero = normalized.find((b) => (b.type || '').toLowerCase() === 'hero');
      if (hero) {
        if (hero.title) setBannerTitle(hero.title);
        if (hero.subtitle) setBannerSubtitle(hero.subtitle);
        if (hero.settings?.ctaText) setCtaText(hero.settings.ctaText);
        if (hero.settings?.ctaLink) setCtaLink(hero.settings.ctaLink);
        if (hero.settings?.bannerImageUrl) setBannerImageUrl(hero.settings.bannerImageUrl);
        if (
          hero.settings?.carouselImages &&
          Array.isArray(hero.settings.carouselImages) &&
          hero.settings.carouselImages.length > 0
        ) {
          setCarouselImages(hero.settings.carouselImages);
        } else if (hero.settings?.bannerImageUrl) {
          setCarouselImages([hero.settings.bannerImageUrl, ...DEFAULT_HERO_CAROUSEL.slice(1)]);
        }
      }
    }
  }, [themeConfig]);

  const handleApplyPreset = async (presetKey: string) => {
    const preset = DEFAULT_THEMES[presetKey];
    if (!preset) return;
    setPrimaryColor(preset.colors.primary);
    setAccentColor(preset.colors.accent);
    setBackgroundColor(preset.colors.background);
    setTextColor(preset.colors.text);
    setFontFamily(preset.typography.fontHeading);
    setBannerTitle(preset.bannerTitle || '');
    setBannerSubtitle(preset.bannerSubtitle || '');
    setBlocks(normalizeBlocks(preset.blocks));

    try {
      setSaving(true);
      await applyPreset(presetKey);
      Alert.alert('Theme Preset Applied ✨', `Applied "${presetKey}" style.`);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to apply preset');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Reusable image picker & uploader for any block or sub-item
   */
  const pickAndUploadImage = async (
    source: 'camera' | 'gallery',
    prefix: string,
    aspect: [number, number] = [1, 1]
  ): Promise<string | null> => {
    try {
      setUploadingImage(true);
      let result: ImagePicker.ImagePickerResult;

      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission Required',
            'AngelStore needs camera access to capture new photos.'
          );
          setUploadingImage(false);
          return null;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect,
          quality: 0.8,
          base64: true,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Gallery Permission Required',
            'AngelStore needs photo library access to select images.'
          );
          setUploadingImage(false);
          return null;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect,
          quality: 0.8,
          base64: true,
        });
      }

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        let finalUrl = asset.uri;

        try {
          const payload = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
          const uploadRes = await uploadImage(payload, `${prefix}_${Date.now()}.jpg`);
          if (uploadRes && uploadRes.url) {
            finalUrl = uploadRes.url;
          }
        } catch (uploadErr) {
          console.warn('Image upload fallback to local URI:', uploadErr);
        }

        return finalUrl;
      }
      return null;
    } catch (err: any) {
      Alert.alert('Upload Error', err.message || 'Failed to select or upload image');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePickHeroImage = async (source: 'camera' | 'gallery') => {
    const url = await pickAndUploadImage(source, 'hero', [16, 9]);
    if (url) {
      setCarouselImages((prev) => {
        const updated = [...prev, url];
        if (!bannerImageUrl) setBannerImageUrl(url);
        return updated;
      });
      Alert.alert(
        'Photo Added! ✨',
        'Photo added to your Hero Carousel. Tap "Publish Changes" to show it on your live website.'
      );
    }
  };

  const handlePickSpotlightImage = async (source: 'camera' | 'gallery') => {
    const url = await pickAndUploadImage(source, 'spotlight_center', [1, 1]);
    if (url) {
      updateBlockSetting('feature_spotlight', 'centerpieceImageUrl', url);
      Alert.alert('Centerpiece Photo Updated! ✨', 'Tap "Publish Changes" to update your live website.');
    }
  };

  const handlePickOccasionsImage = async (source: 'camera' | 'gallery') => {
    const url = await pickAndUploadImage(source, 'occasions', [1, 1]);
    if (url) {
      updateBlockSetting('occasions_banner', 'imageUrl', url);
      Alert.alert('Banner Photo Updated! ✨', 'Tap "Publish Changes" to update your live website.');
    }
  };

  const handlePickBentoImage = async (cardIndex: number, source: 'camera' | 'gallery') => {
    const url = await pickAndUploadImage(source, `bento_${cardIndex}`, [1, 1]);
    if (url) {
      updateBentoCard(cardIndex, 'imageUrl', url);
      Alert.alert(`Card ${cardIndex + 1} Photo Updated! ✨`, 'Tap "Publish Changes" to update your live website.');
    }
  };

  const handleAddHeroUrlImage = () => {
    const url = customUrlInput.trim();
    if (!url) {
      Alert.alert('Invalid URL', 'Please enter a valid image URL');
      return;
    }
    setCarouselImages((prev) => {
      const updated = [...prev, url];
      if (!bannerImageUrl) setBannerImageUrl(url);
      return updated;
    });
    setCustomUrlInput('');
  };

  const handleRemoveCarouselImage = (index: number) => {
    setCarouselImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length > 0) {
        setBannerImageUrl(next[0]);
      }
      return next;
    });
  };

  const handleSetPrimaryImage = (index: number) => {
    setCarouselImages((prev) => {
      const target = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      const next = [target, ...rest];
      setBannerImageUrl(target);
      return next;
    });
  };

  const updateBlockField = (type: string, field: 'title' | 'subtitle' | 'enabled', value: any) => {
    const tLower = type.toLowerCase();
    setBlocks((prev) =>
      prev.map((b) => ((b.type || '').toLowerCase() === tLower ? { ...b, [field]: value } : b))
    );
    if (tLower === 'hero') {
      if (field === 'title') setBannerTitle(value);
      if (field === 'subtitle') setBannerSubtitle(value);
    }
  };

  const updateBlockSetting = (type: string, key: string, value: any) => {
    const tLower = type.toLowerCase();
    setBlocks((prev) =>
      prev.map((b) =>
        (b.type || '').toLowerCase() === tLower
          ? {
              ...b,
              settings: {
                ...b.settings,
                [key]: value,
              },
            }
          : b
      )
    );
    if (tLower === 'hero') {
      if (key === 'ctaText') setCtaText(value);
      if (key === 'ctaLink') setCtaLink(value);
      if (key === 'bannerImageUrl') setBannerImageUrl(value);
      if (key === 'carouselImages') setCarouselImages(value);
    }
  };

  const updatePillar = (pillarIndex: number, field: 'title' | 'description', value: string) => {
    const spotlight = blocks.find((b) => (b.type || '').toLowerCase() === 'feature_spotlight');
    const currentPillars = spotlight?.settings?.pillars && spotlight.settings.pillars.length >= 4
      ? spotlight.settings.pillars
      : DEFAULT_PILLARS;
    const nextPillars = currentPillars.map((p, idx) =>
      idx === pillarIndex ? { ...p, [field]: value } : p
    );
    updateBlockSetting('feature_spotlight', 'pillars', nextPillars);
  };

  const updateBentoCard = (cardIndex: number, field: 'title' | 'description' | 'imageUrl', value: string) => {
    const bento = blocks.find((b) => (b.type || '').toLowerCase() === 'craftsmanship_bento');
    const currentCards = bento?.settings?.cards && bento.settings.cards.length >= 6
      ? bento.settings.cards
      : DEFAULT_BENTO_CARDS;
    const nextCards = currentCards.map((c, idx) =>
      idx === cardIndex ? { ...c, [field]: value } : c
    );
    updateBlockSetting('craftsmanship_bento', 'cards', nextCards);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const reordered = next.map((b, idx) => ({ ...b, order: idx }));
    setBlocks(reordered);
  };

  const handleSaveCustomizations = async () => {
    const primaryImg = carouselImages[0] || bannerImageUrl;

    const updatedBlocks = blocks.map((b) => {
      if ((b.type || '').toLowerCase() === 'hero') {
        return {
          ...b,
          title: bannerTitle,
          subtitle: bannerSubtitle,
          settings: {
            ...b.settings,
            bannerImageUrl: primaryImg,
            carouselImages,
            ctaText,
            ctaLink,
          },
        };
      }
      return b;
    });

    try {
      setSaving(true);
      await updateTheme({
        primaryColor,
        accentColor,
        backgroundColor,
        textColor,
        fontFamily,
        bannerTitle,
        bannerSubtitle,
        bannerImageUrl: primaryImg,
        carouselImages,
        blocks: updatedBlocks,
      });

      Alert.alert(
        'Published Successfully! ✨',
        `Your website sections, pillars, photos, and headlines are now live on ${STOREFRONT_URL}.`
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update storefront');
    } finally {
      setSaving(false);
    }
  };

  const openLiveWebsite = () => {
    const webUrl = STOREFRONT_URL;
    Linking.openURL(webUrl).catch(() => {
      Alert.alert('Store Website', `Website address: ${webUrl}`);
    });
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          <Text style={styles.backText}>Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Website Editor</Text>
        <TouchableOpacity
          onPress={handleSaveCustomizations}
          disabled={saving}
          style={styles.publishBtn}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MaterialIcons name="cloud-upload" size={16} color="#FFFFFF" />
              <Text style={styles.publishBtnText}>Publish</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Live Website Info Bar */}
      <View style={styles.liveBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
          <View style={styles.livePulseDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.liveBarLabel}>Storefront Online</Text>
            <Text style={styles.liveBarUrl} numberOfLines={1}>
              {STOREFRONT_URL}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={openLiveWebsite}
          style={styles.viewSiteBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.viewSiteText}>View Live ↗</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Main 3 Navigation Tabs */}
        <View style={styles.tabs}>
          {[
            { id: 'sections', label: '1. Website Sections (8)', icon: 'view-quilt' as const },
            { id: 'colors', label: '2. Colors & Fonts', icon: 'palette' as const },
            { id: 'presets', label: '3. Theme Presets', icon: 'auto-fix-high' as const },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id as any)}
                style={[styles.tab, isActive && styles.tabActive]}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={16}
                  color={isActive ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Collapsible Mobile Preview Drawer */}
        <TouchableOpacity
          onPress={() => setShowPreviewFrame(!showPreviewFrame)}
          style={styles.previewToggleBar}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <MaterialIcons name="smartphone" size={18} color="#C5A059" />
            <Text style={styles.previewToggleText}>
              {showPreviewFrame ? 'Hide Phone Mockup' : 'Show Phone Mockup Preview'}
            </Text>
          </View>
          <MaterialIcons
            name={showPreviewFrame ? 'expand-less' : 'expand-more'}
            size={20}
            color={COLORS.textMuted}
          />
        </TouchableOpacity>

        {showPreviewFrame && (
          <ThemePreviewFrame
            primaryColor={primaryColor}
            accentColor={accentColor}
            backgroundColor={backgroundColor}
            textColor={textColor}
            fontFamily={fontFamily}
            bannerTitle={bannerTitle}
            bannerSubtitle={bannerSubtitle}
            bannerImageUrl={carouselImages[0] || bannerImageUrl}
            carouselImages={carouselImages}
            blocks={blocks}
            storeName={activeStore?.name || 'AngelStore'}
          />
        )}

        {/* ======================================================== */}
        {/* TAB 1: WEBSITE SECTIONS (ALL 8 IN EXACT WEBSITE ORDER)   */}
        {/* ======================================================== */}
        {activeTab === 'sections' && (
          <View>
            {/* Helpful Merchant Instruction Banner */}
            <View style={styles.helpCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <MaterialIcons name="info-outline" size={18} color="#C5A059" />
                <Text style={styles.helpTitle}>Website Sections (Top to Bottom)</Text>
              </View>
              <Text style={styles.helpSubtitle}>
                Every section below appears on your website in this exact sequence. Tap "Edit" to modify text, upload images, or customize items. Use the switches to show/hide sections, or arrows to change their order.
              </Text>
            </View>

            {/* Loop through all 8 blocks in order */}
            {blocks.map((block, index) => {
              const bType = (block.type || '').toLowerCase();
              const meta = SECTION_METADATA[bType] || {
                type: bType,
                name: block.title || bType.toUpperCase(),
                defaultTitle: block.title || '',
                defaultSubtitle: block.subtitle || '',
                icon: 'view-agenda' as const,
                badge: `Section #${index + 1}`,
                description: 'Custom website block',
              };

              const isExpanded = expandedSection === bType;
              const isEnabled = block.enabled !== false;
              const canMoveUp = index > 0;
              const canMoveDown = index < blocks.length - 1;

              return (
                <View
                  key={block.id || bType}
                  style={[
                    styles.sectionCard,
                    isExpanded && styles.sectionCardExpanded,
                    !isEnabled && styles.sectionCardDisabled,
                  ]}
                >
                  {/* Section Card Header */}
                  <TouchableOpacity
                    onPress={() => setExpandedSection(isExpanded ? null : bType)}
                    style={styles.sectionCardHeader}
                    activeOpacity={0.7}
                  >
                    <View style={styles.sectionHeaderLeft}>
                      <View
                        style={[
                          styles.sectionIconBadge,
                          { backgroundColor: isEnabled ? 'rgba(197, 160, 89, 0.15)' : '#E2E8F0' },
                        ]}
                      >
                        <MaterialIcons
                          name={meta.icon}
                          size={20}
                          color={isEnabled ? '#C5A059' : '#94A3B8'}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <Text style={styles.sectionBadgeText}>{meta.badge}</Text>
                          <View
                            style={[
                              styles.statusDot,
                              { backgroundColor: isEnabled ? '#10B981' : '#94A3B8' },
                            ]}
                          />
                          <Text style={{ fontSize: 10, fontWeight: '600', color: isEnabled ? '#10B981' : '#94A3B8' }}>
                            {isEnabled ? 'Live on Store' : 'Hidden'}
                          </Text>
                        </View>
                        <Text style={styles.sectionTitleText} numberOfLines={1}>
                          {meta.name}
                        </Text>
                        <Text style={styles.sectionPreviewSub} numberOfLines={1}>
                          {block.title || meta.defaultTitle}
                        </Text>
                      </View>
                    </View>

                    {/* Section Controls (Switch & Expand Arrow) */}
                    <View style={styles.sectionHeaderRight}>
                      <Switch
                        value={isEnabled}
                        onValueChange={(val) => updateBlockField(bType, 'enabled', val)}
                        trackColor={{ false: COLORS.border, true: COLORS.primary }}
                        thumbColor={COLORS.white}
                      />
                      <MaterialIcons
                        name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                        size={24}
                        color={COLORS.primary}
                        style={{ marginLeft: 6 }}
                      />
                    </View>
                  </TouchableOpacity>

                  {/* Reorder Toolbar & Edit Button */}
                  <View style={styles.sectionToolbar}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.textMuted }}>
                        Reorder:
                      </Text>
                      <TouchableOpacity
                        onPress={() => moveBlock(index, 'up')}
                        disabled={!canMoveUp}
                        style={[styles.arrowBtn, !canMoveUp && styles.arrowBtnDisabled]}
                        activeOpacity={0.7}
                      >
                        <MaterialIcons
                          name="arrow-upward"
                          size={16}
                          color={canMoveUp ? COLORS.primary : '#CBD5E1'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => moveBlock(index, 'down')}
                        disabled={!canMoveDown}
                        style={[styles.arrowBtn, !canMoveDown && styles.arrowBtnDisabled]}
                        activeOpacity={0.7}
                      >
                        <MaterialIcons
                          name="arrow-downward"
                          size={16}
                          color={canMoveDown ? COLORS.primary : '#CBD5E1'}
                        />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      onPress={() => setExpandedSection(isExpanded ? null : bType)}
                      style={styles.editToggleBtn}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons
                        name={isExpanded ? 'check' : 'edit'}
                        size={14}
                        color={COLORS.primary}
                      />
                      <Text style={styles.editToggleBtnText}>
                        {isExpanded ? 'Done Editing' : 'Edit Section ➔'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* ======================================================== */}
                  {/* EXPANDED SECTION EDITORS                                 */}
                  {/* ======================================================== */}
                  {isExpanded && (
                    <View style={styles.expandedEditorBody}>
                      <Text style={styles.editorHelpText}>{meta.description}</Text>

                      {/* 1. HERO SECTION SPECIFIC CONTROLS */}
                      {bType === 'hero' && (
                        <View>
                          <Input
                            label="Hero Headline Title"
                            value={bannerTitle}
                            onChangeText={(val) => {
                              setBannerTitle(val);
                              updateBlockField('hero', 'title', val);
                            }}
                            placeholder="e.g. Timeless Elegance for Every Celebration"
                          />

                          <Input
                            label="Hero Subtitle Description"
                            value={bannerSubtitle}
                            onChangeText={(val) => {
                              setBannerSubtitle(val);
                              updateBlockField('hero', 'subtitle', val);
                            }}
                            placeholder="e.g. Artisanal luxury hamper boxes and bespoke keepsake trunks..."
                            multiline
                            numberOfLines={3}
                          />

                          <View style={{ flexDirection: 'row', gap: 10 }}>
                            <View style={{ flex: 1 }}>
                              <Input
                                label="CTA Button Label"
                                value={ctaText}
                                onChangeText={(val) => {
                                  setCtaText(val);
                                  updateBlockSetting('hero', 'ctaText', val);
                                }}
                                placeholder="Explore Collections"
                              />
                            </View>
                            <View style={{ flex: 1 }}>
                              <Input
                                label="CTA Link Target"
                                value={ctaLink}
                                onChangeText={(val) => {
                                  setCtaLink(val);
                                  updateBlockSetting('hero', 'ctaLink', val);
                                }}
                                placeholder="#products"
                              />
                            </View>
                          </View>

                          {/* HERO CAROUSEL PHOTOS MANAGER */}
                          <View style={styles.carouselContainer}>
                            <View style={styles.carouselHeaderRow}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <MaterialIcons name="photo-library" size={18} color="#C5A059" />
                                <Text style={styles.carouselTitle}>
                                  Rotating Carousel Photos ({carouselImages.length})
                                </Text>
                              </View>
                              <Text style={styles.carouselAutoBadge}>Auto-rotates</Text>
                            </View>

                            <Text style={styles.carouselSubtitle}>
                              Add luxury photos to display in the full-bleed homepage carousel slider.
                            </Text>

                            {/* Camera & Gallery Buttons */}
                            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                              <TouchableOpacity
                                onPress={() => handlePickHeroImage('camera')}
                                disabled={uploadingImage}
                                style={styles.photoActionBtn}
                                activeOpacity={0.8}
                              >
                                {uploadingImage ? (
                                  <ActivityIndicator size="small" color={COLORS.primary} />
                                ) : (
                                  <MaterialIcons name="photo-camera" size={18} color={COLORS.primary} />
                                )}
                                <Text style={styles.photoActionBtnText}>Take Photo</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                onPress={() => handlePickHeroImage('gallery')}
                                disabled={uploadingImage}
                                style={[styles.photoActionBtn, { backgroundColor: COLORS.primary }]}
                                activeOpacity={0.8}
                              >
                                {uploadingImage ? (
                                  <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                  <MaterialIcons name="add-photo-alternate" size={18} color="#FFFFFF" />
                                )}
                                <Text style={[styles.photoActionBtnText, { color: '#FFFFFF' }]}>
                                  {uploadingImage ? 'Uploading...' : 'Upload Photo'}
                                </Text>
                              </TouchableOpacity>
                            </View>

                            {/* Add by URL */}
                            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', marginBottom: 14 }}>
                              <View style={{ flex: 1 }}>
                                <Input
                                  label="Or Add Photo via URL"
                                  value={customUrlInput}
                                  onChangeText={setCustomUrlInput}
                                  placeholder="https://images.unsplash.com/..."
                                />
                              </View>
                              <TouchableOpacity
                                onPress={handleAddHeroUrlImage}
                                style={styles.addUrlBtn}
                                activeOpacity={0.8}
                              >
                                <Text style={styles.addUrlBtnText}>+ Add</Text>
                              </TouchableOpacity>
                            </View>

                            {/* Horizontal Carousel Thumbnails */}
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={{ gap: 10, paddingVertical: 4, marginBottom: 14 }}
                            >
                              {carouselImages.map((imgUrl, imgIdx) => {
                                const isPrimary = imgIdx === 0;
                                return (
                                  <View
                                    key={imgIdx}
                                    style={[
                                      styles.thumbCard,
                                      isPrimary && styles.thumbCardPrimary,
                                    ]}
                                  >
                                    <Image
                                      source={{ uri: imgUrl }}
                                      style={styles.thumbImage}
                                      resizeMode="cover"
                                    />
                                    <View style={{ padding: 6 }}>
                                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text
                                          style={[
                                            styles.thumbLabel,
                                            isPrimary && { color: COLORS.primary, fontWeight: '800' },
                                          ]}
                                        >
                                          {isPrimary ? '★ Slide 1' : `Slide ${imgIdx + 1}`}
                                        </Text>
                                        <TouchableOpacity
                                          onPress={() => handleRemoveCarouselImage(imgIdx)}
                                          style={{ padding: 2 }}
                                        >
                                          <MaterialIcons name="delete-outline" size={16} color="#EF4444" />
                                        </TouchableOpacity>
                                      </View>
                                      {!isPrimary && (
                                        <TouchableOpacity
                                          onPress={() => handleSetPrimaryImage(imgIdx)}
                                          style={styles.setPrimaryBtn}
                                        >
                                          <Text style={styles.setPrimaryBtnText}>Make First</Text>
                                        </TouchableOpacity>
                                      )}
                                    </View>
                                  </View>
                                );
                              })}
                            </ScrollView>

                            {/* Quick Luxury Photo Presets */}
                            <Text style={styles.presetHeading}>Add from Curated Presets:</Text>
                            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                              {HERO_IMAGE_PRESETS.map((p) => {
                                const isAdded = carouselImages.includes(p.url);
                                return (
                                  <TouchableOpacity
                                    key={p.label}
                                    onPress={() => {
                                      if (!isAdded) {
                                        setCarouselImages((prev) => [...prev, p.url]);
                                      }
                                    }}
                                    style={[
                                      styles.presetChip,
                                      isAdded && styles.presetChipActive,
                                    ]}
                                    activeOpacity={0.7}
                                  >
                                    <MaterialIcons
                                      name={isAdded ? 'check' : 'add'}
                                      size={14}
                                      color={isAdded ? COLORS.primary : COLORS.textMuted}
                                    />
                                    <Text
                                      style={[
                                        styles.presetChipText,
                                        isAdded && styles.presetChipTextActive,
                                      ]}
                                    >
                                      {p.label}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>
                          </View>
                        </View>
                      )}

                      {/* 2. FEATURED PRODUCTS SECTION */}
                      {bType === 'featured_products' && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. New Arrivals & Curated Collections"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Discover our newest arrivals across fine jewels, curated hampers..."
                            multiline
                            numberOfLines={2}
                          />
                          <View style={styles.infoBox}>
                            <MaterialIcons name="inventory-2" size={18} color="#C5A059" />
                            <Text style={styles.infoBoxText}>
                              Your products added under the "Products" tab automatically display here with category tabs, live inventory stock, and express checkout.
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* 3. ATELIER DISTINCTIONS / SPOTLIGHT */}
                      {bType === 'feature_spotlight' && (() => {
                        const spotlightPillars = block.settings?.pillars && block.settings.pillars.length >= 4
                          ? block.settings.pillars
                          : DEFAULT_PILLARS;
                        const centerImg = block.settings?.centerpieceImageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=85';

                        return (
                          <View>
                            <Input
                              label="Spotlight Headline Title"
                              value={block.title || ''}
                              onChangeText={(val) => updateBlockField(bType, 'title', val)}
                              placeholder="e.g. Four Hallmarks of Goldsmithing Excellence"
                            />
                            <Input
                              label="Tagline / Badge Text"
                              value={block.subtitle || ''}
                              onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                              placeholder="e.g. ✦ Master Atelier Standards ✦"
                            />

                            {/* Centerpiece Image Section */}
                            <View style={styles.imageManagerCard}>
                              <View style={styles.carouselHeaderRow}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                  <MaterialIcons name="image" size={18} color="#C5A059" />
                                  <Text style={styles.carouselTitle}>Spotlight Centerpiece Photo</Text>
                                </View>
                                <Text style={styles.carouselAutoBadge}>Center Display</Text>
                              </View>
                              <Text style={styles.carouselSubtitle}>
                                This photo is displayed in the center between the 4 craftsmanship pillars on your live website.
                              </Text>

                              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                                <Image
                                  source={{ uri: centerImg }}
                                  style={{ width: 85, height: 85, borderRadius: 12, backgroundColor: '#E2E8F0', borderWidth: 1, borderColor: COLORS.border }}
                                  resizeMode="cover"
                                />
                                <View style={{ flex: 1, gap: 8 }}>
                                  <View style={{ flexDirection: 'row', gap: 8 }}>
                                    <TouchableOpacity
                                      onPress={() => handlePickSpotlightImage('camera')}
                                      disabled={uploadingImage}
                                      style={styles.smallPhotoBtn}
                                      activeOpacity={0.8}
                                    >
                                      <MaterialIcons name="photo-camera" size={15} color={COLORS.primary} />
                                      <Text style={styles.smallPhotoBtnText}>Camera</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                      onPress={() => handlePickSpotlightImage('gallery')}
                                      disabled={uploadingImage}
                                      style={[styles.smallPhotoBtn, { backgroundColor: COLORS.primary }]}
                                      activeOpacity={0.8}
                                    >
                                      <MaterialIcons name="add-photo-alternate" size={15} color="#FFFFFF" />
                                      <Text style={[styles.smallPhotoBtnText, { color: '#FFFFFF' }]}>Upload</Text>
                                    </TouchableOpacity>
                                  </View>
                                </View>
                              </View>

                              {/* Add Center Image by URL */}
                              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                                <View style={{ flex: 1 }}>
                                  <Input
                                    label="Or Set Centerpiece via URL"
                                    value={customSpotlightUrl}
                                    onChangeText={setCustomSpotlightUrl}
                                    placeholder="https://images.unsplash.com/..."
                                  />
                                </View>
                                <TouchableOpacity
                                  onPress={() => {
                                    if (customSpotlightUrl.trim()) {
                                      updateBlockSetting('feature_spotlight', 'centerpieceImageUrl', customSpotlightUrl.trim());
                                      setCustomSpotlightUrl('');
                                      Alert.alert('Updated! ✨', 'Centerpiece photo updated.');
                                    }
                                  }}
                                  style={styles.addUrlBtn}
                                  activeOpacity={0.8}
                                >
                                  <Text style={styles.addUrlBtnText}>Set</Text>
                                </TouchableOpacity>
                              </View>
                            </View>

                            {/* 4 Pillars Interactive Editor */}
                            <View style={styles.subItemsContainer}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                  <MaterialIcons name="view-column" size={18} color="#C5A059" />
                                  <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.text }}>
                                    Edit the 4 Craftsmanship Pillars
                                  </Text>
                                </View>
                              </View>
                              <Text style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 12 }}>
                                Select a pillar tab below to edit its title and craftsmanship description.
                              </Text>

                              {/* Pillar Selector Tabs */}
                              <View style={{ flexDirection: 'row', gap: 6, marginBottom: 14 }}>
                                {[0, 1, 2, 3].map((pIdx) => {
                                  const isSel = selectedPillarIndex === pIdx;
                                  return (
                                    <TouchableOpacity
                                      key={pIdx}
                                      onPress={() => setSelectedPillarIndex(pIdx)}
                                      style={[styles.subItemTab, isSel && styles.subItemTabActive]}
                                      activeOpacity={0.8}
                                    >
                                      <Text style={[styles.subItemTabText, isSel && styles.subItemTabTextActive]}>
                                        Pillar {pIdx + 1}
                                      </Text>
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>

                              {/* Active Pillar Card Editor */}
                              <View style={styles.subItemEditorCard}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <View style={styles.pillarNumberBadge}>
                                      <Text style={styles.pillarNumberText}>{selectedPillarIndex + 1}</Text>
                                    </View>
                                    <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' }}>
                                      Pillar #{selectedPillarIndex + 1} Details
                                    </Text>
                                  </View>
                                  <TouchableOpacity
                                    onPress={() => setSelectedPillarIndex((selectedPillarIndex + 1) % 4)}
                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
                                    activeOpacity={0.7}
                                  >
                                    <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.primary }}>Next Pillar ➔</Text>
                                  </TouchableOpacity>
                                </View>

                                <Input
                                  label={`Pillar #${selectedPillarIndex + 1} Title`}
                                  value={spotlightPillars[selectedPillarIndex]?.title || ''}
                                  onChangeText={(val) => updatePillar(selectedPillarIndex, 'title', val)}
                                  placeholder="e.g. Master Goldsmithing"
                                />

                                <Input
                                  label={`Pillar #${selectedPillarIndex + 1} Description`}
                                  value={spotlightPillars[selectedPillarIndex]?.description || ''}
                                  onChangeText={(val) => updatePillar(selectedPillarIndex, 'description', val)}
                                  placeholder="e.g. Certified 18K solid gold, BIS hallmarked..."
                                  multiline
                                  numberOfLines={3}
                                />
                              </View>
                            </View>
                          </View>
                        );
                      })()}

                      {/* 4. CONNOISSEUR SELECTION / DARK SHOWCASE */}
                      {bType === 'dark_showcase' && (
                        <View>
                          <Input
                            label="Showcase Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Imperial Crown Jewels & Keepsake Trunks"
                          />
                          <Input
                            label="Tagline / Badge Text"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. ✦ The Private Vault ✦"
                          />
                          <View style={styles.infoBox}>
                            <MaterialIcons name="auto-awesome" size={18} color="#C5A059" />
                            <Text style={styles.infoBoxText}>
                              Displays your curated fine jewels and keepsake trunks with a midnight noir background (#111413) and champagne gold accents for an exclusive boutique evening aesthetic.
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* 5. CRAFTSMANSHIP BENTO GRID */}
                      {bType === 'craftsmanship_bento' && (() => {
                        const bentoCards = block.settings?.cards && block.settings.cards.length >= 6
                          ? block.settings.cards
                          : DEFAULT_BENTO_CARDS;
                        const activeCard = bentoCards[selectedBentoCardIndex] || DEFAULT_BENTO_CARDS[0];

                        return (
                          <View>
                            <Input
                              label="Bento Headline Title"
                              value={block.title || ''}
                              onChangeText={(val) => updateBlockField(bType, 'title', val)}
                              placeholder="e.g. Six Principles of Heirloom Perfection"
                            />
                            <Input
                              label="Tagline / Badge Text"
                              value={block.subtitle || ''}
                              onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                              placeholder="e.g. ✦ Certified Luxury Assurance ✦"
                            />

                            {/* 6 Bento Cards Interactive Editor */}
                            <View style={styles.subItemsContainer}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                                <MaterialIcons name="dashboard-customize" size={18} color="#C5A059" />
                                <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.text }}>
                                  Edit the 6 Bento Hallmark Cards & Photos
                                </Text>
                              </View>
                              <Text style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 12 }}>
                                Tap any card below to change its title, description, or custom image.
                              </Text>

                              {/* Horizontal Card Tabs */}
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ gap: 6, paddingBottom: 4, marginBottom: 14 }}
                              >
                                {[0, 1, 2, 3, 4, 5].map((cIdx) => {
                                  const isSel = selectedBentoCardIndex === cIdx;
                                  return (
                                    <TouchableOpacity
                                      key={cIdx}
                                      onPress={() => setSelectedBentoCardIndex(cIdx)}
                                      style={[styles.subItemTab, isSel && styles.subItemTabActive]}
                                      activeOpacity={0.8}
                                    >
                                      <Text style={[styles.subItemTabText, isSel && styles.subItemTabTextActive]}>
                                        Card {cIdx + 1}
                                      </Text>
                                    </TouchableOpacity>
                                  );
                                })}
                              </ScrollView>

                              {/* Active Bento Card Editor */}
                              <View style={styles.subItemEditorCard}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                  <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' }}>
                                    Editing Hallmark Card #{selectedBentoCardIndex + 1}
                                  </Text>
                                  <TouchableOpacity
                                    onPress={() => setSelectedBentoCardIndex((selectedBentoCardIndex + 1) % 6)}
                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
                                    activeOpacity={0.7}
                                  >
                                    <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.primary }}>Next Card ➔</Text>
                                  </TouchableOpacity>
                                </View>

                                <Input
                                  label={`Card #${selectedBentoCardIndex + 1} Title`}
                                  value={activeCard.title || ''}
                                  onChangeText={(val) => updateBentoCard(selectedBentoCardIndex, 'title', val)}
                                  placeholder="e.g. Wax Seals & Calligraphy"
                                />

                                <Input
                                  label={`Card #${selectedBentoCardIndex + 1} Subtitle / Description`}
                                  value={activeCard.description || ''}
                                  onChangeText={(val) => updateBentoCard(selectedBentoCardIndex, 'description', val)}
                                  placeholder="e.g. Handwritten notes & custom gold crests."
                                  multiline
                                  numberOfLines={2}
                                />

                                {/* Card Photo Manager */}
                                <View style={{ marginTop: 6, marginBottom: 4 }}>
                                  <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.text, marginBottom: 6 }}>
                                    Card Photo:
                                  </Text>
                                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                                    {activeCard.imageUrl && (
                                      <Image
                                        source={{ uri: activeCard.imageUrl }}
                                        style={{ width: 75, height: 75, borderRadius: 10, backgroundColor: '#E2E8F0', borderWidth: 1, borderColor: COLORS.border }}
                                        resizeMode="cover"
                                      />
                                    )}
                                    <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
                                      <TouchableOpacity
                                        onPress={() => handlePickBentoImage(selectedBentoCardIndex, 'camera')}
                                        disabled={uploadingImage}
                                        style={styles.smallPhotoBtn}
                                        activeOpacity={0.8}
                                      >
                                        <MaterialIcons name="photo-camera" size={15} color={COLORS.primary} />
                                        <Text style={styles.smallPhotoBtnText}>Camera</Text>
                                      </TouchableOpacity>

                                      <TouchableOpacity
                                        onPress={() => handlePickBentoImage(selectedBentoCardIndex, 'gallery')}
                                        disabled={uploadingImage}
                                        style={[styles.smallPhotoBtn, { backgroundColor: COLORS.primary }]}
                                        activeOpacity={0.8}
                                      >
                                        <MaterialIcons name="add-photo-alternate" size={15} color="#FFFFFF" />
                                        <Text style={[styles.smallPhotoBtnText, { color: '#FFFFFF' }]}>Upload</Text>
                                      </TouchableOpacity>
                                    </View>
                                  </View>

                                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                                    <View style={{ flex: 1 }}>
                                      <Input
                                        label="Or Card Photo URL"
                                        value={customBentoUrl}
                                        onChangeText={setCustomBentoUrl}
                                        placeholder="https://images.unsplash.com/..."
                                      />
                                    </View>
                                    <TouchableOpacity
                                      onPress={() => {
                                        if (customBentoUrl.trim()) {
                                          updateBentoCard(selectedBentoCardIndex, 'imageUrl', customBentoUrl.trim());
                                          setCustomBentoUrl('');
                                          Alert.alert('Updated! ✨', `Card ${selectedBentoCardIndex + 1} photo updated.`);
                                        }
                                      }}
                                      style={styles.addUrlBtn}
                                      activeOpacity={0.8}
                                    >
                                      <Text style={styles.addUrlBtnText}>Set</Text>
                                    </TouchableOpacity>
                                  </View>
                                </View>
                              </View>
                            </View>
                          </View>
                        );
                      })()}

                      {/* 6. OCCASIONS BANNER */}
                      {(bType === 'occasions_banner' || bType === 'occasions') && (() => {
                        const bannerImg = block.settings?.imageUrl || 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85';

                        return (
                          <View>
                            <Input
                              label="Banner Headline Title"
                              value={block.title || ''}
                              onChangeText={(val) => updateBlockField(bType, 'title', val)}
                              placeholder="e.g. Modern Elegance For Every Occasion"
                            />
                            <Input
                              label="Banner Subtitle / Description"
                              value={block.subtitle || ''}
                              onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                              placeholder="e.g. Bespoke gifts tailored for weddings, corporate milestones, and festivals."
                              multiline
                              numberOfLines={2}
                            />
                            <View style={{ flexDirection: 'row', gap: 10 }}>
                              <View style={{ flex: 1 }}>
                                <Input
                                  label="CTA Button Text"
                                  value={block.settings?.ctaText || 'Explore Collections'}
                                  onChangeText={(val) => updateBlockSetting(bType, 'ctaText', val)}
                                  placeholder="Explore Collections"
                                />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Input
                                  label="CTA Link Target"
                                  value={block.settings?.ctaLink || '#products'}
                                  onChangeText={(val) => updateBlockSetting(bType, 'ctaLink', val)}
                                  placeholder="#products"
                                />
                              </View>
                            </View>

                            {/* Occasions Photo Manager */}
                            <View style={styles.imageManagerCard}>
                              <View style={styles.carouselHeaderRow}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                  <MaterialIcons name="image" size={18} color="#C5A059" />
                                  <Text style={styles.carouselTitle}>Occasions Showcase Photo</Text>
                                </View>
                                <Text style={styles.carouselAutoBadge}>Banner Display</Text>
                              </View>
                              <Text style={styles.carouselSubtitle}>
                                This photo is displayed alongside your celebrations copy on the storefront.
                              </Text>

                              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                                <Image
                                  source={{ uri: bannerImg }}
                                  style={{ width: 85, height: 85, borderRadius: 12, backgroundColor: '#E2E8F0', borderWidth: 1, borderColor: COLORS.border }}
                                  resizeMode="cover"
                                />
                                <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
                                  <TouchableOpacity
                                    onPress={() => handlePickOccasionsImage('camera')}
                                    disabled={uploadingImage}
                                    style={styles.smallPhotoBtn}
                                    activeOpacity={0.8}
                                  >
                                    <MaterialIcons name="photo-camera" size={16} color={COLORS.primary} />
                                    <Text style={styles.smallPhotoBtnText}>Camera</Text>
                                  </TouchableOpacity>

                                  <TouchableOpacity
                                    onPress={() => handlePickOccasionsImage('gallery')}
                                    disabled={uploadingImage}
                                    style={[styles.smallPhotoBtn, { backgroundColor: COLORS.primary }]}
                                    activeOpacity={0.8}
                                  >
                                    <MaterialIcons name="add-photo-alternate" size={16} color="#FFFFFF" />
                                    <Text style={[styles.smallPhotoBtnText, { color: '#FFFFFF' }]}>Upload</Text>
                                  </TouchableOpacity>
                                </View>
                              </View>

                              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                                <View style={{ flex: 1 }}>
                                  <Input
                                    label="Or Banner Photo URL"
                                    value={customOccasionsUrl}
                                    onChangeText={setCustomOccasionsUrl}
                                    placeholder="https://images.unsplash.com/..."
                                  />
                                </View>
                                <TouchableOpacity
                                  onPress={() => {
                                    if (customOccasionsUrl.trim()) {
                                      updateBlockSetting('occasions_banner', 'imageUrl', customOccasionsUrl.trim());
                                      setCustomOccasionsUrl('');
                                      Alert.alert('Updated! ✨', 'Banner photo updated.');
                                    }
                                  }}
                                  style={styles.addUrlBtn}
                                  activeOpacity={0.8}
                                >
                                  <Text style={styles.addUrlBtnText}>Set</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </View>
                        );
                      })()}

                      {/* 7. BRAND STORY & HERITAGE */}
                      {bType === 'brand_story' && (
                        <View>
                          <Input
                            label="Story Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Our Centuries-Old Goldsmithing Heritage"
                          />
                          <Input
                            label="Story Tagline / Subtitle"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. ✦ The AngelStore Provenance ✦"
                          />
                          <Input
                            label="Atelier Heritage Story Paragraph"
                            value={block.settings?.content || ''}
                            onChangeText={(val) => updateBlockSetting(bType, 'content', val)}
                            placeholder="From the heart of our master atelier, every jewel is forged by hand and every hamper is wrapped with meticulous care..."
                            multiline
                            numberOfLines={5}
                          />
                        </View>
                      )}

                      {/* 8. PRIVATE SALON NEWSLETTER */}
                      {bType === 'newsletter' && (
                        <View>
                          <Input
                            label="Salon Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Join The Private Connoisseur Circle"
                          />
                          <Input
                            label="Invitation Description / Subtitle"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Receive VIP access to rare gemstone releases and bespoke trunk launches..."
                            multiline
                            numberOfLines={2}
                          />
                          <Input
                            label="Subscribe Button Label"
                            value={block.settings?.ctaText || 'Request VIP Invitation'}
                            onChangeText={(val) => updateBlockSetting(bType, 'ctaText', val)}
                            placeholder="Subscribe"
                          />
                        </View>
                      )}

                      {/* 9. SHOP BY CATEGORY SECTION */}
                      {bType === 'categories' && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Curated Celebrations by Category"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Discover fresh flowers, gourmet cakes, hampers, and fine jewels."
                            multiline
                            numberOfLines={2}
                          />
                          <View style={styles.infoBox}>
                            <MaterialIcons name="category" size={18} color="#C5A059" />
                            <Text style={styles.infoBoxText}>
                              Categories (Flowers, Cakes, Personalized Gifts, Hampers, etc.) are dynamically loaded. You can reorder, add, or edit subcategories anytime in the Category Manager screen.
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* 10. BESTSELLING CELEBRATIONS */}
                      {bType === 'bestsellers' && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Bestselling Celebrations"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Our most celebrated confections, grand floral bouquets, and signature keepsakes."
                            multiline
                            numberOfLines={2}
                          />
                          <Input
                            label="Badge Text Pill"
                            value={block.settings?.badgeText || 'Most Loved Gifts'}
                            onChangeText={(val) => updateBlockSetting(bType, 'badgeText', val)}
                            placeholder="e.g. Most Loved Gifts"
                          />
                        </View>
                      )}

                      {/* 11. SAME-DAY DELIVERY SECTION */}
                      {bType === 'sameday' && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Same-Day Express Delivery"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Order now for prompt, temperature-controlled delivery directly to their doorstep today."
                            multiline
                            numberOfLines={2}
                          />
                          <Input
                            label="Badge Text Pill"
                            value={block.settings?.badgeText || '⚡ Instant Gratification'}
                            onChangeText={(val) => updateBlockSetting(bType, 'badgeText', val)}
                            placeholder="e.g. ⚡ Instant Gratification"
                          />
                        </View>
                      )}

                      {/* 12. PERSONALIZED GIFTS SECTION */}
                      {bType === 'personalized' && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Personalized Gifts Collection"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. Immortalize cherished memories with laser-engraved frames, custom initials, and photo keepsakes."
                            multiline
                            numberOfLines={2}
                          />
                          <Input
                            label="Badge Text Pill"
                            value={block.settings?.badgeText || 'Bespoke & Meaningful'}
                            onChangeText={(val) => updateBlockSetting(bType, 'badgeText', val)}
                            placeholder="e.g. Bespoke & Meaningful"
                          />
                        </View>
                      )}

                      {/* 13. CUSTOMER REVIEWS & TESTIMONIALS */}
                      {(bType === 'reviews' || bType === 'testimonials') && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="e.g. Cherished by Connoisseurs & Celebrants"
                          />
                          <Input
                            label="Section Tagline / Subtitle"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="e.g. ✦ Over 10,000+ Five-Star Gifting Moments ✦"
                          />
                          <Input
                            label="Rating Callout Text"
                            value={block.settings?.badgeText || '4.9 / 5.0 Star Verified Rating'}
                            onChangeText={(val) => updateBlockSetting(bType, 'badgeText', val)}
                            placeholder="e.g. 4.9 / 5.0 Star Verified Rating"
                          />
                        </View>
                      )}

                      {/* 14. UNIVERSAL FALLBACK EDITOR FOR ANY CUSTOM SECTION */}
                      {!['hero', 'featured_products', 'feature_spotlight', 'dark_showcase', 'craftsmanship_bento', 'occasions_banner', 'occasions', 'brand_story', 'newsletter', 'categories', 'bestsellers', 'sameday', 'personalized', 'reviews', 'testimonials'].includes(bType) && (
                        <View>
                          <Input
                            label="Section Headline Title"
                            value={block.title || ''}
                            onChangeText={(val) => updateBlockField(bType, 'title', val)}
                            placeholder="Section Title"
                          />
                          <Input
                            label="Section Subtitle / Description"
                            value={block.subtitle || ''}
                            onChangeText={(val) => updateBlockField(bType, 'subtitle', val)}
                            placeholder="Section Description"
                            multiline
                            numberOfLines={2}
                          />
                        </View>
                      )}

                      {/* Collapse & Save Section Button */}
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                        <TouchableOpacity
                          onPress={() => setExpandedSection(null)}
                          style={styles.doneBtn}
                          activeOpacity={0.8}
                        >
                          <MaterialIcons name="check" size={16} color={COLORS.primary} />
                          <Text style={styles.doneBtnText}>Close Editor</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={handleSaveCustomizations}
                          disabled={saving}
                          style={[styles.doneBtn, { backgroundColor: COLORS.primary }]}
                          activeOpacity={0.8}
                        >
                          <MaterialIcons name="cloud-upload" size={16} color="#FFFFFF" />
                          <Text style={[styles.doneBtnText, { color: '#FFFFFF' }]}>
                            {saving ? 'Publishing...' : 'Publish to Store'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}

            {/* Bottom Master Publish Action */}
            <View style={styles.bottomPublishCard}>
              <Text style={styles.bottomPublishTitle}>Ready to update your live website?</Text>
              <Text style={styles.bottomPublishSub}>
                Tapping Publish will immediately sync all sections to {STOREFRONT_URL}.
              </Text>
              <Button
                title={saving ? 'Publishing to Website...' : 'Publish All Changes to Website'}
                onPress={handleSaveCustomizations}
                loading={saving}
                size="lg"
              />
            </View>
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 2: BRAND COLORS & TYPOGRAPHY                         */}
        {/* ======================================================== */}
        {activeTab === 'colors' && (
          <View style={styles.tabContent}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <MaterialIcons name="palette" size={18} color="#C5A059" />
              <Text style={styles.sectionHeading}>Brand Palette & Typography</Text>
            </View>
            <Text style={styles.sectionSub}>Pick or enter custom colors for your online store.</Text>

            {/* Quick AngelStore Signature Preset */}
            <TouchableOpacity
              onPress={() => {
                setPrimaryColor('#111413');
                setAccentColor('#C5A059');
                setBackgroundColor('#FAF8F5');
                setTextColor('#111413');
                setFontFamily('Cormorant Garamond');
              }}
              style={styles.signaturePresetBtn}
              activeOpacity={0.8}
            >
              <View>
                <Text style={{ color: '#DFC08A', fontSize: 13, fontWeight: '700' }}>
                  ✦ Apply AngelStore Signature Palette
                </Text>
                <Text style={{ color: '#E2E8F0', fontSize: 11, marginTop: 2 }}>
                  Champagne Gold (#C5A059), Obsidian Noir (#111413), Silk Ivory (#FAF8F5)
                </Text>
              </View>
              <MaterialIcons name="check" size={18} color="#DFC08A" />
            </TouchableOpacity>

            <View style={styles.swatchGrid}>
              <ColorSwatch
                label="Primary (Noir)"
                color={primaryColor}
                onPress={() => {
                  const options = ['#111413', '#1E293B', '#18181B', '#0F172A', '#854D0E'];
                  const next = options[(options.indexOf(primaryColor) + 1) % options.length] || options[0];
                  setPrimaryColor(next);
                }}
              />
              <ColorSwatch
                label="Accent (Gold)"
                color={accentColor}
                onPress={() => {
                  const options = ['#C5A059', '#DFC08A', '#10B981', '#6366F1', '#F43F5E'];
                  const next = options[(options.indexOf(accentColor) + 1) % options.length] || options[0];
                  setAccentColor(next);
                }}
              />
              <ColorSwatch
                label="Background"
                color={backgroundColor}
                onPress={() => {
                  setBackgroundColor(backgroundColor === '#FAF8F5' ? '#FFFFFF' : '#FAF8F5');
                }}
              />
              <ColorSwatch
                label="Text"
                color={textColor}
                onPress={() => {
                  setTextColor(textColor === '#111413' ? '#1E293B' : '#111413');
                }}
              />
            </View>

            <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Heading Font</Text>
            <View style={styles.fontRow}>
              {['Cormorant Garamond', 'Playfair Display', 'Plus Jakarta Sans', 'Inter'].map((font) => (
                <TouchableOpacity
                  key={font}
                  onPress={() => setFontFamily(font)}
                  style={[styles.fontBtn, fontFamily === font && styles.fontBtnActive]}
                >
                  <Text style={[styles.fontText, fontFamily === font && styles.fontTextActive]}>
                    {font}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              title={saving ? 'Publishing Changes...' : 'Publish Branding Changes'}
              onPress={handleSaveCustomizations}
              loading={saving}
              size="lg"
              style={{ marginTop: 20 }}
            />
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 3: THEME PRESETS                                     */}
        {/* ======================================================== */}
        {activeTab === 'presets' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Pre-Built Theme Templates</Text>
            <Text style={styles.sectionSub}>Choose a design aesthetic optimized for luxury gifting.</Text>

            {Object.keys(DEFAULT_THEMES).map((key) => {
              const p = DEFAULT_THEMES[key];
              const isCurrent = themeConfig?.themeId === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleApplyPreset(key)}
                  activeOpacity={0.8}
                  style={[styles.presetCard, isCurrent && styles.presetCardActive]}
                >
                  <View style={styles.presetHeader}>
                    <View>
                      <Text style={styles.presetTitle}>{key.toUpperCase()} THEME</Text>
                      <Text style={styles.presetFont}>Typography: {p.typography.fontHeading}</Text>
                    </View>
                    {isCurrent ? (
                      <View style={styles.activeTag}>
                        <Text style={styles.activeTagText}>Active</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.paletteBar}>
                    <View style={[styles.barColor, { backgroundColor: p.colors.primary, flex: 2 }]} />
                    <View style={[styles.barColor, { backgroundColor: p.colors.accent, flex: 1 }]} />
                    <View
                      style={[
                        styles.barColor,
                        { backgroundColor: p.colors.background, flex: 1.5, borderWidth: 1, borderColor: '#DDD' },
                      ]}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.2,
  },
  publishBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.4,
  },
  liveBar: {
    backgroundColor: '#111413',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  livePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  liveBarLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DFC08A',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  liveBarUrl: {
    fontSize: 11,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  viewSiteBtn: {
    backgroundColor: 'rgba(197, 160, 89, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C5A059',
  },
  viewSiteText: {
    fontSize: 11,
    color: '#DFC08A',
    fontWeight: '700',
  },
  scroll: {
    padding: 16,
    paddingBottom: 60,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  previewToggleBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  previewToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  helpCard: {
    backgroundColor: 'rgba(197, 160, 89, 0.08)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(197, 160, 89, 0.25)',
    marginBottom: 14,
  },
  helpTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  helpSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  sectionCardExpanded: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  sectionCardDisabled: {
    opacity: 0.65,
  },
  sectionCardHeader: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sectionIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  sectionPreviewSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  sectionToolbar: {
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtnDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  editToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(197, 160, 89, 0.12)',
  },
  editToggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  expandedEditorBody: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  editorHelpText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 14,
    lineHeight: 17,
  },
  carouselContainer: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  carouselHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  carouselTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  carouselAutoBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: 'rgba(197, 160, 89, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  carouselSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  photoActionBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  smallPhotoBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  smallPhotoBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  imageManagerCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12,
    marginBottom: 14,
  },
  subItemsContainer: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  subItemTab: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subItemTabActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#111413',
  },
  subItemTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  subItemTabTextActive: {
    color: '#DFC08A',
    fontWeight: '800',
  },
  subItemEditorCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillarNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarNumberText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  addUrlBtn: {
    backgroundColor: '#111413',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addUrlBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  thumbCard: {
    width: 130,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  thumbCardPrimary: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  thumbImage: {
    width: '100%',
    height: 85,
    backgroundColor: '#E2E8F0',
  },
  thumbLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  setPrimaryBtn: {
    marginTop: 4,
    backgroundColor: 'rgba(197, 160, 89, 0.15)',
    borderRadius: 4,
    paddingVertical: 3,
    alignItems: 'center',
  },
  setPrimaryBtnText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.primary,
  },
  presetHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  presetChip: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  presetChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(197, 160, 89, 0.12)',
  },
  presetChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.text,
  },
  presetChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(197, 160, 89, 0.08)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(197, 160, 89, 0.2)',
    marginTop: 6,
    marginBottom: 10,
  },
  infoBoxText: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
    lineHeight: 16,
  },
  doneBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  doneBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bottomPublishCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 10,
    marginBottom: 20,
    alignItems: 'center',
    textAlign: 'center',
  },
  bottomPublishTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  bottomPublishSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 14,
    textAlign: 'center',
  },
  tabContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  sectionSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 16,
    marginTop: 2,
  },
  signaturePresetBtn: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#111413',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  fontRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  fontBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  fontBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  fontText: {
    fontSize: 12,
    color: COLORS.text,
  },
  fontTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  presetCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  presetCardActive: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  presetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  presetFont: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  activeTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  paletteBar: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  barColor: {
    height: '100%',
  },
});
