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

interface CategoryManagerScreenProps {
  onBack: () => void;
}

export const CategoryManagerScreen: React.FC<CategoryManagerScreenProps> = ({ onBack }) => {
  const { activeStore } = useStoreManager();
  const [categories, setCategories] = useState<any[]>([]);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Category Form
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const res = await api.getCategories(activeStore.id);
      setCategories(res.categories || []);
      setAllCategories(res.all || []);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [activeStore]);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Category name is required.');
      return;
    }

    try {
      setSaving(true);
      await api.createCategory(activeStore!.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        parentId: parentId || undefined,
        isActive: true,
      });

      setName('');
      setDescription('');
      setImageUrl('');
      setParentId(null);
      setIsCreating(false);
      Alert.alert('Success', 'Category created successfully!');
      loadCategories();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (category: any) => {
    try {
      await api.updateCategory(activeStore!.id, category.id, {
        isActive: !category.isActive,
      });
      loadCategories();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update category');
    }
  };

  const handleDelete = (categoryId: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this category?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteCategory(activeStore!.id, categoryId);
            loadCategories();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete category');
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
        <Text style={styles.headerTitle}>Category Management</Text>
        <TouchableOpacity
          onPress={() => setIsCreating(!isCreating)}
          style={styles.addBtn}
        >
          <MaterialIcons name={isCreating ? 'close' : 'add'} size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Create Category Section */}
        {isCreating && (
          <View style={styles.createCard}>
            <Text style={styles.createTitle}>
              {parentId ? 'Add New Subcategory' : 'Add New Category'}
            </Text>

            <Text style={styles.inputLabel}>CATEGORY NAME *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Roses, Birthday Cakes, Photo Frames"
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.inputLabel}>PARENT CATEGORY (OPTIONAL FOR SUBCATEGORIES)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setParentId(null)}
                style={[styles.parentChip, !parentId && styles.parentChipActive]}
              >
                <Text style={[styles.parentChipText, !parentId && styles.parentChipTextActive]}>
                  None (Root Category)
                </Text>
              </TouchableOpacity>
              {categories.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setParentId(c.id)}
                  style={[styles.parentChip, parentId === c.id && styles.parentChipActive]}
                >
                  <Text style={[styles.parentChipText, parentId === c.id && styles.parentChipTextActive]}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>DESCRIPTION</Text>
            <TextInput
              style={[styles.input, { height: 60 }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Brief description for SEO and banner..."
              placeholderTextColor="#94A3B8"
              multiline
            />

            <Text style={styles.inputLabel}>IMAGE / BANNER URL</Text>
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
                <Text style={styles.saveBtnText}>Save Category</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Existing Categories List */}
        <Text style={styles.sectionHeader}>
          All Gifting Categories ({categories.length})
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          categories.map((cat) => (
            <View key={cat.id} style={styles.categoryCard}>
              <View style={styles.catRow}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.catName}>{cat.name}</Text>
                    <Text style={styles.slugTag}>/{cat.slug}</Text>
                  </View>
                  {cat.description && (
                    <Text style={styles.catDesc} numberOfLines={2}>
                      {cat.description}
                    </Text>
                  )}
                  <Text style={styles.productCount}>
                    {cat.children?.length || 0} Subcategories • {cat.productCount || 0} Products
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Switch
                    value={cat.isActive}
                    onValueChange={() => handleToggleActive(cat)}
                    trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                    thumbColor={cat.isActive ? '#16A34A' : '#F1F5F9'}
                  />
                  <TouchableOpacity onPress={() => handleDelete(cat.id)} style={{ padding: 4 }}>
                    <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Subcategories list */}
              {cat.children && cat.children.length > 0 && (
                <View style={styles.subContainer}>
                  <Text style={styles.subHeader}>Subcategories:</Text>
                  <View style={styles.subWrap}>
                    {cat.children.map((sub: any) => (
                      <View key={sub.id} style={styles.subBadge}>
                        <Text style={styles.subText}>{sub.name}</Text>
                        <TouchableOpacity onPress={() => handleDelete(sub.id)} style={{ marginLeft: 4 }}>
                          <MaterialIcons name="close" size={14} color="#64748B" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              )}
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
  addBtn: {
    padding: 6,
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
    marginBottom: 12,
  },
  createCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C5A059',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  createTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111413',
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5F6662',
    letterSpacing: 0.5,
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
  parentChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E8E2D6',
    marginRight: 8,
  },
  parentChipActive: {
    backgroundColor: '#111413',
    borderColor: '#111413',
  },
  parentChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5F6662',
  },
  parentChipTextActive: {
    color: '#FFFFFF',
  },
  saveBtn: {
    backgroundColor: '#111413',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    color: '#DFC08A',
    fontWeight: '700',
    fontSize: 14,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E2D6',
    marginBottom: 12,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  catName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111413',
  },
  slugTag: {
    fontSize: 12,
    color: '#C5A059',
    fontWeight: '600',
  },
  catDesc: {
    fontSize: 13,
    color: '#5F6662',
    marginTop: 4,
  },
  productCount: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 6,
    fontWeight: '500',
  },
  subContainer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  subHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  subWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#DFD3C2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  subText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111413',
  },
});
