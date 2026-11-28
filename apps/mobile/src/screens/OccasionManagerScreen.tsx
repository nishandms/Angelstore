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
  Image,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { api } from '../api/client';
import { COLORS } from '../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface OccasionManagerScreenProps {
  onBack: () => void;
}

export const OccasionManagerScreen: React.FC<OccasionManagerScreenProps> = ({ onBack }) => {
  const { activeStore } = useStoreManager();
  const [occasions, setOccasions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Occasion Form
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🎁');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadOccasions = async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const res = await api.getOccasions(activeStore.id);
      setOccasions(res.occasions || []);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load occasions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOccasions();
  }, [activeStore]);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Occasion name is required.');
      return;
    }

    try {
      setSaving(true);
      await api.createOccasion(activeStore!.id, {
        name: name.trim(),
        icon: icon.trim() || '🎁',
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        isActive: true,
      });

      setName('');
      setIcon('🎁');
      setDescription('');
      setImageUrl('');
      setIsCreating(false);
      Alert.alert('Success', 'Occasion created successfully!');
      loadOccasions();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create occasion');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (occ: any) => {
    try {
      await api.updateOccasion(activeStore!.id, occ.id, {
        isActive: !occ.isActive,
      });
      loadOccasions();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update occasion');
    }
  };

  const handleDelete = (occasionId: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to remove this occasion?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteOccasion(activeStore!.id, occasionId);
            loadOccasions();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete occasion');
          }
        },
      },
    ]);
  };

  const popularEmojis = ['🎂', '💍', '💐', '💝', '🎉', '🌟', '🥂', '👶'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Occasion Management</Text>
        <TouchableOpacity
          onPress={() => setIsCreating(!isCreating)}
          style={styles.addBtn}
        >
          <MaterialIcons name={isCreating ? 'close' : 'add'} size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Create Occasion Section */}
        {isCreating && (
          <View style={styles.createCard}>
            <Text style={styles.createTitle}>Add New Occasion</Text>

            <Text style={styles.inputLabel}>OCCASION NAME *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Birthday, Anniversary, Valentine's Day"
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.inputLabel}>ICON / EMOJI</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <TextInput
                style={[styles.input, { width: 60, textAlign: 'center', fontSize: 20 }]}
                value={icon}
                onChangeText={setIcon}
                maxLength={4}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {popularEmojis.map((e) => (
                  <TouchableOpacity
                    key={e}
                    onPress={() => setIcon(e)}
                    style={[styles.emojiChip, icon === e && styles.emojiChipActive]}
                  >
                    <Text style={{ fontSize: 18 }}>{e}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <Text style={styles.inputLabel}>DESCRIPTION</Text>
            <TextInput
              style={[styles.input, { height: 60 }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Tagline or subtitle for the occasion..."
              placeholderTextColor="#94A3B8"
              multiline
            />

            <Text style={styles.inputLabel}>BANNER IMAGE URL</Text>
            <TextInput
              style={styles.input}
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://images.unsplash.com/..."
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
                <Text style={styles.saveBtnText}>Save Occasion</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Occasions List */}
        <Text style={styles.sectionHeader}>
          Active Store Occasions ({occasions.length})
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          occasions.map((occ) => (
            <View key={occ.id} style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.iconCircle}>
                  <Text style={{ fontSize: 22 }}>{occ.icon || '🎁'}</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.occTitle}>{occ.name}</Text>
                    <Text style={styles.slugBadge}>/{occ.slug}</Text>
                  </View>
                  {occ.description ? (
                    <Text style={styles.occDesc} numberOfLines={2}>
                      {occ.description}
                    </Text>
                  ) : null}
                  <Text style={styles.prodCount}>
                    {occ.productCount || (occ.products?.length ?? 0)} Linked Products
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Switch
                    value={occ.isActive}
                    onValueChange={() => handleToggleActive(occ)}
                    trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                    thumbColor={occ.isActive ? '#16A34A' : '#F1F5F9'}
                  />
                  <TouchableOpacity onPress={() => handleDelete(occ.id)} style={{ padding: 4 }}>
                    <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>

              {occ.imageUrl ? (
                <View style={styles.bannerPreviewContainer}>
                  <Image source={{ uri: occ.imageUrl }} style={styles.bannerPreview} resizeMode="cover" />
                </View>
              ) : null}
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
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  createTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
  },
  emojiChip: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emojiChipActive: {
    borderColor: COLORS.secondary,
    backgroundColor: '#FBF8F1',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E8E2D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  occTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  slugBadge: {
    fontSize: 10,
    color: COLORS.textMuted,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  occDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  prodCount: {
    fontSize: 11,
    color: COLORS.secondaryDark,
    fontWeight: '600',
    marginTop: 4,
  },
  bannerPreviewContainer: {
    marginTop: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  bannerPreview: {
    width: '100%',
    height: 70,
    borderRadius: 8,
  },
});
