import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { Input } from '../components/atoms/Input';
import { Button } from '../components/atoms/Button';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface StoreSettingsScreenProps {
  onBack?: () => void;
  onNavigate?: (screen: string) => void;
}

const STOREFRONT_URL =
  process.env.EXPO_PUBLIC_STOREFRONT_URL ||
  (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(':4000', ':3000');

export const StoreSettingsScreen: React.FC<StoreSettingsScreenProps> = ({ onNavigate }) => {
  const {
    activeStore,
    updateStoreSettings,
    user,
    logout,
  } = useStoreManager();

  const [name, setName] = useState(activeStore?.name || 'AngelStore');
  const [description, setDescription] = useState(activeStore?.description || '');
  const [currency, setCurrency] = useState(activeStore?.currency || 'INR');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSavedSuccess(false);
      await updateStoreSettings({
        name,
        description,
        currency,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update store settings');
    } finally {
      setSaving(false);
    }
  };

  const openWebsite = () => {
    const webUrl = STOREFRONT_URL;
    Linking.openURL(webUrl).catch(() => {
      Alert.alert('Store URL', `Storefront URL: ${webUrl}`);
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialIcons name="settings" size={22} color="#0F172A" />
          <View>
            <Text style={styles.headerTitle}>AngelStore Settings</Text>
            <Text style={styles.headerSub}>Admin & Storefront Configuration</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Live Storefront Status Banner */}
        <View style={styles.statusBanner}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MaterialIcons name="fiber-manual-record" size={10} color="#10B981" />
              <Text style={styles.liveStatus}>Online Store Active</Text>
            </View>
            <Text style={styles.storeAddressText}>{STOREFRONT_URL}</Text>
          </View>
          <TouchableOpacity onPress={openWebsite} style={styles.previewBtn} activeOpacity={0.8}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={styles.previewBtnText}>Open Web Store</Text>
              <MaterialIcons name="open-in-new" size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Website & Sections Customizer Quick Link */}
        {onNavigate && (
          <TouchableOpacity
            onPress={() => onNavigate('ThemeSelector')}
            style={{
              backgroundColor: '#111413',
              borderRadius: 14,
              padding: 14,
              marginBottom: 16,
              borderWidth: 1.5,
              borderColor: COLORS.secondary,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
            activeOpacity={0.85}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: 'rgba(197, 160, 89, 0.2)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialIcons name="palette" size={20} color={COLORS.secondary} />
              </View>
              <View>
                <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' }}>
                  Website Sections & Hero Editor
                </Text>
                <Text style={{ color: '#CBD5E1', fontSize: 11, marginTop: 1 }}>
                  Customize hero banner, reorder sections, edit text & colors
                </Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={COLORS.secondary} />
          </TouchableOpacity>
        )}

        {savedSuccess && (
          <View style={styles.successBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MaterialIcons name="check-circle" size={16} color="#059669" />
              <Text style={styles.successText}>Store configuration saved successfully!</Text>
            </View>
          </View>
        )}

        {/* Brand Profile Card */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <MaterialIcons name="storefront" size={20} color="#0F172A" />
            <Text style={styles.cardTitle}>Brand & Store Identity</Text>
          </View>
          <Text style={styles.cardSubtitle}>
            This information is displayed to clients shopping on the website.
          </Text>

          <Input
            label="Store Name"
            placeholder="AngelStore"
            value={name}
            onChangeText={setName}
          />

          <Input
            label="Store Description / Tagline"
            placeholder="Premium Curated Essentials..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          {/* Currency */}
          <Text style={styles.fieldLabel}>BASE CURRENCY</Text>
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

          <View style={{ marginTop: 20 }}>
            <Button
              title={saving ? 'Saving Changes...' : 'Save Configuration'}
              onPress={handleSave}
              loading={saving}
            />
          </View>
        </View>

        {/* Administrator Profile Card */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <MaterialIcons name="admin-panel-settings" size={20} color="#0F172A" />
            <Text style={styles.cardTitle}>Admin Account</Text>
          </View>
          <View style={styles.adminInfoRow}>
            <Text style={styles.adminLabel}>Logged in as:</Text>
            <Text style={styles.adminVal}>{user?.email || 'admin@angelstore.com'}</Text>
          </View>
          <View style={styles.adminInfoRow}>
            <Text style={styles.adminLabel}>Role:</Text>
            <Text style={styles.adminVal}>Executive Store Administrator</Text>
          </View>
          <View style={styles.adminInfoRow}>
            <Text style={styles.adminLabel}>System Platform:</Text>
            <Text style={styles.adminVal}>AngelStore Android Manager</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  statusBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  liveStatus: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  storeAddressText: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },
  previewBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  previewBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  successBanner: {
    backgroundColor: '#DEF7EC',
    borderColor: '#31C48D',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  successText: {
    color: '#03543F',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginTop: 12,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  currencyBtnActive: {
    borderColor: '#0F172A',
    backgroundColor: '#0F172A',
  },
  currencyText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  currencyTextActive: {
    color: '#FFFFFF',
  },
  adminInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  adminLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  adminVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
});
