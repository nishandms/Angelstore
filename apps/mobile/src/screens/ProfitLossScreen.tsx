import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
  Platform,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { formatCurrency } from '../utils/currency';

interface ProfitLossScreenProps {
  onBack?: () => void;
  onNavigateToProducts?: () => void;
}

export const ProfitLossScreen: React.FC<ProfitLossScreenProps> = ({
  onBack,
  onNavigateToProducts,
}) => {
  const {
    activeStore,
    profitLoss,
    profitLossLoading,
    loadProfitLoss,
  } = useStoreManager();

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProfitLoss();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfitLoss();
    setRefreshing(false);
  };

  const summary = profitLoss?.summary || {
    totalRevenue: 0,
    totalCogs: 0,
    grossProfit: 0,
    profitMarginPercentage: 0,
    totalOrders: 0,
    ordersByStatus: {},
  };

  const products = profitLoss?.productBreakdown || [];
  const currency = activeStore?.currency || 'INR';

  const profitRatio = summary.totalRevenue > 0
    ? Math.min(1, Math.max(0, summary.grossProfit / summary.totalRevenue))
    : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialIcons name="diamond" size={24} color={COLORS.secondary} />
          <View>
            <Text style={styles.headerTitle}>Profit & Loss Statement</Text>
            <Text style={styles.headerSub}>Executive Fine Jewelry & Luxury Financial Overview</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing || profitLossLoading} onRefresh={onRefresh} />}
      >
        {/* Main P&L Summary Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>NET GROSS PROFIT</Text>
          <Text style={styles.heroProfit}>
            {formatCurrency(summary.grossProfit, currency)}
          </Text>

          <View style={[styles.marginPill, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
            <MaterialIcons name="verified" size={14} color="#34D399" />
            <Text style={styles.marginText}>
              {summary.profitMarginPercentage}% Net Margin
            </Text>
          </View>

          {/* Revenue vs Cost Bar */}
          <View style={styles.barContainer}>
            <View style={[styles.profitSegment, { flex: Math.max(profitRatio, 0.05) }]} />
            <View style={[styles.costSegment, { flex: Math.max(1 - profitRatio, 0.05) }]} />
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.legendText}>Profit: {formatCurrency(summary.grossProfit, currency)}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.legendText}>COGS: {formatCurrency(summary.totalCogs, currency)}</Text>
            </View>
          </View>
        </View>

        {/* 2x2 Metric Grid */}
        <View style={styles.grid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>TOTAL SALES (REVENUE)</Text>
            <Text style={styles.metricVal}>{formatCurrency(summary.totalRevenue, currency)}</Text>
            <Text style={styles.metricHint}>From {summary.totalOrders} website orders</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>COST OF GOODS (COGS)</Text>
            <Text style={[styles.metricVal, { color: '#D97706' }]}>{formatCurrency(summary.totalCogs, currency)}</Text>
            <Text style={styles.metricHint}>Direct product wholesale costs</Text>
          </View>
        </View>

        {/* Orders Fulfillment Distribution */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionHeading}>Order Volume Status</Text>
          <View style={styles.statusChipsRow}>
            <View style={styles.statusChip}>
              <MaterialIcons name="check-circle" size={14} color="#059669" style={{ marginBottom: 2 }} />
              <Text style={styles.statusChipCount}>{summary.ordersByStatus?.DELIVERED || 0}</Text>
              <Text style={styles.statusChipLabel}>Delivered</Text>
            </View>
            <View style={styles.statusChip}>
              <MaterialIcons name="local-shipping" size={14} color="#2563EB" style={{ marginBottom: 2 }} />
              <Text style={styles.statusChipCount}>{summary.ordersByStatus?.SHIPPED || 0}</Text>
              <Text style={styles.statusChipLabel}>Shipped</Text>
            </View>
            <View style={styles.statusChip}>
              <MaterialIcons name="hourglass-top" size={14} color="#D97706" style={{ marginBottom: 2 }} />
              <Text style={styles.statusChipCount}>{summary.ordersByStatus?.PROCESSING || 0}</Text>
              <Text style={styles.statusChipLabel}>Processing</Text>
            </View>
            <View style={styles.statusChip}>
              <MaterialIcons name="schedule" size={14} color="#64748B" style={{ marginBottom: 2 }} />
              <Text style={styles.statusChipCount}>{summary.ordersByStatus?.PENDING || 0}</Text>
              <Text style={styles.statusChipLabel}>Pending</Text>
            </View>
          </View>
        </View>

        {/* Product Profitability Leaderboard */}
        <View style={styles.leaderboardSection}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={styles.sectionHeading}>Product Profitability</Text>
            {onNavigateToProducts && (
              <TouchableOpacity onPress={onNavigateToProducts} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>
                  View Catalog
                </Text>
                <MaterialIcons name="chevron-right" size={18} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>

          {products.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialIcons name="insights" size={40} color="#94A3B8" style={{ marginBottom: 8 }} />
              <Text style={styles.emptyText}>No product performance recorded yet.</Text>
            </View>
          ) : (
            products.map((item: any, idx: number) => {
              const isTop = idx === 0 && item.profit > 0;
              return (
                <View key={item.id} style={[styles.productCard, isTop && styles.topProductCard]}>
                  <View style={styles.productRow}>
                    {/* Rank Badge */}
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankText}>#{idx + 1}</Text>
                    </View>

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.productTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.productMeta}>
                        Retail: {formatCurrency(item.price, currency)} • Cost: {formatCurrency(item.costPrice, currency)} • Stock: {item.inventoryQuantity}
                      </Text>
                    </View>

                    {/* Profit Badge */}
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.productProfit}>
                        +{formatCurrency(item.profit, currency)}
                      </Text>
                      <View
                        style={[
                          styles.productMarginPill,
                          {
                            backgroundColor:
                              item.margin >= 50
                                ? '#DEF7EC'
                                : item.margin > 0
                                ? '#FEF08A'
                                : '#F1F5F9',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.productMarginText,
                            {
                              color:
                                item.margin >= 50
                                  ? '#03543F'
                                  : item.margin > 0
                                  ? '#854D0E'
                                  : '#64748B',
                            },
                          ]}
                        >
                          {item.unitsSold} sold ({item.margin}%)
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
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
    backgroundColor: COLORS.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 0.5,
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2D3832',
    shadowColor: '#141816',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  heroProfit: {
    fontSize: 34,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#FFFFFF',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  marginPill: {
    backgroundColor: 'rgba(197, 168, 128, 0.15)',
    borderColor: 'rgba(197, 168, 128, 0.35)',
    borderWidth: 1,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  marginText: {
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 13,
  },
  barContainer: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: '#334155',
    marginBottom: 12,
  },
  profitSegment: {
    backgroundColor: '#10B981',
  },
  costSegment: {
    backgroundColor: '#F59E0B',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
  },
  metricHint: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  statusSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  statusChipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusChip: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statusChipCount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  statusChipLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
  leaderboardSection: {
    marginBottom: 20,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  topProductCard: {
    borderColor: '#10B981',
    borderWidth: 1.5,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  productMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  productProfit: {
    fontSize: 15,
    fontWeight: '800',
    color: '#059669',
  },
  productMarginPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
  },
  productMarginText: {
    fontSize: 10,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 13,
  },
});
