import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { OrderDTO } from '@angelstore/shared';
import { COLORS } from '../../theme/styles';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { formatCurrency } from '../../utils/currency';

interface OrderCardProps {
  order: OrderDTO;
  currency?: string;
  onPress: () => void;
  onFulfill: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  currency = 'INR',
  onPress,
  onFulfill,
}) => {
  const isFulfilled = order.fulfillmentStatus === 'FULFILLED';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.card}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: COLORS.surfaceSubtle, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
            <MaterialIcons name="receipt-long" size={18} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.orderNumber}>#{order.orderNumber}</Text>
            <Text style={styles.customerName}>{order.customerName}</Text>
          </View>
        </View>

        <View style={styles.badges}>
          <Badge
            label={order.fulfillmentStatus}
            variant={isFulfilled ? 'success' : 'warning'}
          />
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.itemSummary}>
          {order.items?.length || 1} Item(s) • {new Date(order.createdAt).toLocaleDateString()}
        </Text>
        <Text style={styles.amount}>
          {formatCurrency(order.totalAmount, currency)}
        </Text>
      </View>

      {!isFulfilled ? (
        <View style={styles.actionRow}>
          <Button
            title="Mark as Fulfilled"
            onPress={onFulfill}
            size="sm"
            variant="success"
            style={styles.fulfillButton}
          />
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  customerName: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  badges: {
    alignItems: 'flex-end',
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSubtle,
  },
  itemSummary: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  amount: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  actionRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  fulfillButton: {
    width: '100%',
  },
});
