import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../../theme/styles';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';

interface InventoryAdjustModalProps {
  visible: boolean;
  productTitle: string;
  currentStock: number;
  onClose: () => void;
  onSave: (amount: number, reason: string) => Promise<void>;
}

export const InventoryAdjustModal: React.FC<InventoryAdjustModalProps> = ({
  visible,
  productTitle,
  currentStock,
  onClose,
  onSave,
}) => {
  const [adjustment, setAdjustment] = useState(1);
  const [direction, setDirection] = useState<'ADD' | 'SUBTRACT'>('ADD');
  const [reason, setReason] = useState('RESTOCK');
  const [loading, setLoading] = useState(false);

  const finalDelta = direction === 'ADD' ? adjustment : -adjustment;
  const projectedStock = Math.max(0, currentStock + finalDelta);

  const handleSave = async () => {
    try {
      setLoading(true);
      await onSave(finalDelta, reason);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.title}>Adjust Inventory</Text>
          <Text style={styles.productName} numberOfLines={1}>{productTitle}</Text>

          {/* Current vs Projected */}
          <View style={styles.stockOverview}>
            <View style={styles.stockItem}>
              <Text style={styles.stockLabel}>Current</Text>
              <Text style={styles.stockValue}>{currentStock}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
            <View style={styles.stockItem}>
              <Text style={styles.stockLabel}>After Update</Text>
              <Text style={[styles.stockValue, styles.projectedValue]}>
                {projectedStock}
              </Text>
            </View>
          </View>

          {/* Direction toggle */}
          <View style={styles.toggleRow}>
            <TouchableOpacity
              onPress={() => setDirection('ADD')}
              style={[styles.toggleBtn, direction === 'ADD' && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, direction === 'ADD' && styles.toggleTextActive]}>
                + Add Stock (Restock)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setDirection('SUBTRACT')}
              style={[styles.toggleBtn, direction === 'SUBTRACT' && styles.toggleActiveDanger]}
            >
              <Text style={[styles.toggleText, direction === 'SUBTRACT' && styles.toggleTextDanger]}>
                - Remove Stock
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quantity Selector */}
          <View style={styles.counterRow}>
            <TouchableOpacity
              onPress={() => setAdjustment(Math.max(1, adjustment - 5))}
              style={styles.stepBtn}
            >
              <Text style={styles.stepText}>-5</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setAdjustment(Math.max(1, adjustment - 1))}
              style={styles.stepBtn}
            >
              <Text style={styles.stepText}>-1</Text>
            </TouchableOpacity>

            <Text style={styles.counterValue}>{adjustment}</Text>

            <TouchableOpacity
              onPress={() => setAdjustment(adjustment + 1)}
              style={styles.stepBtn}
            >
              <Text style={styles.stepText}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setAdjustment(adjustment + 5)}
              style={styles.stepBtn}
            >
              <Text style={styles.stepText}>+5</Text>
            </TouchableOpacity>
          </View>

          {/* Reason Selection */}
          <Text style={styles.reasonLabel}>Audit Reason</Text>
          <View style={styles.reasons}>
            {['RESTOCK', 'MANUAL_ADJUSTMENT', 'RETURN', 'DAMAGED'].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setReason(r)}
                style={[styles.reasonBadge, reason === r && styles.reasonBadgeSelected]}
              >
                <Text style={[styles.reasonBadgeText, reason === r && styles.reasonBadgeTextSelected]}>
                  {r.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={onClose}
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title={loading ? 'Saving...' : 'Apply Adjustment'}
              variant="primary"
              loading={loading}
              onPress={handleSave}
              style={{ flex: 1.5 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  productName: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  stockOverview: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  stockItem: {
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  stockValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  projectedValue: {
    color: COLORS.primary,
  },
  arrow: {
    fontSize: 18,
    color: COLORS.textLight,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  toggleActiveDanger: {
    backgroundColor: '#FDE8E8',
    borderColor: COLORS.danger,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  toggleTextActive: {
    color: COLORS.primary,
  },
  toggleTextDanger: {
    color: COLORS.danger,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  stepBtn: {
    width: 44,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  counterValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    minWidth: 40,
    textAlign: 'center',
  },
  reasonLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  reasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  reasonBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  reasonBadgeSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  reasonBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  reasonBadgeTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
  },
});
