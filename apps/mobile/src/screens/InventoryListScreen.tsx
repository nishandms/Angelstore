import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { ProductCard } from '../components/molecules/ProductCard';
import { InventoryAdjustModal } from '../components/organisms/InventoryAdjustModal';
import { ProductDTO } from '@angelstore/shared';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface InventoryListScreenProps {
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
  onAddProduct?: () => void;
}

export const InventoryListScreen: React.FC<InventoryListScreenProps> = ({
  onBack,
  onSelectProduct,
  onAddProduct,
}) => {
  const { products, productsLoading, loadProducts, adjustInventory, deleteProduct, activeStore } = useStoreManager();

  useEffect(() => {
    loadProducts();
  }, []);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState<ProductDTO | null>(null);

  const confirmDeleteProduct = (product: ProductDTO) => {
    const productName = product.title || 'this product';
    if (Platform.OS === 'web') {
      const confirmed = typeof globalThis !== 'undefined' && (globalThis as any).confirm
        ? (globalThis as any).confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)
        : true;
      if (confirmed) {
        deleteProduct(product.id);
      }
    } else {
      Alert.alert(
        'Delete Product',
        `Are you sure you want to delete "${productName}"? This action cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => deleteProduct(product.id),
          },
        ]
      );
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    if (filter === 'LOW_STOCK') {
      return p.inventoryQuantity > 0 && p.inventoryQuantity <= 5;
    }
    if (filter === 'OUT_OF_STOCK') {
      return p.inventoryQuantity <= 0;
    }
    return true;
  });

  const currency = activeStore?.currency || 'INR';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          <Text style={styles.backText}>Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inventory & Stock</Text>
        {onAddProduct ? (
          <TouchableOpacity
            onPress={onAddProduct}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#111413',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              gap: 4,
            }}
          >
            <MaterialIcons name="add" size={16} color="#DFC08A" />
            <Text style={{ color: '#DFC08A', fontWeight: '700', fontSize: 12 }}>+ Product</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      <View style={[styles.searchBar, { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 }]}>
        <MaterialIcons name="search" size={20} color={COLORS.textLight} />
        <TextInput
          placeholder="Search products, SKUs, categories..."
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { flex: 1, paddingLeft: 0 }]}
          placeholderTextColor={COLORS.textLight}
        />
      </View>

      {/* Filter Badges */}
      <View style={styles.filterRow}>
        {[
          { id: 'ALL', label: `All (${products.length})`, icon: undefined },
          { id: 'LOW_STOCK', label: 'Low Stock', icon: 'warning' as const, iconColor: '#D97706' },
          { id: 'OUT_OF_STOCK', label: 'Out of Stock', icon: 'remove-circle-outline' as const, iconColor: '#DC2626' },
        ].map((f) => (
          <TouchableOpacity
            key={f.id}
            onPress={() => setFilter(f.id as any)}
            style={[styles.filterBtn, filter === f.id && styles.filterBtnActive, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}
          >
            {f.icon ? <MaterialIcons name={f.icon} size={13} color={f.iconColor} /> : null}
            <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={productsLoading} onRefresh={() => loadProducts()} />}
      >
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onPress={() => onSelectProduct(p.id)}
              onAdjustStock={() => setSelectedProductForAdjust(p)}
              onDelete={() => confirmDeleteProduct(p)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="inventory-2" size={44} color="#94A3B8" style={{ marginBottom: 8 }} />
            <Text style={styles.emptyTitle}>No matching products</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search or filters.</Text>
          </View>
        )}
      </ScrollView>

      {/* Quick Stock Adjustment Modal */}
      {selectedProductForAdjust ? (
        <InventoryAdjustModal
          visible={Boolean(selectedProductForAdjust)}
          productTitle={selectedProductForAdjust.title}
          currentStock={selectedProductForAdjust.inventoryQuantity}
          onClose={() => setSelectedProductForAdjust(null)}
          onSave={async (amount, reason) => {
            await adjustInventory(selectedProductForAdjust.id, amount, reason);
          }}
        />
      ) : null}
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
  backText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: COLORS.surface,
  },
  searchInput: {
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 14,
    color: COLORS.text,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  filterTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
