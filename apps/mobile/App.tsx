import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useStoreManager } from './src/store/useStoreManager';
import { COLORS } from './src/theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

// Screens
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ProductEditorScreen } from './src/screens/ProductEditorScreen';
import { InventoryListScreen } from './src/screens/InventoryListScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { ProfitLossScreen } from './src/screens/ProfitLossScreen';
import { StoreSettingsScreen } from './src/screens/StoreSettingsScreen';
import { ThemeSelectorScreen } from './src/screens/ThemeSelectorScreen';
import { CategoryManagerScreen } from './src/screens/CategoryManagerScreen';
import { OccasionManagerScreen } from './src/screens/OccasionManagerScreen';
import { DeliveryManagerScreen } from './src/screens/DeliveryManagerScreen';
import { CouponManagerScreen } from './src/screens/CouponManagerScreen';

function MainNavigator() {
  const insets = useSafeAreaInsets();
  const {
    isAuthenticated,
    login,
    register,
    activeStore,
    loadInitialData,
    triggerPushAlert,
  } = useStoreManager();

  const [currentScreen, setCurrentScreen] = useState<
    | 'Dashboard'
    | 'InventoryList'
    | 'Orders'
    | 'ProfitLoss'
    | 'StoreSettings'
    | 'ProductEditor'
    | 'ThemeSelector'
    | 'CategoryManager'
    | 'OccasionManager'
    | 'DeliveryManager'
    | 'CouponManager'
  >('Dashboard');
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [bootstrapping, setBootstrapping] = useState(true);

  // Auto-authenticate as AngelStore Admin
  useEffect(() => {
    async function initApp() {
      try {
        try {
          await login('admin@angelstore.com', 'Admin123!');
        } catch {
          await register({
            email: 'admin@angelstore.com',
            password: 'Admin123!',
            name: 'AngelStore Admin',
            storeName: 'AngelStore',
            storeSlug: 'angelstore',
          });
        }
      } catch (e) {
        console.warn('Initial session bootstrap fallback:', e);
      } finally {
        setBootstrapping(false);
      }
    }

    initApp();
  }, []);

  const navigateTo = (screen: any, params?: any) => {
    if (params?.productId) {
      setSelectedProductId(params.productId);
    } else {
      setSelectedProductId(undefined);
    }
    setCurrentScreen(screen);
  };

  if (bootstrapping) {
    return (
      <View
        style={[
          styles.loadingContainer,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        <StatusBar style="dark" />
        <View style={styles.loadingBox}>
          <Image
            source={require('./assets/angelstore-logo.jpg')}
            style={styles.loadingLogoImage}
            resizeMode="contain"
          />
          <Text style={styles.loadingLogo}>ANGEL STORE</Text>
          <Text style={styles.loadingSub}>Executive Store Administrator</Text>
          <ActivityIndicator size="small" color={COLORS.secondaryDark} style={{ marginTop: 20 }} />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.safeArea,
        {
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <StatusBar style="dark" />

      {/* Screen View */}
      <View style={styles.content}>
        {currentScreen === 'Dashboard' && (
          <DashboardScreen onNavigate={navigateTo} />
        )}

        {currentScreen === 'ProductEditor' && (
          <ProductEditorScreen
            productId={selectedProductId}
            onBack={() => setCurrentScreen('InventoryList')}
            onSaved={() => setCurrentScreen('InventoryList')}
          />
        )}

        {currentScreen === 'InventoryList' && (
          <InventoryListScreen
            onBack={() => setCurrentScreen('Dashboard')}
            onSelectProduct={(id) => navigateTo('ProductEditor', { productId: id })}
            onAddProduct={() => navigateTo('ProductEditor')}
          />
        )}

        {currentScreen === 'Orders' && (
          <OrdersScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'ProfitLoss' && (
          <ProfitLossScreen
            onBack={() => setCurrentScreen('Dashboard')}
            onNavigateToProducts={() => setCurrentScreen('InventoryList')}
          />
        )}

        {currentScreen === 'ThemeSelector' && (
          <ThemeSelectorScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'CategoryManager' && (
          <CategoryManagerScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'OccasionManager' && (
          <OccasionManagerScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'DeliveryManager' && (
          <DeliveryManagerScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'CouponManager' && (
          <CouponManagerScreen onBack={() => setCurrentScreen('Dashboard')} />
        )}

        {currentScreen === 'StoreSettings' && (
          <StoreSettingsScreen
            onBack={() => setCurrentScreen('Dashboard')}
            onNavigate={navigateTo}
          />
        )}
      </View>
      {/* Bottom Navigation Bar */}
      <View
        style={[
          styles.bottomNav,
          {
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        {[
          { id: 'Dashboard', label: 'Overview', iconName: 'dashboard' as const },
          { id: 'InventoryList', label: 'Products', iconName: 'inventory-2' as const },
          { id: 'ThemeSelector', label: 'Website', iconName: 'palette' as const },
          { id: 'Orders', label: 'Orders', iconName: 'receipt-long' as const },
          { id: 'StoreSettings', label: 'Settings', iconName: 'settings' as const },
        ].map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => navigateTo(tab.id as any)}
              style={styles.navItem}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={tab.iconName}
                size={22}
                color={isActive ? COLORS.primary : COLORS.textMuted}
                style={{ marginBottom: 2 }}
              />
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingBox: {
    alignItems: 'center',
  },
  loadingLogoImage: {
    width: 120,
    height: 120,
    borderRadius: 20,
    marginBottom: 16,
  },
  loadingLogo: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: COLORS.text,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  loadingSub: {
    fontSize: 12,
    letterSpacing: 0.5,
    color: COLORS.textMuted,
    marginTop: 6,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: 10,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  navText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
