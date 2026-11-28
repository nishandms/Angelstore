import { ThemeCustomization } from './theme.js';

export const DEFAULT_THEMES: Record<string, ThemeCustomization> = {
  minimal: {
    themeId: 'minimal',
    colors: {
      primary: '#111413',
      accent: '#C5A059',
      background: '#FAF8F5',
      surface: '#FFFFFF',
      text: '#111413',
      textMuted: '#5F6662',
      border: '#E8E2D6'
    },
    typography: {
      fontHeading: 'Playfair Display',
      fontBody: 'Plus Jakarta Sans',
      headingWeight: '600',
      bodyWeight: '400'
    },
    headerLayout: 'minimal',
    bannerTitle: 'Timeless Elegance for Every Celebration',
    bannerSubtitle: 'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.',
    blocks: [
      {
        id: 'blk-hero-1',
        type: 'hero',
        enabled: true,
        order: 0,
        title: 'Timeless Elegance for Every Celebration',
        subtitle: 'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.',
        settings: {
          ctaText: 'Explore Collections',
          ctaLink: '#products',
          bannerImageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
          carouselImages: [
            'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
            'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
            'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
            'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
          ],
        },
      },
      {
        id: 'blk-feat-1',
        type: 'featured_products',
        enabled: true,
        order: 1,
        title: 'New Arrivals & Curated Collections',
        subtitle: 'Discover our newest arrivals across fine jewels, curated hampers, and bespoke trunks.',
        settings: {
          itemsPerRow: 3,
          showPrices: true,
        },
      },
      {
        id: 'blk-spotlight-1',
        type: 'feature_spotlight',
        enabled: true,
        order: 2,
        title: 'The Pillars of Craftsmanship',
        subtitle: 'Master goldsmithing, bespoke hamper curations, and insured dispatch.',
        settings: {
          centerpieceImageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=85',
          pillars: [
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
          ],
        },
      },
      {
        id: 'blk-dark-showcase-1',
        type: 'dark_showcase',
        enabled: true,
        order: 3,
        title: 'Signature Jewels & Keepsakes',
        subtitle: 'Hand-forged fine gold and heirloom bespoke gift trunks.',
      },
      {
        id: 'blk-bento-1',
        type: 'craftsmanship_bento',
        enabled: true,
        order: 4,
        title: 'Crafted for Beauty and Distinction',
        subtitle: 'Explore our six hallmarks of heirloom artisanal perfection.',
        settings: {
          cards: [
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
          ],
        },
      },
      {
        id: 'blk-occasions-1',
        type: 'occasions_banner',
        enabled: true,
        order: 5,
        title: 'Modern Elegance For Every Occasion',
        subtitle: 'Bespoke gifts tailored for weddings, corporate milestones, and festivals.',
        settings: {
          ctaText: 'Explore Collections',
          ctaLink: '#products',
          imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85',
        },
      },
      {
        id: 'blk-story-1',
        type: 'brand_story',
        enabled: true,
        order: 6,
        title: 'The AngelStore Atelier Heritage',
        subtitle: 'Rooted in heritage master goldsmithing and bespoke celebratory gifting.',
      },
      {
        id: 'blk-news-1',
        type: 'newsletter',
        enabled: true,
        order: 7,
        title: 'Join The AngelStore Salon',
        subtitle: 'Receive exclusive invitations to private vault previews, seasonal gifting guides, and bespoke concierge access.',
        settings: {
          ctaText: 'Subscribe',
        },
      },
    ],
  },

  bold: {
    themeId: 'bold',
    colors: {
      primary: '#6366F1', // Indigo 500
      accent: '#F43F5E',  // Rose 500
      background: '#0F172A', // Slate 900
      surface: '#1E293B', // Slate 800
      text: '#F8FAFC',
      textMuted: '#94A3B8',
      border: '#334155'
    },
    typography: {
      fontHeading: 'Outfit',
      fontBody: 'Outfit',
      headingWeight: '800',
      bodyWeight: '400'
    },
    headerLayout: 'standard',
    bannerTitle: 'Unapologetic Style & Innovation',
    bannerSubtitle: 'Stand out from the crowd with cutting-edge streetwear.',
    blocks: [
      {
        id: 'blk-hero-bold',
        type: 'hero',
        enabled: true,
        order: 0,
        title: 'Break The Rules',
        subtitle: 'Limited edition drops. When they are gone, they are gone.',
        settings: {
          ctaText: 'Explore Drops',
          ctaLink: '#products',
          bannerImageUrl: 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=1200&q=80'
        }
      },
      {
        id: 'blk-promo-bold',
        type: 'promo_banner',
        enabled: true,
        order: 1,
        title: 'FLASH SALE: 20% OFF TODAY',
        subtitle: 'Use code ANGELBOLD at checkout.',
        settings: {
          badgeText: 'HOT DEAL',
          backgroundColor: '#F43F5E',
          textColor: '#FFFFFF'
        }
      },
      {
        id: 'blk-grid-bold',
        type: 'product_grid',
        enabled: true,
        order: 2,
        title: 'Trending Gear',
        settings: {
          itemsPerRow: 2,
          showPrices: true
        }
      }
    ]
  },

  classic: {
    themeId: 'classic',
    colors: {
      primary: '#854D0E', // Amber 800
      accent: '#B45309',  // Amber 700
      background: '#FAFAF9', // Stone 50
      surface: '#FFFFFF',
      text: '#1C1917', // Stone 900
      textMuted: '#78716C', // Stone 500
      border: '#E7E5E4'
    },
    typography: {
      fontHeading: 'Playfair Display',
      fontBody: 'Inter',
      headingWeight: '700',
      bodyWeight: '400'
    },
    headerLayout: 'centered',
    bannerTitle: 'Heritage & Elegance',
    bannerSubtitle: 'Artisanal creations crafted with passion and care.',
    blocks: [
      {
        id: 'blk-hero-classic',
        type: 'hero',
        enabled: true,
        order: 0,
        title: 'Artisanal Excellence',
        subtitle: 'Timeless luxury for the discerning connoisseur.',
        settings: {
          ctaText: 'Discover The Collection',
          ctaLink: '#products',
          bannerImageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
        }
      },
      {
        id: 'blk-story-classic',
        type: 'brand_story',
        enabled: true,
        order: 1,
        title: 'Our Tradition',
        subtitle: 'Rooted in heritage, designed for modern sophistication.',
        settings: {
          content: 'Every piece is sustainably sourced and meticulously inspected to bring you unrivaled beauty that lasts for generations.'
        }
      },
      {
        id: 'blk-feat-classic',
        type: 'featured_products',
        enabled: true,
        order: 2,
        title: 'Signature Pieces',
        settings: {
          itemsPerRow: 3,
          showPrices: true
        }
      }
    ]
  }
};
