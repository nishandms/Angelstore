'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { GoogleIcon } from '../ui/GoogleIcon';

interface HeroBlockProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  bannerImageUrl?: string;
  carouselImages?: string[];
}

interface SlideItem {
  tag: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  alt: string;
}

export const HeroBlock: React.FC<HeroBlockProps> = ({
  title = 'Timeless Elegance for Every Celebration',
  subtitle = 'Discover artisanal luxury hamper boxes, customizable bespoke keepsake trunks, and certified 18K solid gold fine jewellery handcrafted for life’s most cherished milestones.',
  ctaText = 'Explore Collections',
  ctaLink = '#products',
  bannerImageUrl = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
  carouselImages,
}) => {
  const fallbackTemplates = [
    {
      tag: 'Bespoke Hampers & Fine Jewels',
      title: title || 'Timeless Elegance for Every Celebration',
      subtitle:
        subtitle ||
        'Discover artisanal luxury hamper boxes, customizable bespoke keepsake trunks, and certified 18K solid gold fine jewellery handcrafted for life’s most cherished milestones.',
      ctaText: ctaText || 'Explore Collections',
      ctaLink: ctaLink || '#products',
      defaultImage:
        bannerImageUrl ||
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
      alt: 'Curated Artisanal Luxury Hamper',
    },
    {
      tag: 'Master Goldsmithing & Atelier Jewels',
      title: 'Solid 18K Gold & Certified Gemstones',
      subtitle:
        'Each certified solid 18K gold signet ring, emerald pendant, and Ceylon sapphire bracelet is hallmarked and individually forged by our master goldsmiths.',
      ctaText: 'View Fine Jewellery',
      ctaLink: '#products',
      defaultImage:
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
      alt: 'Fine 18K Gold and Gemstone Jewellery',
    },
    {
      tag: 'Artisanal Keepsakes & Wax Seals',
      title: 'Custom Keepsake Trunks & Monograms',
      subtitle:
        'Personalize your gift with hand-calligraphed gold foil stationery, authentic brass wax seals, and laser-engraved monogram plaques in velvet-lined trunks.',
      ctaText: 'Customize a Trunk',
      ctaLink: '#products',
      defaultImage:
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
      alt: 'Custom Velvet Keepsake Trunk',
    },
    {
      tag: 'Milestone Celebrations & Royal Favours',
      title: 'Imperial Wedding & Festive Collections',
      subtitle:
        'Curated royal wedding favours, grand celebratory festive boxes, and VIP corporate gift trunks dispatched with insured white-glove temperature-controlled delivery.',
      ctaText: 'Discover Occasions',
      ctaLink: '#products',
      defaultImage:
        'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
      alt: 'Festive Luxury Celebration Box',
    },
  ];

  // Dynamically assemble slides from user uploaded carousel images if provided
  const activeImages =
    carouselImages && carouselImages.length > 0
      ? carouselImages
      : bannerImageUrl
      ? [bannerImageUrl, ...fallbackTemplates.slice(1).map((t) => t.defaultImage)]
      : fallbackTemplates.map((t) => t.defaultImage);

  const slides: SlideItem[] = activeImages.map((img, i) => {
    const tpl = fallbackTemplates[i % fallbackTemplates.length];
    return {
      tag: tpl.tag,
      title: i === 0 && title ? title : tpl.title,
      subtitle: i === 0 && subtitle ? subtitle : tpl.subtitle,
      ctaText: i === 0 && ctaText ? ctaText : tpl.ctaText,
      ctaLink: i === 0 && ctaLink ? ctaLink : tpl.ctaLink,
      image: img,
      alt: `Hero Slide ${i + 1}`,
    };
  });

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = (idx: number) => {
    setCurrentSlide(idx);
  };

  // Auto-advance carousel every 5.5 seconds unless hovered or single slide
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide, slides.length]);

  const activeSlide = slides[currentSlide] || slides[0];

  return (
    <section
      style={{
        backgroundColor: 'var(--bg)',
        padding: '16px 20px 40px 20px',
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="container"
        style={{
          backgroundColor: '#111413',
          borderRadius: '28px',
          overflow: 'hidden',
          position: 'relative',
          padding: 'clamp(40px, 6vw, 72px) clamp(24px, 5vw, 64px)',
          color: '#FFFFFF',
          minHeight: '520px',
          display: 'flex',
          alignItems: 'center',
          boxShadow: '0 20px 50px -10px rgba(17, 20, 19, 0.35)',
          border: '1px solid rgba(197, 160, 89, 0.2)',
        }}
      >
        {/* Ambient Champagne Gold Lighting Glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 75% 50%, rgba(197, 160, 89, 0.18) 0%, rgba(17, 20, 19, 0.95) 75%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: '1.1fr 0.9fr',
            gap: 'clamp(24px, 5vw, 60px)',
            alignItems: 'center',
            width: '100%',
          }}
          className="hero-split-grid"
        >
          {/* Left Column Copy */}
          <div style={{ maxWidth: '560px' }}>
            {/* Tag */}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--accent-light)',
                marginBottom: '18px',
                fontFamily: 'var(--font-family)',
              }}
            >
              <span style={{ color: 'var(--accent)' }}>✦</span>
              <span>{activeSlide.tag}</span>
            </span>

            {/* Headline */}
            <h1
              key={currentSlide}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(36px, 5.2vw, 62px)',
                fontWeight: 500,
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
                marginBottom: '20px',
                animation: 'heroFadeIn 0.5s ease',
              }}
            >
              {activeSlide.title}
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: 'clamp(14px, 1.8vw, 16px)',
                lineHeight: 1.65,
                color: '#DFD8CD',
                marginBottom: '32px',
                maxWidth: '480px',
                fontFamily: 'var(--font-family)',
                minHeight: '48px',
              }}
            >
              {activeSlide.subtitle}
            </p>

            {/* CTA Button */}
            <div style={{ marginBottom: '36px' }}>
              <Link
                href={activeSlide.ctaLink}
                className="btn-pill-light"
                style={{
                  padding: '13px 32px',
                  fontSize: '14px',
                  fontWeight: 600,
                  backgroundColor: '#FFFFFF',
                  color: '#111413',
                  border: '1px solid var(--accent)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>{activeSlide.ctaText}</span>
                <GoogleIcon name="arrow_forward" size={16} />
              </Link>
            </div>

            {/* Social Proof / Reviews Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              {/* Overlapping Avatar Stack */}
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {[
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80',
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80',
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80',
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80',
                ].map((avatar, i) => (
                  <img
                    key={i}
                    src={avatar}
                    alt="Customer"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #111413',
                      marginLeft: i > 0 ? '-8px' : '0',
                    }}
                  />
                ))}
              </div>

              {/* Rating Text */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>
                    4.9/5
                  </span>
                  <span style={{ color: 'var(--accent)', fontSize: '13px' }}>★</span>
                </div>
                <span style={{ fontSize: '11px', color: '#B6AEA1', letterSpacing: '0.02em' }}>
                  (1,234 Verified Reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Right Column Featured Hamper & Carousel Slider */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Image Frame with Smooth Cross-Fade */}
            <div
              style={{
                width: '100%',
                maxWidth: '460px',
                aspectRatio: '1/1',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1px solid rgba(197, 160, 89, 0.3)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
                backgroundColor: '#1A211E',
              }}
            >
              {slides.map((s, idx) => {
                const isActive = currentSlide === idx;
                return (
                  <img
                    key={idx}
                    src={s.image}
                    alt={s.alt}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.05)',
                      transition: 'opacity 0.7s ease, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
                      pointerEvents: isActive ? 'auto' : 'none',
                    }}
                  />
                );
              })}
            </div>

            {/* Interactive Carousel Controls (Prev Arrow, Expanding Dots, Next Arrow) */}
            {slides.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '14px',
                  marginTop: '18px',
                }}
              >
                {/* Prev Button */}
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous Slide"
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(197, 160, 89, 0.35)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent)';
                    e.currentTarget.style.color = '#111413';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#FFFFFF';
                  }}
                >
                  <GoogleIcon name="chevron_left" size={18} />
                </button>

                {/* Slider Indicator Dots */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  {slides.map((_, i) => {
                    const isActive = currentSlide === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => goToSlide(i)}
                        aria-label={`Slide ${i + 1}`}
                        style={{
                          width: isActive ? '24px' : '7px',
                          height: '7px',
                          borderRadius: '9999px',
                          backgroundColor: isActive ? 'var(--accent)' : 'rgba(255, 255, 255, 0.3)',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      />
                    );
                  })}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next Slide"
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(197, 160, 89, 0.35)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent)';
                    e.currentTarget.style.color = '#111413';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#FFFFFF';
                  }}
                >
                  <GoogleIcon name="chevron_right" size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
