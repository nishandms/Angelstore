import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { ProductDTO } from '@angelstore/shared';
import { COLORS } from '../../theme/styles';
import { Badge } from '../atoms/Badge';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { formatCurrency } from '../../utils/currency';

interface ProductCardProps {
  product: ProductDTO;
  currency?: string;
  onPress: () => void;
  onAdjustStock?: () => void;
  onDelete?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency = 'INR',
  onPress,
  onAdjustStock,
  onDelete,
}) => {
  const coverImage = product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';
  const isOutOfStock = product.inventoryQuantity <= 0;
  const isLowStock = product.inventoryQuantity > 0 && product.inventoryQuantity <= 5;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.card}>
      <Image source={{ uri: coverImage }} style={styles.image} />
      
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{product.title}</Text>
          <Badge
            label={isOutOfStock ? 'OUT OF STOCK' : isLowStock ? 'LOW STOCK' : product.status}
            variant={isOutOfStock ? 'danger' : isLowStock ? 'warning' : 'success'}
          />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
          <Text style={styles.price}>
            {formatCurrency(product.price, currency)}
          </Text>
          {product.costPrice ? (
            <Text style={{ fontSize: 11, color: '#059669', fontWeight: '700', backgroundColor: '#ECFDF5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
              Cost: {formatCurrency(product.costPrice, currency)} ({Math.round(((product.price - product.costPrice) / product.price) * 100)}% margin)
            </Text>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Text style={styles.variantInfo}>
            {product.variants?.length ? `${product.variants.length} Variants` : 'Standard Product'}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity
              onPress={onAdjustStock}
              style={[styles.stockButton, { flexDirection: 'row', alignItems: 'center' }]}
              activeOpacity={0.7}
            >
              <MaterialIcons name="edit" size={11} color={COLORS.textMuted} style={{ marginRight: 3 }} />
              <Text style={styles.stockText}>
                Stock: <Text style={styles.stockQty}>{product.inventoryQuantity}</Text>
              </Text>
            </TouchableOpacity>

            {onDelete ? (
              <TouchableOpacity
                onPress={onDelete}
                style={styles.cardDeleteBtn}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Delete product"
              >
                <MaterialIcons name="delete-outline" size={16} color="#DC2626" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  image: {
    width: 74,
    height: 74,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSubtle,
  },
  content: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  variantInfo: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  stockButton: {
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stockText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  stockQty: {
    fontWeight: '700',
    color: COLORS.text,
  },
  cardDeleteBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
