'use client';

import React, { useState, useMemo } from 'react';
import { ProductDTO } from '@angelstore/shared';
import { ProductCard } from '../../../components/storefront/ProductCard';
import { GoogleIcon } from '../../../components/ui/GoogleIcon';

interface CategoryListingClientProps {
  category: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    subcategories?: Array<{
      id: string;
      name: string;
      slug: string;
      imageUrl?: string;
    }>;
  };
  initialProducts: ProductDTO[];
  currency?: string;
  activeSubcategory?: string;
}

export const CategoryListingClient: React.FC<CategoryListingClientProps> = ({
  category,
  initialProducts,
  currency = 'INR',
  activeSubcategory: propSubcategory,
}) => {
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(propSubcategory || 'all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [sameDayOnly, setSameDayOnly] = useState<boolean>(false);
  const [personalizableOnly, setPersonalizableOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('featured');

  const subcategories = category.subcategories || [];

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by subcategory if selected
    if (selectedSubcategory !== 'all') {
      const activeSub = subcategories.find((s) => s.slug === selectedSubcategory);
      const subName = activeSub?.name.toLowerCase();
      result = result.filter(
        (p) =>
          p.subcategoryId === activeSub?.id ||
          (subName && p.title.toLowerCase().includes(subName)) ||
          (subName && p.description?.toLowerCase().includes(subName))
      );
    }

    // Filter by price
    if (priceFilter === 'under1000') {
      result = result.filter((p) => p.price < 1000);
    } else if (priceFilter === '1000to2000') {
      result = result.filter((p) => p.price >= 1000 && p.price <= 2000);
    } else if (priceFilter === '2000to3500') {
      result = result.filter((p) => p.price >= 2000 && p.price <= 3500);
    } else if (priceFilter === 'above3500') {
      result = result.filter((p) => p.price > 3500);
    }

    // Same day only
    if (sameDayOnly) {
      result = result.filter((p) => p.allowSameDay);
    }

    // Personalizable only
    if (personalizableOnly) {
      result = result.filter(
        (p) => p.isPersonalizable || (p.customizationFields && p.customizationFields.length > 0)
      );
    }

    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [initialProducts, selectedSubcategory, priceFilter, sameDayOnly, personalizableOnly, sortBy, subcategories]);

  return (
    <div className="container" style={{ paddingTop: '28px' }}>
      {/* Subcategories Horizontal Scroll Rail */}
      {subcategories.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-dark)' }}>
              Explore Collections
            </span>
          </div>

          <div
            className="no-scrollbar"
            style={{
              display: 'flex',
              gap: '10px',
              overflowX: 'auto',
              paddingBottom: '8px',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <button
              onClick={() => setSelectedSubcategory('all')}
              style={{
                padding: '9px 18px',
                borderRadius: '30px',
                fontSize: '13px',
                fontWeight: 600,
                border: selectedSubcategory === 'all' ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                backgroundColor: selectedSubcategory === 'all' ? 'var(--primary)' : 'var(--surface)',
                color: selectedSubcategory === 'all' ? '#FFFFFF' : 'var(--text)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              All {category.name} ({initialProducts.length})
            </button>

            {subcategories.map((sub) => {
              const isSelected = selectedSubcategory === sub.slug;
              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubcategory(sub.slug)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '30px',
                    fontSize: '13px',
                    fontWeight: 600,
                    border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                    backgroundColor: isSelected ? 'var(--primary)' : 'var(--surface)',
                    color: isSelected ? '#FFFFFF' : 'var(--text)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s',
                  }}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Sorting Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          padding: '16px 20px',
          backgroundColor: 'var(--surface)',
          borderRadius: '16px',
          border: '1px solid var(--border)',
          marginBottom: '28px',
        }}
      >
        {/* Left Filter Options */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          {/* Price Range Filter */}
          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: '#FAF5ED',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--primary)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="all">Price: All Budgets</option>
            <option value="under1000">Under ₹1,000</option>
            <option value="1000to2000">₹1,000 – ₹2,000</option>
            <option value="2000to3500">₹2,000 – ₹3,500</option>
            <option value="above3500">Above ₹3,500</option>
          </select>

          {/* Same Day Filter Chip */}
          <button
            onClick={() => setSameDayOnly(!sameDayOnly)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '20px',
              border: sameDayOnly ? '1.5px solid #16A34A' : '1px solid var(--border)',
              backgroundColor: sameDayOnly ? '#DCFCE7' : 'transparent',
              color: sameDayOnly ? '#15803D' : 'var(--text)',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <span>⚡ Same-Day Delivery</span>
          </button>

          {/* Personalizable Chip */}
          <button
            onClick={() => setPersonalizableOnly(!personalizableOnly)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '20px',
              border: personalizableOnly ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              backgroundColor: personalizableOnly ? '#FAF5ED' : 'transparent',
              color: personalizableOnly ? 'var(--accent-dark)' : 'var(--text)',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <span>✦ Personalizable</span>
          </button>

          {(priceFilter !== 'all' || sameDayOnly || personalizableOnly || selectedSubcategory !== 'all') && (
            <button
              onClick={() => {
                setPriceFilter('all');
                setSameDayOnly(false);
                setPersonalizableOnly(false);
                setSelectedSubcategory('all');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '12px',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Right Sort Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            <strong>{filteredProducts.length}</strong> items
          </span>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="featured">Sort by: Curated / Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} currency={currency} />
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'var(--surface)',
            borderRadius: '20px',
            border: '1px solid var(--border)',
          }}
        >
          <GoogleIcon name="sentiment_dissatisfied" size={48} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 600, margin: '16px 0 8px 0' }}>
            No Gifts Found in this Selection
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 20px auto' }}>
            We could not find products matching your active filter criteria. Try clearing filters or exploring other subcategories.
          </p>
          <button
            onClick={() => {
              setPriceFilter('all');
              setSameDayOnly(false);
              setPersonalizableOnly(false);
              setSelectedSubcategory('all');
            }}
            className="btn-pill-dark"
            style={{ padding: '10px 24px', borderRadius: '30px', fontSize: '13px' }}
          >
            View All {category.name}
          </button>
        </div>
      )}
    </div>
  );
};
