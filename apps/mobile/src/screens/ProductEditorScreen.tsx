import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { Input } from '../components/atoms/Input';
import { Button } from '../components/atoms/Button';
import { ImagePickerBox } from '../components/molecules/ImagePickerBox';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface VariantItem {
  id?: string;
  title: string;
  sku: string;
  price: string;
  inventoryQuantity: string;
  options: Record<string, string>;
}

interface ProductEditorScreenProps {
  productId?: string;
  onBack: () => void;
  onSaved: () => void;
}

export const ProductEditorScreen: React.FC<ProductEditorScreenProps> = ({
  productId,
  onBack,
  onSaved,
}) => {
  const { products, createProduct, updateProduct, deleteProduct, activeStore, loadProducts } = useStoreManager();

  const existingProduct = productId ? products.find((p) => p.id === productId) : null;

  const [title, setTitle] = useState(existingProduct?.title || '');
  const [description, setDescription] = useState(existingProduct?.description || '');
  const [price, setPrice] = useState(existingProduct ? existingProduct.price.toString() : '');
  const [compareAtPrice, setCompareAtPrice] = useState(
    existingProduct?.compareAtPrice ? existingProduct.compareAtPrice.toString() : ''
  );
  const [costPrice, setCostPrice] = useState(
    existingProduct?.costPrice ? existingProduct.costPrice.toString() : ''
  );
  const [category, setCategory] = useState(existingProduct?.category || 'Flowers');
  const [inventoryQuantity, setInventoryQuantity] = useState(
    existingProduct ? existingProduct.inventoryQuantity.toString() : '20'
  );
  const [trackInventory, setTrackInventory] = useState(existingProduct ? existingProduct.trackInventory : true);
  const [images, setImages] = useState<string[]>(existingProduct?.images || []);

  // Gifting & Delivery settings
  const [preparationLeadTimeHours, setPreparationLeadTimeHours] = useState(
    (existingProduct as any)?.preparationLeadTimeHours?.toString() || '2'
  );
  const [isPersonalizable, setIsPersonalizable] = useState((existingProduct as any)?.isPersonalizable ?? false);
  const [isPerishable, setIsPerishable] = useState((existingProduct as any)?.isPerishable ?? false);
  const [allowSameDay, setAllowSameDay] = useState((existingProduct as any)?.allowSameDay ?? true);
  const [allowMidnight, setAllowMidnight] = useState((existingProduct as any)?.allowMidnight ?? true);
  const [badge, setBadge] = useState((existingProduct as any)?.badge || '');

  // Variants state
  const [hasVariants, setHasVariants] = useState(
    Boolean(existingProduct?.variants && existingProduct.variants.length > 0)
  );
  const [variants, setVariants] = useState<VariantItem[]>(
    existingProduct?.variants?.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku || '',
      price: v.price.toString(),
      inventoryQuantity: v.inventoryQuantity.toString(),
      options: v.options || {},
    })) || []
  );

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmDelete = () => {
    if (!productId) return;
    const productName = title.trim() || existingProduct?.title || 'this product';

    if (Platform.OS === 'web') {
      const confirmed = typeof globalThis !== 'undefined' && (globalThis as any).confirm
        ? (globalThis as any).confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)
        : true;
      if (confirmed) {
        handleDelete();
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
            onPress: handleDelete,
          },
        ]
      );
    }
  };

  const handleDelete = async () => {
    if (!productId) return;
    try {
      setDeleting(true);
      setError(null);
      await deleteProduct(productId);
      await loadProducts();
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to delete product');
      setDeleting(false);
    }
  };

  const currency = activeStore?.currency || 'INR';

  // Add default variants for gifting (Cakes, Flowers, Hampers, Finishes, Jewels)
  const addQuickVariants = (type: 'cakes' | 'flowers' | 'hampers' | 'finishes' | 'jewels') => {
    setHasVariants(true);
    const basePrice = price || '1299';
    if (type === 'cakes') {
      setVariants([
        { title: '0.5 kg', sku: 'CAKE-05', price: basePrice, inventoryQuantity: '20', options: { Weight: '0.5 kg' } },
        { title: '1.0 kg', sku: 'CAKE-10', price: String(Math.round(Number(basePrice) * 1.8)), inventoryQuantity: '15', options: { Weight: '1.0 kg' } },
        { title: '2.0 kg', sku: 'CAKE-20', price: String(Math.round(Number(basePrice) * 3.4)), inventoryQuantity: '10', options: { Weight: '2.0 kg' } },
      ]);
    } else if (type === 'flowers') {
      setVariants([
        { title: 'Standard Bouquet (10 Stems)', sku: 'FLW-STD', price: basePrice, inventoryQuantity: '25', options: { Size: 'Standard' } },
        { title: 'Deluxe Bouquet (20 Stems)', sku: 'FLW-DLX', price: String(Math.round(Number(basePrice) * 1.7)), inventoryQuantity: '20', options: { Size: 'Deluxe' } },
        { title: 'Grand Royal Bouquet (35 Stems)', sku: 'FLW-ROY', price: String(Math.round(Number(basePrice) * 2.8)), inventoryQuantity: '10', options: { Size: 'Grand' } },
      ]);
    } else if (type === 'hampers') {
      setVariants([
        { title: 'Petite Hamper Box', sku: 'SKU-PET', price: String(Math.round(Number(basePrice) * 0.7)), inventoryQuantity: '15', options: { 'Box Size': 'Petite (4 Items)' } },
        { title: 'Signature Trunk', sku: 'SKU-SIG', price: basePrice, inventoryQuantity: '20', options: { 'Box Size': 'Signature (7 Items)' } },
        { title: 'Grand Royale Trunk', sku: 'SKU-ROY', price: String(Math.round(Number(basePrice) * 1.6)), inventoryQuantity: '10', options: { 'Box Size': 'Grand Royale (12 Items)' } },
      ]);
    } else if (type === 'finishes') {
      setVariants([
        { title: 'Emerald Velvet Trunk', sku: 'SKU-EME', price: basePrice, inventoryQuantity: '15', options: { Finish: 'Emerald Velvet' } },
        { title: 'Ivory & Gold Foil Trunk', sku: 'SKU-IVY', price: basePrice, inventoryQuantity: '15', options: { Finish: 'Ivory & Gold' } },
        { title: 'Obsidian Noir Leatherette', sku: 'SKU-OBS', price: basePrice, inventoryQuantity: '15', options: { Finish: 'Obsidian Noir' } },
      ]);
    } else {
      setVariants([
        { title: '18K Solid Yellow Gold', sku: 'SKU-18KY', price: basePrice, inventoryQuantity: '10', options: { Metal: '18K Yellow Gold' } },
        { title: '18K Solid Rose Gold', sku: 'SKU-18KR', price: basePrice, inventoryQuantity: '10', options: { Metal: '18K Rose Gold' } },
        { title: 'Platinum 950', sku: 'SKU-PT95', price: String(Math.round(Number(basePrice) * 1.35)), inventoryQuantity: '5', options: { Metal: 'Platinum 950' } },
      ]);
    }
  };

  const removeVariant = (index: number) => {
    const next = [...variants];
    next.splice(index, 1);
    setVariants(next);
    if (next.length === 0) setHasVariants(false);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Product title is required');
      return;
    }
    if (!price || isNaN(Number(price))) {
      setError('Valid price is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
        costPrice: costPrice ? Number(costPrice) : undefined,
        category: category.trim() || undefined,
        inventoryQuantity: Number(inventoryQuantity || 0),
        trackInventory,
        images,
        preparationLeadTimeHours: parseInt(preparationLeadTimeHours) || 2,
        isPersonalizable,
        isPerishable,
        allowSameDay,
        allowMidnight,
        badge: badge.trim() || undefined,
        variants: hasVariants
          ? variants.map((v) => ({
              title: v.title,
              sku: v.sku || undefined,
              price: Number(v.price || price),
              inventoryQuantity: Number(v.inventoryQuantity || 0),
              options: v.options,
            }))
          : undefined,
      };

      if (productId) {
        await updateProduct(productId, payload);
      } else {
        await createProduct(payload);
      }

      await loadProducts();
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          <Text style={styles.backText}>Products</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {productId ? 'Edit Product' : 'Add New Product'}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {productId ? (
            <TouchableOpacity
              onPress={confirmDelete}
              disabled={loading || deleting}
              style={styles.headerDeleteBtn}
              accessibilityLabel="Delete product"
            >
              <MaterialIcons name="delete-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          ) : null}
          <Button
            title={loading ? 'Saving...' : 'Save'}
            size="sm"
            onPress={handleSave}
            loading={loading}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {error ? (
          <View style={[styles.errorBox, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
            <MaterialIcons name="error-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* 1. Camera & Gallery Image Picker */}
        <View style={styles.card}>
          <ImagePickerBox images={images} onImagesChange={setImages} />
        </View>

        {/* 2. Core Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Basic Information</Text>

          <Input
            label="Product Title *"
            placeholder="e.g. Classic Oversized Hoodie"
            value={title}
            onChangeText={setTitle}
          />

          <Input
            label="Description"
            placeholder="Describe materials, fit, care instructions..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Gifting Category</Text>
          <View style={styles.categoryRow}>
            {['Flowers', 'Cakes', 'Personalized Gifts', 'Gift Hampers', 'Chocolates', 'Jewellery'].map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.categoryBtn, category === cat && styles.categoryBtnActive]}
              >
                <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 3. Gifting & Delivery Configuration */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Gifting & Delivery Operations</Text>
          <Text style={styles.subtext}>Configure preparation, delivery cutoff and custom attributes</Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Input
              label="Prep Lead Time (Hours)"
              placeholder="2"
              value={preparationLeadTimeHours}
              onChangeText={setPreparationLeadTimeHours}
              keyboardType="number-pad"
              containerStyle={{ flex: 1 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Catalog Badge</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
                {['', 'Bestseller', 'Same Day', 'Personalizable', 'Trending', 'Luxury'].map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setBadge(b)}
                    style={[
                      styles.categoryBtn,
                      { paddingHorizontal: 8, paddingVertical: 4, marginRight: 6 },
                      badge === b && styles.categoryBtnActive,
                    ]}
                  >
                    <Text style={[styles.categoryText, badge === b && styles.categoryTextActive]}>
                      {b || 'None'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={[styles.switchRow, { marginTop: 10 }]}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.text }}>Same-Day Delivery</Text>
              <Text style={styles.subtext}>Eligible for express same-day orders</Text>
            </View>
            <Switch
              value={allowSameDay}
              onValueChange={setAllowSameDay}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={[styles.switchRow, { marginTop: 10 }]}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.text }}>Midnight Delivery</Text>
              <Text style={styles.subtext}>Eligible for 23:00-00:00 surprise slots</Text>
            </View>
            <Switch
              value={allowMidnight}
              onValueChange={setAllowMidnight}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={[styles.switchRow, { marginTop: 10 }]}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.text }}>Personalizable Gift</Text>
              <Text style={styles.subtext}>Collect custom text, photos or cake messages</Text>
            </View>
            <Switch
              value={isPersonalizable}
              onValueChange={setIsPersonalizable}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={[styles.switchRow, { marginTop: 10 }]}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.text }}>Perishable Item</Text>
              <Text style={styles.subtext}>Fresh flowers or bakery goods requiring fast delivery</Text>
            </View>
            <Switch
              value={isPerishable}
              onValueChange={setIsPerishable}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>
        </View>

        {/* 3. Pricing */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pricing</Text>
          <View style={styles.priceRow}>
            <Input
              label={`Price (${currency}) *`}
              placeholder="49.99"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              prefix={currency}
              containerStyle={{ flex: 1, marginRight: 8 }}
            />
            <Input
              label={`Compare Price`}
              placeholder="65.00"
              value={compareAtPrice}
              onChangeText={setCompareAtPrice}
              keyboardType="decimal-pad"
              prefix={currency}
              containerStyle={{ flex: 1 }}
            />
          </View>

          <Input
            label={`Cost Per Item (Profit Tracking)`}
            placeholder="15.00"
            value={costPrice}
            onChangeText={setCostPrice}
            keyboardType="decimal-pad"
            prefix={currency}
          />
        </View>

        {/* 4. Inventory */}
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.cardTitle}>Track Inventory</Text>
              <Text style={styles.subtext}>Automatically adjust stock when orders arrive</Text>
            </View>
            <Switch
              value={trackInventory}
              onValueChange={setTrackInventory}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          {trackInventory ? (
            <Input
              label="Stock Available"
              value={inventoryQuantity}
              onChangeText={setInventoryQuantity}
              keyboardType="number-pad"
              placeholder="20"
              containerStyle={{ marginTop: 12 }}
            />
          ) : null}
        </View>

        {/* 5. Product Variants (Size, Color) */}
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.cardTitle}>Product Variants</Text>
              <Text style={styles.subtext}>Offer options like multiple sizes or colors</Text>
            </View>
            <Switch
              value={hasVariants}
              onValueChange={(val) => {
                setHasVariants(val);
                if (val && variants.length === 0) {
                  addQuickVariants('hampers');
                }
              }}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          {hasVariants ? (
            <View style={styles.variantContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickAddRow}>
                <TouchableOpacity
                  onPress={() => addQuickVariants('cakes')}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddText}>+ Cake Weights</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => addQuickVariants('flowers')}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddText}>+ Bouquet Sizes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => addQuickVariants('hampers')}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddText}>+ Box Sizes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => addQuickVariants('finishes')}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddText}>+ Finishes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => addQuickVariants('jewels')}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddText}>+ Metals</Text>
                </TouchableOpacity>
              </ScrollView>

              {variants.map((v, idx) => (
                <View key={idx} style={styles.variantCard}>
                  <View style={styles.variantHeader}>
                    <Text style={styles.variantTitle}>{v.title}</Text>
                    <TouchableOpacity onPress={() => removeVariant(idx)}>
                      <Text style={styles.removeText}>Remove</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.variantInputs}>
                    <Input
                      label="Price"
                      value={v.price}
                      onChangeText={(val) => {
                        const next = [...variants];
                        next[idx].price = val;
                        setVariants(next);
                      }}
                      keyboardType="decimal-pad"
                      containerStyle={{ flex: 1, marginRight: 8, marginBottom: 0 }}
                    />
                    <Input
                      label="Stock"
                      value={v.inventoryQuantity}
                      onChangeText={(val) => {
                        const next = [...variants];
                        next[idx].inventoryQuantity = val;
                        setVariants(next);
                      }}
                      keyboardType="number-pad"
                      containerStyle={{ flex: 1, marginBottom: 0 }}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <Button
          title={loading ? 'Saving...' : 'Save Product'}
          onPress={handleSave}
          loading={loading}
          size="lg"
          style={{ marginTop: 10 }}
        />

        {productId ? (
          <TouchableOpacity
            onPress={confirmDelete}
            disabled={loading || deleting}
            style={styles.deleteDangerBtn}
            activeOpacity={0.8}
          >
            <MaterialIcons name="delete-forever" size={20} color="#DC2626" />
            <Text style={styles.deleteDangerText}>
              {deleting ? 'Deleting Product...' : 'Delete This Product'}
            </Text>
          </TouchableOpacity>
        ) : null}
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
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  errorBox: {
    backgroundColor: '#FDE8E8',
    borderColor: '#F98080',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#9B1C1C',
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  subtext: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  categoryBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  categoryTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  variantContainer: {
    marginTop: 16,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickAddBtn: {
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  quickAddText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  variantCard: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  variantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  variantTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  removeText: {
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '600',
  },
  variantInputs: {
    flexDirection: 'row',
  },
  headerDeleteBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteDangerBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#FEF2F2',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
    borderRadius: 12,
  },
  deleteDangerText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
});
