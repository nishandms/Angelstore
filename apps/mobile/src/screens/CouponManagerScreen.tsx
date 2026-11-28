import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { api } from '../api/client';
import { COLORS } from '../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { formatCurrency } from '../utils/currency';

interface CouponManagerScreenProps {
  onBack: () => void;
}

export const CouponManagerScreen: React.FC<CouponManagerScreenProps> = ({ onBack }) => {
  const { activeStore } = useStoreManager();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Coupon Form
  const [isCreating, setIsCreating] = useState(false);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderValue, setMinOrderValue] = useState('499');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const currency = activeStore?.currency || 'INR';

  const loadCoupons = async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const res = await api.getCoupons(activeStore.id);
      setCoupons(res.coupons || []);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, [activeStore]);

  const handleCreate = async () => {
    if (!code.trim()) {
      Alert.alert('Validation', 'Coupon promo code is required.');
      return;
    }
    const val = parseFloat(discountValue);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Validation', 'Please enter a valid discount value.');
      return;
    }

    try {
      setSaving(true);
      await api.createCoupon(activeStore!.id, {
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        discountType,
        discountValue: val,
        minOrderValue: parseFloat(minOrderValue) || 0,
        maxDiscountAmount: maxDiscountAmount.trim() ? parseFloat(maxDiscountAmount) : undefined,
        isActive: true,
      });

      setCode('');
      setDescription('');
      setDiscountValue('10');
      setMinOrderValue('499');
      setMaxDiscountAmount('');
      setIsCreating(false);
      Alert.alert('Success', `Promo code ${code.toUpperCase()} created!`);
      loadCoupons();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cp: any) => {
    try {
      await api.updateCoupon(activeStore!.id, cp.id, {
        isActive: !cp.isActive,
      });
      loadCoupons();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update coupon');
    }
  };

  const handleDelete = (couponId: string, promoCode: string) => {
    Alert.alert('Delete Promo Code', `Are you sure you want to delete ${promoCode}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteCoupon(activeStore!.id, couponId);
            loadCoupons();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete coupon');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Promotions & Coupons</Text>
        <TouchableOpacity
          onPress={() => setIsCreating(!isCreating)}
          style={styles.addBtn}
        >
          <MaterialIcons name={isCreating ? 'close' : 'add'} size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Create Coupon Section */}
        {isCreating && (
          <View style={styles.createCard}>
            <Text style={styles.createTitle}>Create Discount Coupon</Text>

            <Text style={styles.inputLabel}>PROMO CODE *</Text>
            <TextInput
              style={[styles.input, { fontFamily: 'monospace', fontWeight: '700' }]}
              value={code}
              onChangeText={(t) => setCode(t.toUpperCase())}
              placeholder="e.g. CELEBRATE20, ANGELGIFT10"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
            />

            <Text style={styles.inputLabel}>DISCOUNT TYPE</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setDiscountType('PERCENTAGE')}
                style={[styles.typeBtn, discountType === 'PERCENTAGE' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, discountType === 'PERCENTAGE' && styles.typeBtnTextActive]}>
                  Percentage (%)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDiscountType('FIXED')}
                style={[styles.typeBtn, discountType === 'FIXED' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, discountType === 'FIXED' && styles.typeBtnTextActive]}>
                  Flat Amount (₹)
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>
                  {discountType === 'PERCENTAGE' ? 'PERCENT (%) *' : 'DISCOUNT (₹) *'}
                </Text>
                <TextInput
                  style={styles.input}
                  value={discountValue}
                  onChangeText={setDiscountValue}
                  placeholder={discountType === 'PERCENTAGE' ? '15' : '150'}
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>MIN ORDER (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={minOrderValue}
                  onChangeText={setMinOrderValue}
                  placeholder="499"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                />
              </View>
            </View>

            {discountType === 'PERCENTAGE' && (
              <>
                <Text style={styles.inputLabel}>MAX DISCOUNT CAP (₹, OPTIONAL)</Text>
                <TextInput
                  style={styles.input}
                  value={maxDiscountAmount}
                  onChangeText={setMaxDiscountAmount}
                  placeholder="e.g. 500"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                />
              </>
            )}

            <Text style={styles.inputLabel}>DESCRIPTION / TAGLINE</Text>
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="e.g. 20% off on all flowers and luxury hampers"
              placeholderTextColor="#94A3B8"
            />

            <TouchableOpacity
              onPress={handleCreate}
              disabled={saving}
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>Save Promo Coupon</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Coupons List */}
        <Text style={styles.sectionHeader}>Active Promo Codes ({coupons.length})</Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          coupons.map((cp) => (
            <View key={cp.id} style={styles.couponCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.codeText}>{cp.code}</Text>
                    <View style={styles.discountPill}>
                      <Text style={styles.discountPillText}>
                        {cp.discountType === 'PERCENTAGE'
                          ? `${cp.discountValue}% OFF`
                          : `${formatCurrency(cp.discountValue, currency)} OFF`}
                      </Text>
                    </View>
                  </View>

                  {cp.description ? (
                    <Text style={styles.couponDesc}>{cp.description}</Text>
                  ) : null}

                  <Text style={styles.couponMeta}>
                    Min Order: {formatCurrency(cp.minOrderValue || 0, currency)}
                    {cp.maxDiscountAmount ? ` • Max Cap: ${formatCurrency(cp.maxDiscountAmount, currency)}` : ''}
                  </Text>
                  <Text style={styles.usageText}>
                    Redemptions: {cp.usedCount || 0}{cp.maxUses ? ` / ${cp.maxUses}` : ''}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Switch
                    value={cp.isActive}
                    onValueChange={() => handleToggleActive(cp)}
                    trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                    thumbColor={cp.isActive ? '#16A34A' : '#F1F5F9'}
                  />
                  <TouchableOpacity onPress={() => handleDelete(cp.id, cp.code)} style={{ padding: 4 }}>
                    <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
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
    padding: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  addBtn: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  createCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  createTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 10,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeBtnActive: {
    backgroundColor: '#FBF8F1',
    borderColor: COLORS.secondary,
  },
  typeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  typeBtnTextActive: {
    color: COLORS.secondaryDark,
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  couponCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  codeText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  discountPill: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#C5A059',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.secondaryDark,
  },
  couponDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  couponMeta: {
    fontSize: 11,
    color: COLORS.text,
    marginTop: 4,
    fontWeight: '500',
  },
  usageText: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
});
