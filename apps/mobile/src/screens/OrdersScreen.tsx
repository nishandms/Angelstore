import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  RefreshControl,
  Alert,
  Image,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { OrderCard } from '../components/molecules/OrderCard';
import { Badge } from '../components/atoms/Badge';
import { formatCurrency } from '../utils/currency';

interface OrdersScreenProps {
  onBack: () => void;
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({ onBack }) => {
  const { orders, ordersLoading, loadOrders, fulfillOrder, updateOrderStatus, activeStore } = useStoreManager();

  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'DELIVERED' | 'CANCELLED'>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [updating, setUpdating] = useState(false);

  const activeStatuses = ['CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY_FOR_DISPATCH', 'OUT_FOR_DELIVERY'];

  const filteredOrders = orders.filter((o: any) => {
    if (filter === 'ACTIVE') return activeStatuses.includes(o.status);
    if (filter === 'DELIVERED') return o.status === 'DELIVERED';
    if (filter === 'CANCELLED') return o.status === 'CANCELLED';
    return true;
  });

  const currency = activeStore?.currency || 'INR';

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdating(true);
      await updateOrderStatus(orderId, newStatus);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev: any) =>
          prev ? { ...prev, status: newStatus } : null
        );
      }
      Alert.alert('Status Updated', `Order status changed to ${newStatus}. Live tracking updated.`);
      loadOrders();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return '#059669';
      case 'OUT_FOR_DELIVERY':
      case 'READY_FOR_DISPATCH':
        return '#2563EB';
      case 'PREPARING':
      case 'ACCEPTED':
        return '#D97706';
      case 'CANCELLED':
        return '#DC2626';
      default:
        return '#64748B';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          <Text style={styles.backText}>Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gifting Orders Hub</Text>
        <TouchableOpacity onPress={() => loadOrders()} style={{ padding: 4 }}>
          <MaterialIcons name="refresh" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { id: 'ALL', label: `All (${orders.length})` },
          {
            id: 'ACTIVE',
            label: `In Progress (${orders.filter((o: any) => activeStatuses.includes(o.status)).length})`,
          },
          {
            id: 'DELIVERED',
            label: `Delivered (${orders.filter((o: any) => o.status === 'DELIVERED').length})`,
          },
          {
            id: 'CANCELLED',
            label: `Cancelled (${orders.filter((o: any) => o.status === 'CANCELLED').length})`,
          },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setFilter(tab.id as any)}
            style={[styles.tab, filter === tab.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, filter === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={ordersLoading} onRefresh={() => loadOrders()} />}
      >
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order: any) => (
            <TouchableOpacity
              key={order.id}
              onPress={() => setSelectedOrder(order)}
              style={styles.orderCard}
              activeOpacity={0.85}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Text style={styles.orderNum}>#{order.orderNumber}</Text>
                  <Text style={styles.orderDate}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: `${getStatusBadgeColor(order.status)}15`, borderColor: getStatusBadgeColor(order.status) },
                  ]}
                >
                  <Text style={[styles.statusPillText, { color: getStatusBadgeColor(order.status) }]}>
                    {order.status?.replace(/_/g, ' ')}
                  </Text>
                </View>
              </View>

              {/* Gifting Destination summary */}
              <View style={styles.giftingSummary}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <MaterialIcons name="card-giftcard" size={16} color={COLORS.secondary} />
                  <Text style={styles.recipientSummary}>
                    To: {order.recipientName || order.customerName} {order.deliveryCity ? `(${order.deliveryCity})` : ''}
                  </Text>
                </View>

                {order.deliveryDate && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <MaterialIcons name="schedule" size={16} color="#64748B" />
                    <Text style={styles.deliverySlotSummary}>
                      {order.deliveryDate} • {order.deliverySlotLabel || order.deliveryMethodCode || 'Standard Slot'}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.orderCardFooter}>
                <Text style={styles.orderItemsCount}>
                  {order.items?.length || 1} Item(s)
                </Text>
                <Text style={styles.orderTotal}>
                  {formatCurrency(order.totalAmount, currency)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="inventory-2" size={48} color="#94A3B8" style={{ marginBottom: 8 }} />
            <Text style={styles.emptyTitle}>No orders in this category</Text>
            <Text style={styles.emptySubtitle}>All customer orders will appear here automatically.</Text>
          </View>
        )}
      </ScrollView>

      {/* Order Detail Modal */}
      {selectedOrder ? (
        <Modal visible={Boolean(selectedOrder)} animationType="slide" transparent>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Order #{selectedOrder.orderNumber}</Text>
                  <Text style={styles.modalSub}>{new Date(selectedOrder.createdAt).toLocaleString()}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                  <MaterialIcons name="close" size={24} color="#475569" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody} contentContainerStyle={{ paddingBottom: 30 }}>
                {/* Status Badges */}
                <View style={styles.badgeRow}>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: `${getStatusBadgeColor(selectedOrder.status)}18`, borderColor: getStatusBadgeColor(selectedOrder.status) },
                    ]}
                  >
                    <Text style={[styles.statusPillText, { color: getStatusBadgeColor(selectedOrder.status) }]}>
                      Status: {selectedOrder.status?.replace(/_/g, ' ')}
                    </Text>
                  </View>

                  <Badge
                    label={`Payment: ${selectedOrder.paymentStatus || 'PAID'}`}
                    variant={selectedOrder.paymentStatus === 'PAID' ? 'success' : 'warning'}
                  />
                </View>

                {/* Gifting & Delivery Schedule Card */}
                <View style={styles.sectionCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <MaterialIcons name="local-shipping" size={20} color={COLORS.primary} />
                    <Text style={styles.cardHeader}>Gifting Delivery Destination</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Recipient:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.recipientName || selectedOrder.customerName}
                    </Text>
                  </View>

                  {selectedOrder.recipientPhone ? (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Recipient Phone:</Text>
                      <Text style={styles.infoValue}>{selectedOrder.recipientPhone}</Text>
                    </View>
                  ) : null}

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Scheduled Date:</Text>
                    <Text style={[styles.infoValue, { color: COLORS.secondaryDark, fontWeight: '700' }]}>
                      {selectedOrder.deliveryDate || 'Standard Delivery'}
                    </Text>
                  </View>

                  {selectedOrder.deliverySlotLabel ? (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Time Slot:</Text>
                      <Text style={styles.infoValue}>{selectedOrder.deliverySlotLabel}</Text>
                    </View>
                  ) : null}

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Address / PIN:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.deliveryAddress || selectedOrder.shippingAddress?.street || 'Not provided'}
                      {selectedOrder.deliveryCity ? `, ${selectedOrder.deliveryCity}` : ''}
                      {selectedOrder.deliveryPincode ? ` - ${selectedOrder.deliveryPincode}` : ''}
                    </Text>
                  </View>
                </View>

                {/* Gift Message Card */}
                {selectedOrder.giftMessage ? (
                  <View style={[styles.sectionCard, { backgroundColor: '#FDFBF7', borderColor: '#E8E2D6' }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <MaterialIcons name="favorite" size={18} color="#E11D48" />
                      <Text style={[styles.cardHeader, { color: '#881337' }]}>Sender's Greeting Card Message</Text>
                    </View>
                    <Text style={styles.giftMessageText}>"{selectedOrder.giftMessage}"</Text>
                    <Text style={styles.senderSign}>
                      From: {selectedOrder.senderName || selectedOrder.customerName || 'Anonymous Gifter'}
                    </Text>
                  </View>
                ) : null}

                {/* Items & Customizations */}
                <View style={styles.sectionCard}>
                  <Text style={styles.cardHeader}>Purchased Gifts ({selectedOrder.items?.length || 0})</Text>
                  {selectedOrder.items?.map((item: any, idx: number) => {
                    const cust = item.customizations || {};
                    return (
                      <View key={idx} style={styles.itemRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{item.productTitle}</Text>
                          {item.variantTitle ? (
                            <Text style={styles.itemVariant}>Variant: {item.variantTitle}</Text>
                          ) : null}

                          {/* Customizations / Cake message */}
                          {cust.cakeMessage ? (
                            <View style={styles.customBadge}>
                              <Text style={styles.customBadgeText}>
                                🎂 Message on Cake: "{cust.cakeMessage}"
                              </Text>
                            </View>
                          ) : null}

                          {cust.name ? (
                            <View style={styles.customBadge}>
                              <Text style={styles.customBadgeText}>
                                ✍ Personalized Name: {cust.name}
                              </Text>
                            </View>
                          ) : null}

                          {cust.photoUrl ? (
                            <View style={{ marginTop: 6 }}>
                              <Text style={{ fontSize: 11, color: COLORS.textMuted }}>Custom Photo Uploaded:</Text>
                              <Image
                                source={{ uri: cust.photoUrl }}
                                style={{ width: 60, height: 60, borderRadius: 6, marginTop: 4 }}
                                resizeMode="cover"
                              />
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.itemQty}>x{item.quantity}</Text>
                        <Text style={styles.itemPrice}>
                          {formatCurrency(item.totalPrice, currency)}
                        </Text>
                      </View>
                    );
                  })}

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Grand Total:</Text>
                    <Text style={styles.totalAmount}>
                      {formatCurrency(selectedOrder.totalAmount, currency)}
                    </Text>
                  </View>
                </View>

                {/* Status Workflow Action Buttons */}
                <View style={styles.sectionCard}>
                  <Text style={styles.cardHeader}>Update Gifting Lifecycle</Text>
                  <Text style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 12 }}>
                    Each transition records an audit milestone and updates customer tracking.
                  </Text>

                  <View style={{ gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder.id, 'ACCEPTED')}
                      disabled={updating}
                      style={[styles.statusActionBtn, { borderColor: '#D97706', backgroundColor: '#FEF3C7' }]}
                    >
                      <MaterialIcons name="done" size={18} color="#B45309" />
                      <Text style={[styles.statusActionText, { color: '#B45309' }]}>1. Accept Order</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder.id, 'PREPARING')}
                      disabled={updating}
                      style={[styles.statusActionBtn, { borderColor: '#CA8A04', backgroundColor: '#FEF08A' }]}
                    >
                      <MaterialIcons name="kitchen" size={18} color="#854D0E" />
                      <Text style={[styles.statusActionText, { color: '#854D0E' }]}>2. Start Preparing / Baking</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder.id, 'READY_FOR_DISPATCH')}
                      disabled={updating}
                      style={[styles.statusActionBtn, { borderColor: '#2563EB', backgroundColor: '#DBEAFE' }]}
                    >
                      <MaterialIcons name="inventory" size={18} color="#1D4ED8" />
                      <Text style={[styles.statusActionText, { color: '#1D4ED8' }]}>3. Ready For Dispatch (Packed)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder.id, 'OUT_FOR_DELIVERY')}
                      disabled={updating}
                      style={[styles.statusActionBtn, { borderColor: '#7C3AED', backgroundColor: '#EDE9FE' }]}
                    >
                      <MaterialIcons name="moped" size={18} color="#6D28D9" />
                      <Text style={[styles.statusActionText, { color: '#6D28D9' }]}>4. Out For Delivery (Rider Dispatched)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder.id, 'DELIVERED')}
                      disabled={updating}
                      style={[styles.statusActionBtn, { borderColor: '#059669', backgroundColor: '#D1FAE5' }]}
                    >
                      <MaterialIcons name="check-circle" size={18} color="#047857" />
                      <Text style={[styles.statusActionText, { color: '#047857' }]}>5. Mark as Delivered (Gift Received)</Text>
                    </TouchableOpacity>

                    {selectedOrder.status !== 'CANCELLED' && (
                      <TouchableOpacity
                        onPress={() => {
                          Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
                            { text: 'Keep Order', style: 'cancel' },
                            {
                              text: 'Yes, Cancel',
                              style: 'destructive',
                              onPress: () => handleUpdateStatus(selectedOrder.id, 'CANCELLED'),
                            },
                          ]);
                        }}
                        disabled={updating}
                        style={[styles.statusActionBtn, { borderColor: '#EF4444', backgroundColor: '#FEE2E2', marginTop: 4 }]}
                      >
                        <MaterialIcons name="cancel" size={18} color="#B91C1C" />
                        <Text style={[styles.statusActionText, { color: '#B91C1C' }]}>Cancel Order</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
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
  tabs: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: COLORS.surface,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderNum: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  orderDate: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  giftingSummary: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  recipientSummary: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  deliverySlotSummary: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  orderItemsCount: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  orderTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  modalBody: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoValue: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  giftMessageText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#881337',
    lineHeight: 18,
  },
  senderSign: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9F1239',
    marginTop: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  itemVariant: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  customBadge: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E8E2D6',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  customBadgeText: {
    fontSize: 10.5,
    color: COLORS.secondaryDark,
    fontWeight: '600',
  },
  itemQty: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginRight: 12,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  statusActionBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statusActionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
