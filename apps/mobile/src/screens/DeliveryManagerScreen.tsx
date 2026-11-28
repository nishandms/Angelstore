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

interface DeliveryManagerScreenProps {
  onBack: () => void;
}

export const DeliveryManagerScreen: React.FC<DeliveryManagerScreenProps> = ({ onBack }) => {
  const { activeStore } = useStoreManager();
  const [activeTab, setActiveTab] = useState<'serviceAreas' | 'methods'>('serviceAreas');

  const [serviceAreas, setServiceAreas] = useState<any[]>([]);
  const [methods, setMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form for New PIN Code
  const [isAddingPin, setIsAddingPin] = useState(false);
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [sameDayCutoff, setSameDayCutoff] = useState('18');
  const [midnightCutoff, setMidnightCutoff] = useState('20');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const [areasRes, methodsRes] = await Promise.all([
        api.getServiceAreas(activeStore.id),
        api.getDeliveryMethods(activeStore.id),
      ]);
      setServiceAreas(areasRes.serviceAreas || []);
      setMethods(methodsRes.deliveryMethods || []);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load delivery configuration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeStore]);

  const handleAddPin = async () => {
    if (!pincode.trim() || pincode.length !== 6 || !city.trim() || !state.trim()) {
      Alert.alert('Validation', 'Please provide a valid 6-digit PIN code, City, and State.');
      return;
    }

    try {
      setSaving(true);
      await api.createServiceArea(activeStore!.id, {
        pincode: pincode.trim(),
        city: city.trim(),
        state: state.trim(),
        sameDayCutoffHour: parseInt(sameDayCutoff, 10) || 18,
        midnightCutoffHour: parseInt(midnightCutoff, 10) || 20,
        expressAvailable: true,
      });

      setPincode('');
      setCity('');
      setState('');
      setIsAddingPin(false);
      Alert.alert('Success', 'Serviceable PIN code added!');
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to add PIN code');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArea = async (area: any) => {
    try {
      await api.updateServiceArea(activeStore!.id, area.id, {
        isActive: !area.isActive,
      });
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update PIN area');
    }
  };

  const handleDeleteArea = (id: string) => {
    Alert.alert('Confirm Delete', 'Delete this serviceable area?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteServiceArea(activeStore!.id, id);
            loadData();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete service area');
          }
        },
      },
    ]);
  };

  const handleToggleMethod = async (method: any) => {
    try {
      await api.updateDeliveryMethod(activeStore!.id, method.id, {
        isActive: !method.isActive,
      });
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update delivery method');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery & Serviceability</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('serviceAreas')}
          style={[styles.tabItem, activeTab === 'serviceAreas' && styles.tabItemActive]}
        >
          <Text style={[styles.tabText, activeTab === 'serviceAreas' && styles.tabTextActive]}>
            Service Areas ({serviceAreas.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('methods')}
          style={[styles.tabItem, activeTab === 'methods' && styles.tabItemActive]}
        >
          <Text style={[styles.tabText, activeTab === 'methods' && styles.tabTextActive]}>
            Delivery Methods ({methods.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'serviceAreas' && (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={styles.sectionHeader}>Serviceable PIN Codes</Text>
              <TouchableOpacity
                onPress={() => setIsAddingPin(!isAddingPin)}
                style={styles.actionBtn}
              >
                <MaterialIcons name={isAddingPin ? 'close' : 'add'} size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>{isAddingPin ? 'Cancel' : 'Add PIN Code'}</Text>
              </TouchableOpacity>
            </View>

            {isAddingPin && (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Add New Service Area</Text>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>PIN CODE (6 DIGITS) *</Text>
                    <TextInput
                      style={styles.input}
                      value={pincode}
                      onChangeText={setPincode}
                      placeholder="e.g. 560038"
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>CITY *</Text>
                    <TextInput
                      style={styles.input}
                      value={city}
                      onChangeText={setCity}
                      placeholder="e.g. Bengaluru"
                    />
                  </View>
                </View>

                <Text style={styles.inputLabel}>STATE *</Text>
                <TextInput
                  style={styles.input}
                  value={state}
                  onChangeText={setState}
                  placeholder="e.g. Karnataka"
                />

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>SAME-DAY CUTOFF (24H)</Text>
                    <TextInput
                      style={styles.input}
                      value={sameDayCutoff}
                      onChangeText={setSameDayCutoff}
                      placeholder="18 (6:00 PM)"
                      keyboardType="number-pad"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>MIDNIGHT CUTOFF (24H)</Text>
                    <TextInput
                      style={styles.input}
                      value={midnightCutoff}
                      onChangeText={setMidnightCutoff}
                      placeholder="20 (8:00 PM)"
                      keyboardType="number-pad"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleAddPin}
                  disabled={saving}
                  style={styles.saveBtn}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Service Area</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {loading ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }} />
            ) : (
              serviceAreas.map((area) => (
                <View key={area.id} style={styles.areaCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.pinCodeText}>{area.pincode}</Text>
                        <Text style={styles.cityText}>
                          {area.city}, {area.state}
                        </Text>
                      </View>
                      <Text style={styles.cutoffInfo}>
                        Same-Day Cutoff: {area.sameDayCutoffHour}:00 • Midnight Cutoff: {area.midnightCutoffHour}:00
                      </Text>
                    </div>

                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      <Switch
                        value={area.isActive}
                        onValueChange={() => handleToggleArea(area)}
                        trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                        thumbColor={area.isActive ? '#16A34A' : '#F1F5F9'}
                      />
                      <TouchableOpacity onPress={() => handleDeleteArea(area.id)}>
                        <MaterialIcons name="delete-outline" size={18} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {activeTab === 'methods' && (
          <>
            <Text style={styles.sectionHeader}>Configured Delivery Methods</Text>

            {loading ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }} />
            ) : (
              methods.map((m) => (
                <View key={m.id} style={styles.methodCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.methodName}>{m.name}</Text>
                        <Text style={styles.codeBadge}>{m.code}</Text>
                      </View>
                      <Text style={styles.methodDesc}>{m.description}</Text>
                      <Text style={styles.methodFee}>
                        Base Fee: {m.basePrice === 0 ? 'FREE' : formatCurrency(m.basePrice, 'INR')}
                      </Text>
                    </View>

                    <Switch
                      value={m.isActive}
                      onValueChange={() => handleToggleMethod(m)}
                      trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                      thumbColor={m.isActive ? '#16A34A' : '#F1F5F9'}
                    />
                  </View>

                  {/* Slots list */}
                  {m.slots && m.slots.length > 0 && (
                    <View style={styles.slotsBox}>
                      <Text style={styles.slotsTitle}>Configured Time Windows & Capacities:</Text>
                      {m.slots.map((s: any) => (
                        <View key={s.id} style={styles.slotRow}>
                          <Text style={styles.slotLabel}>• {s.slotLabel}</Text>
                          <Text style={styles.slotCap}>Max: {s.capacity} orders/day</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E2D6',
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111413',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E2D6',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#111413',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5F6662',
  },
  tabTextActive: {
    color: '#111413',
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#5F6662',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#111413',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnText: {
    color: '#DFC08A',
    fontSize: 12,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C5A059',
    marginBottom: 20,
    elevation: 2,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111413',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5F6662',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E8E2D6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111413',
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: '#111413',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    color: '#DFC08A',
    fontWeight: '700',
    fontSize: 14,
  },
  areaCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E2D6',
    marginBottom: 10,
  },
  pinCodeText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111413',
  },
  cityText: {
    fontSize: 14,
    color: '#5F6662',
    fontWeight: '500',
  },
  cutoffInfo: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  methodCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E2D6',
    marginBottom: 14,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111413',
  },
  codeBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C5A059',
    backgroundColor: '#FAF5ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DFD3C2',
  },
  methodDesc: {
    fontSize: 13,
    color: '#5F6662',
    marginTop: 4,
  },
  methodFee: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
    marginTop: 6,
  },
  slotsBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  slotsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  slotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  slotLabel: {
    fontSize: 12,
    color: '#111413',
  },
  slotCap: {
    fontSize: 12,
    color: '#94A3B8',
  },
});
