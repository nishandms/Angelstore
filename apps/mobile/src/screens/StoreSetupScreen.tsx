import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { Input } from '../components/atoms/Input';
import { Button } from '../components/atoms/Button';
import { DEFAULT_THEMES } from '@angelstore/shared';

interface StoreSetupScreenProps {
  onDone: () => void;
  onCancel?: () => void;
}

export const StoreSetupScreen: React.FC<StoreSetupScreenProps> = ({ onDone, onCancel }) => {
  const { createStore, stores, selectStore } = useStoreManager();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [selectedTheme, setSelectedTheme] = useState('minimal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, '-')) {
      const autoSlug = val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
      setSlug(autoSlug);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Store name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await createStore({
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
        currency,
        themePreset: selectedTheme,
      });
      onDone();
    } catch (err: any) {
      setError(err.message || 'Failed to provision store');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Provision New Storefront</Text>
        {onCancel ? (
          <TouchableOpacity onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Existing Stores List if switching */}
        {stores.length > 0 ? (
          <View style={styles.existingStores}>
            <Text style={styles.subHeader}>Your Existing Stores</Text>
            {stores.map((s) => (
              <TouchableOpacity
                key={s.id}
                onPress={async () => {
                  await selectStore(s);
                  onDone();
                }}
                style={styles.storeRow}
              >
                <View style={styles.storeIcon}>
                  <Text style={styles.storeIconText}>{s.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeRowName}>{s.name}</Text>
                  <Text style={styles.storeRowSlug}>{s.slug}.angelstore.com</Text>
                </View>
                <Text style={styles.switchBadge}>Switch</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Store Details</Text>
          <Text style={styles.cardSubtitle}>
            Setup your brand identity and your mobile e-commerce domain.
          </Text>

          <Input
            label="Store Name *"
            placeholder="e.g. Bella Boutique"
            value={name}
            onChangeText={handleNameChange}
            error={error ? error : undefined}
          />

          <Input
            label="Subdomain (Your Free URL)"
            placeholder="bellaboutique"
            value={slug}
            onChangeText={setSlug}
            autoCapitalize="none"
            suffix=".angelstore.com"
          />

          <Input
            label="Store Tagline / Description"
            placeholder="Curated apparel for modern living..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />

          {/* Currency */}
          <Text style={styles.label}>Store Currency</Text>
          <View style={styles.currencyRow}>
            {['INR', 'USD', 'EUR', 'GBP'].map((curr) => (
              <TouchableOpacity
                key={curr}
                onPress={() => setCurrency(curr)}
                style={[styles.currencyBtn, currency === curr && styles.currencyBtnActive]}
              >
                <Text style={[styles.currencyText, currency === curr && styles.currencyTextActive]}>
                  {curr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Theme Preset Choice */}
          <Text style={[styles.label, { marginTop: 18 }]}>Initial Theme Design</Text>
          <View style={styles.themeRow}>
            {Object.keys(DEFAULT_THEMES).map((key) => {
              const t = DEFAULT_THEMES[key];
              const isSelected = selectedTheme === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => setSelectedTheme(key)}
                  style={[styles.themeCard, isSelected && styles.themeCardSelected]}
                >
                  <View style={[styles.themeColorBar, { backgroundColor: t.colors.primary }]} />
                  <Text style={styles.themeName}>{key.toUpperCase()}</Text>
                  <Text style={styles.themeFont}>{t.typography.fontHeading}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Button
            title={loading ? 'Provisioning Storefront...' : 'Launch My Store'}
            onPress={handleCreate}
            loading={loading}
            size="lg"
            style={{ marginTop: 20 }}
          />
        </View>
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
    padding: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  cancelText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  existingStores: {
    marginBottom: 20,
  },
  subHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  storeIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  storeIconText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  storeRowName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  storeRowSlug: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  switchBadge: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  currencyBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  currencyText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  currencyTextActive: {
    color: COLORS.primary,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 10,
    alignItems: 'center',
  },
  themeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  themeColorBar: {
    width: '100%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
  themeFont: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
