import { create } from 'zustand';
import { api } from '../api/client';
import {
  StoreDTO,
  ProductDTO,
  OrderDTO,
  CustomDomainDTO,
  DEFAULT_THEMES,
  LayoutBlock,
} from '@angelstore/shared';

export interface PushNotificationAlert {
  id: string;
  title: string;
  body: string;
  timestamp: string;
}

interface StoreManagerState {
  // Auth & User
  token: string | null;
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Stores
  stores: StoreDTO[];
  activeStore: StoreDTO | null;
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    productCount: number;
  };

  // Theme
  themeConfig: any | null;
  availablePresets: string[];

  // Products
  products: ProductDTO[];
  productsLoading: boolean;

  // Orders
  orders: OrderDTO[];
  ordersLoading: boolean;

  // Domains
  domains: CustomDomainDTO[];
  domainsLoading: boolean;

  // Push Notifications
  pushAlerts: PushNotificationAlert[];

  // Profit and Loss Analytics
  profitLoss: any | null;
  profitLossLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; name: string; storeName?: string; storeSlug?: string }) => Promise<void>;
  logout: () => void;
  loadInitialData: () => Promise<void>;
  selectStore: (store: StoreDTO) => Promise<void>;
  createStore: (payload: { name: string; slug?: string; description?: string; currency?: string; themePreset?: string }) => Promise<void>;
  updateStoreSettings: (payload: Partial<StoreDTO>) => Promise<void>;

  // Theme Actions
  loadTheme: () => Promise<void>;
  updateTheme: (payload: any) => Promise<void>;
  applyPreset: (presetName: string) => Promise<void>;
  uploadImage: (image: string, filename?: string) => Promise<{ success: boolean; url: string; filename: string }>;

  // Product Actions
  loadProducts: (params?: any) => Promise<void>;
  createProduct: (payload: any) => Promise<ProductDTO>;
  updateProduct: (productId: string, payload: any) => Promise<ProductDTO>;
  deleteProduct: (productId: string) => Promise<void>;
  adjustInventory: (productId: string, changeAmount: number, reason: string, variantId?: string) => Promise<void>;

  // Domain Actions
  loadDomains: () => Promise<void>;
  addDomain: (domain: string) => Promise<any>;
  verifyDomain: (domainId: string, simulateSuccess?: boolean) => Promise<boolean>;
  removeDomain: (domainId: string) => Promise<void>;

  // Order Actions
  loadOrders: () => Promise<void>;
  fulfillOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;

  // Analytics Actions
  loadProfitLoss: () => Promise<void>;

  // Push Alert Actions
  triggerPushAlert: (title: string, body: string) => void;
  dismissPushAlert: (id: string) => void;
}

export const useStoreManager = create<StoreManagerState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  stores: [],
  activeStore: null,
  metrics: {
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    productCount: 0,
  },

  profitLoss: null,
  profitLossLoading: false,

  themeConfig: null,
  availablePresets: Object.keys(DEFAULT_THEMES),

  products: [],
  productsLoading: false,

  orders: [],
  ordersLoading: false,

  domains: [],
  domainsLoading: false,

  pushAlerts: [],

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.login({ email, password });
      set({
        token: res.token,
        user: res.user,
        stores: res.stores,
        activeStore: res.stores[0] || null,
        isAuthenticated: true,
        isLoading: false,
      });

      if (res.stores[0]) {
        await get().selectStore(res.stores[0]);
      }
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Login failed' });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.register(payload);
      set({
        token: res.token,
        user: res.user,
        stores: [res.store],
        activeStore: res.store,
        isAuthenticated: true,
        isLoading: false,
      });
      await get().selectStore(res.store);
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Registration failed' });
      throw err;
    }
  },

  logout: () => {
    api.setToken(null);
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      stores: [],
      activeStore: null,
      products: [],
      orders: [],
      domains: [],
      themeConfig: null,
    });
  },

  loadInitialData: async () => {
    const { activeStore } = get();
    if (!activeStore) return;
    await Promise.all([
      get().loadTheme(),
      get().loadProducts(),
      get().loadOrders(),
      get().loadDomains(),
    ]);
  },

  selectStore: async (store: StoreDTO) => {
    set({ activeStore: store });
    try {
      const details = await api.getStoreDetails(store.id);
      set({
        activeStore: details.store,
        metrics: details.metrics,
      });
      await get().loadInitialData();
    } catch (err) {
      console.error('Failed to select store details:', err);
    }
  },

  createStore: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.createStore(payload);
      set((state) => ({
        stores: [res.store, ...state.stores],
        isLoading: false,
      }));
      await get().selectStore(res.store);
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      throw err;
    }
  },

  updateStoreSettings: async (payload) => {
    const { activeStore } = get();
    if (!activeStore) return;
    try {
      const res = await api.updateStoreSettings(activeStore.id, payload);
      set((state) => ({
        activeStore: res.store,
        stores: state.stores.map((s) => (s.id === res.store.id ? res.store : s)),
      }));
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  },

  loadTheme: async () => {
    const { activeStore } = get();
    if (!activeStore) return;
    try {
      const res = await api.getTheme(activeStore.id);
      set({
        themeConfig: res.themeConfig,
        availablePresets: res.availablePresets,
      });
    } catch (err) {
      console.error('Failed to load theme:', err);
    }
  },

  updateTheme: async (payload) => {
    const { activeStore } = get();
    if (!activeStore) return;
    try {
      const res = await api.updateTheme(activeStore.id, payload);
      set({ themeConfig: res.themeConfig });
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  },

  applyPreset: async (presetName: string) => {
    const { activeStore } = get();
    if (!activeStore) return;
    try {
      const res = await api.applyThemePreset(activeStore.id, presetName);
      set({ themeConfig: res.themeConfig });
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  },

  uploadImage: async (image: string, filename?: string) => {
    return api.uploadImage(image, filename);
  },

  loadProducts: async (params) => {
    const { activeStore } = get();
    if (!activeStore) return;
    set({ productsLoading: true });
    try {
      const res = await api.getProducts(activeStore.id, params);
      set({ products: res.products, productsLoading: false });
    } catch (err) {
      set({ productsLoading: false });
    }
  },

  createProduct: async (payload) => {
    const { activeStore } = get();
    if (!activeStore) throw new Error('No active store');
    const res = await api.createProduct(activeStore.id, payload);
    set((state) => ({
      products: [res.product, ...state.products],
      metrics: {
        ...state.metrics,
        productCount: state.metrics.productCount + 1,
      },
    }));
    return res.product;
  },

  updateProduct: async (productId, payload) => {
    const { activeStore } = get();
    if (!activeStore) throw new Error('No active store');
    const res = await api.updateProduct(activeStore.id, productId, payload);
    set((state) => ({
      products: state.products.map((p) => (p.id === productId ? res.product : p)),
    }));
    return res.product;
  },

  deleteProduct: async (productId) => {
    const { activeStore } = get();
    if (!activeStore) return;
    await api.deleteProduct(activeStore.id, productId);
    set((state) => ({
      products: state.products.filter((p) => p.id !== productId),
      metrics: {
        ...state.metrics,
        productCount: Math.max(0, state.metrics.productCount - 1),
      },
    }));
  },

  adjustInventory: async (productId, changeAmount, reason, variantId) => {
    const { activeStore } = get();
    if (!activeStore) return;
    const res = await api.adjustInventory(activeStore.id, productId, {
      changeAmount,
      reason,
      variantId,
    });
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, inventoryQuantity: res.newQuantity } : p
      ),
    }));
  },

  loadDomains: async () => {
    const { activeStore } = get();
    if (!activeStore) return;
    set({ domainsLoading: true });
    try {
      const res = await api.getDomains(activeStore.id);
      set({ domains: res.domains, domainsLoading: false });
    } catch (err) {
      set({ domainsLoading: false });
    }
  },

  addDomain: async (domain: string) => {
    const { activeStore } = get();
    if (!activeStore) throw new Error('No active store');
    const res = await api.addDomain(activeStore.id, domain);
    set((state) => ({
      domains: [res.domain, ...state.domains],
    }));
    return res;
  },

  verifyDomain: async (domainId: string, simulateSuccess = false) => {
    const { activeStore } = get();
    if (!activeStore) return false;
    const res = await api.verifyDomain(activeStore.id, domainId, simulateSuccess);
    if (res.verified) {
      set((state) => ({
        domains: state.domains.map((d) => (d.id === domainId ? res.domain : d)),
      }));
    }
    return res.verified;
  },

  removeDomain: async (domainId: string) => {
    const { activeStore } = get();
    if (!activeStore) return;
    await api.removeDomain(activeStore.id, domainId);
    set((state) => ({
      domains: state.domains.filter((d) => d.id !== domainId),
    }));
  },

  loadOrders: async () => {
    const { activeStore } = get();
    if (!activeStore) return;
    set({ ordersLoading: true });
    try {
      const res = await api.getOrders(activeStore.id);
      set({ orders: res.orders, ordersLoading: false });
    } catch (err) {
      set({ ordersLoading: false });
    }
  },

  fulfillOrder: async (orderId: string) => {
    const { activeStore } = get();
    if (!activeStore) return;
    const res = await api.fulfillOrder(activeStore.id, orderId);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? res.order : o)),
      metrics: {
        ...state.metrics,
        pendingOrders: Math.max(0, state.metrics.pendingOrders - 1),
      },
    }));
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    const { activeStore } = get();
    if (!activeStore) return;
    const res = await api.updateOrderStatus(activeStore.id, orderId, status);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? res.order : o)),
    }));
    // Refresh profit & loss if an order was marked delivered or cancelled
    get().loadProfitLoss();
  },

  loadProfitLoss: async () => {
    const { activeStore } = get();
    if (!activeStore) return;
    set({ profitLossLoading: true });
    try {
      const res = await api.getProfitLoss(activeStore.id);
      set({ profitLoss: res, profitLossLoading: false });
    } catch (err) {
      set({ profitLossLoading: false });
    }
  },

  triggerPushAlert: (title, body) => {
    const newAlert: PushNotificationAlert = {
      id: Math.random().toString(),
      title,
      body,
      timestamp: new Date().toLocaleTimeString(),
    };
    set((state) => ({
      pushAlerts: [newAlert, ...state.pushAlerts],
    }));
  },

  dismissPushAlert: (id) => {
    set((state) => ({
      pushAlerts: state.pushAlerts.filter((a) => a.id !== id),
    }));
  },
}));
