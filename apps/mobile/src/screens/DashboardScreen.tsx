import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Platform,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Header } from '../components/organisms/Header';
import { StatCard } from '../components/atoms/StatCard';
import { OrderCard } from '../components/molecules/OrderCard';
import { formatCurrency } from '../utils/currency';

interface DashboardScreenProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const {
    activeStore,
    metrics,
    orders,
    ordersLoading,
    loadOrders,
    fulfillOrder,
    loadTheme,
    loadProducts,
    products,
    domains,
  } = useStoreManager();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadOrders(), loadTheme(), loadProducts()]);
    setRefreshing(false);
  };

  const currency = activeStore?.currency || 'INR';
  const hasProducts = metrics.productCount > 0;
  const hasDomains = domains.length > 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayDeliveries = orders.filter((o) => o.deliveryDate === todayStr || (o.createdAt && o.createdAt.startsWith(todayStr))).length;
  const lowInventoryCount = products.filter((p) => (p.inventoryQuantity ?? 0) <= 5).length;

  return (
    <View style={styles.container}>
      <Header
        onSwitchStore={() => onNavigate('StoreSetup')}
        onPreviewStore={() => onNavigate('ThemeSelector')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing || ordersLoading} onRefresh={onRefresh} />}
      >
        {/* Welcome Banner */}
        <View style={styles.welcomeBanner}>
          <Text style={styles.greeting}>EXECUTIVE DASHBOARD</Text>
          <Text style={styles.storeTitle}>ANGEL STORE</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
            <Text style={{ color: COLORS.secondary, fontSize: 11 }}>✦</Text>
            <Text style={styles.subdomainTag}>
              Curated Luxury Store • Port 3000 • Live
            </Text>
          </View>
        </View>

        {/* Financial Highlights Card */}
        <TouchableOpacity
          onPress={() => onNavigate('ProfitLoss')}
          style={styles.financialCard}
          activeOpacity={0.85}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={styles.finLabel}>ALL-TIME GROSS PROFIT</Text>
              <Text style={styles.finProfit}>
                {formatCurrency(metrics.totalRevenue > 0 ? metrics.totalRevenue * 0.6 : 0, currency)}
              </Text>
              <Text style={styles.finSub}>
                Revenue: {formatCurrency(metrics.totalRevenue, currency)} • ~60% Margin
              </Text>
            </View>
            <View style={styles.finArrowBtn}>
              <Text style={styles.finArrowText}>View P&L ›</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Metrics Grid */}
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.metricsGrid}>
          <StatCard
            label="Total Revenue"
            value={formatCurrency(metrics.totalRevenue, currency)}
            subtext="All-time gross sales"
            badge="Live"
          />
          <StatCard
            label="Pending Orders"
            value={metrics.pendingOrders}
            subtext="Needs fulfillment"
            badge={metrics.pendingOrders > 0 ? 'Action' : undefined}
          />
        </View>

        <View style={[styles.metricsGrid, { marginTop: 10 }]}>
          <StatCard
            label="Total Orders"
            value={metrics.totalOrders}
            subtext="Customer orders"
          />
          <StatCard
            label="Catalog Items"
            value={metrics.productCount}
            subtext="In active catalog"
          />
        </View>

        <View style={[styles.metricsGrid, { marginTop: 10 }]}>
          <StatCard
            label="Today's Deliveries"
            value={todayDeliveries}
            subtext="Deliveries today"
            badge={todayDeliveries > 0 ? 'Today' : undefined}
          />
          <StatCard
            label="Low Inventory"
            value={lowInventoryCount}
            subtext="≤ 5 units left"
            badge={lowInventoryCount > 0 ? 'Restock' : undefined}
          />
        </View>

        {/* Gifting Management Hub */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Gifting Platform Hub</Text>
        
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          <TouchableOpacity
            onPress={() => onNavigate('CategoryManager')}
            style={[styles.actionButton, { flex: 1, backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E8E2D6' }]}
          >
            <MaterialIcons name="category" size={24} color="#111413" style={{ marginBottom: 4 }} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#111413' }}>Categories</Text>
            <Text style={{ fontSize: 10.5, color: '#5F6662', marginTop: 2 }}>Subcategories & tags</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onNavigate('OccasionManager')}
            style={[styles.actionButton, { flex: 1, backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E8E2D6' }]}
          >
            <MaterialIcons name="celebration" size={24} color="#111413" style={{ marginBottom: 4 }} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#111413' }}>Occasions</Text>
            <Text style={{ fontSize: 10.5, color: '#5F6662', marginTop: 2 }}>Birthdays, wedding...</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          <TouchableOpacity
            onPress={() => onNavigate('DeliveryManager')}
            style={[styles.actionButton, { flex: 1, backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E8E2D6' }]}
          >
            <MaterialIcons name="local-shipping" size={24} color="#111413" style={{ marginBottom: 4 }} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#111413' }}>Delivery & Slots</Text>
            <Text style={{ fontSize: 10.5, color: '#5F6662', marginTop: 2 }}>PIN codes & cutoffs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onNavigate('CouponManager')}
            style={[styles.actionButton, { flex: 1, backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E8E2D6' }]}
          >
            <MaterialIcons name="local-offer" size={24} color="#111413" style={{ marginBottom: 4 }} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#111413' }}>Promotions</Text>
            <Text style={{ fontSize: 10.5, color: '#5F6662', marginTop: 2 }}>Coupons & discounts</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Action Buttons */}
        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Management Actions</Text>

        {/* Website & Sections Customizer Banner */}
        <TouchableOpacity
          onPress={() => onNavigate('ThemeSelector')}
          style={{
            backgroundColor: '#111413',
            borderRadius: 14,
            padding: 14,
            marginBottom: 12,
            borderWidth: 1.5,
            borderColor: COLORS.secondary,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
          activeOpacity={0.85}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(197, 160, 89, 0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialIcons name="palette" size={20} color={COLORS.secondary} />
            </View>
            <View>
              <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' }}>
                Website & Hero Section Editor
              </Text>
              <Text style={{ color: '#CBD5E1', fontSize: 11, marginTop: 1 }}>
                Edit hero text, reorder sections, and customize live site
              </Text>
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={22} color={COLORS.secondary} />
        </TouchableOpacity>

        <View style={styles.actionGrid}>
          <TouchableOpacity
            onPress={() => onNavigate('ProductEditor')}
            style={styles.actionButton}
          >
            <MaterialIcons name="add-circle-outline" size={24} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.actionText}>Add Product</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onNavigate('InventoryList')}
            style={styles.actionButton}
          >
            <MaterialIcons name="inventory-2" size={24} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.actionText}>Inventory</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onNavigate('Orders')}
            style={styles.actionButton}
          >
            <MaterialIcons name="receipt-long" size={24} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.actionText}>Orders</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onNavigate('ProfitLoss')}
            style={styles.actionButton}
          >
            <MaterialIcons name="trending-up" size={24} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.actionText}>P & L Report</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Orders */}
        <View style={styles.recentOrdersHeader}>
          <Text style={styles.sectionTitle}>Recent Orders</Text>
          <TouchableOpacity onPress={() => onNavigate('Orders')}>
            <Text style={styles.viewAllText}>View All ({orders.length})</Text>
          </TouchableOpacity>
        </View>

        {orders.length > 0 ? (
          orders.slice(0, 3).map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              currency={currency}
              onPress={() => onNavigate('Orders')}
              onFulfill={() => fulfillOrder(order.id)}
            />
          ))
        ) : (
          <View style={styles.emptyOrders}>
            <MaterialIcons name="shopping-bag" size={44} color="#94A3B8" style={{ marginBottom: 8 }} />
            <Text style={styles.emptyOrdersTitle}>No orders yet</Text>
            <Text style={styles.emptyOrdersSub}>
              Share your store link with customers to make your first sale!
            </Text>
          </View>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  welcomeBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2D3832',
  },
  greeting: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '700',
    letterSpacing: 2,
  },
  storeTitle: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 2.5,
    color: '#FFFFFF',
    marginTop: 4,
  },
  subdomainTag: {
    fontSize: 12,
    color: '#D8E3DD',
    marginTop: 4,
    fontWeight: '500',
  },
  financialCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#18201C',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  finLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  finProfit: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  finSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  finArrowBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  finArrowText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  recentOrdersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  emptyOrders: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyOrdersIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyOrdersTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyOrdersSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
