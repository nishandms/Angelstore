import { Platform } from 'react-native';
import {
  ProductDTO,
  ProductVariantDTO,
  ThemeConfigDTO,
  StoreDTO,
  CustomDomainDTO,
  OrderDTO,
  DEFAULT_THEMES,
} from '@angelstore/shared';

// Connects to local dev machine: uses EXPO_PUBLIC_API_URL or current local network IP
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'web' ? 'http://localhost:4000' : 'http://10.148.219.93:4000');

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
    }

    return data as T;
  }

  // --- AUTH ---
  async register(body: { email: string; password: string; name: string; storeName?: string; storeSlug?: string }) {
    const res = await this.request<{ token: string; user: any; store: StoreDTO }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    this.setToken(res.token);
    return res;
  }

  async login(body: { email: string; password: string }) {
    const res = await this.request<{ token: string; user: any; stores: StoreDTO[] }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    this.setToken(res.token);
    return res;
  }

  async getMe() {
    return this.request<{ user: any }>('/api/auth/me');
  }

  // --- STORES ---
  async getMyStores() {
    return this.request<{ stores: StoreDTO[] }>('/api/stores/my-stores');
  }

  async createStore(body: { name: string; slug?: string; description?: string; currency?: string; themePreset?: string }) {
    return this.request<{ store: StoreDTO }>('/api/stores', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async getStoreDetails(storeId: string) {
    return this.request<{
      store: StoreDTO;
      metrics: { totalRevenue: number; totalOrders: number; pendingOrders: number; productCount: number };
    }>(`/api/stores/${storeId}`);
  }

  async updateStoreSettings(storeId: string, body: Partial<StoreDTO>) {
    return this.request<{ store: StoreDTO }>(`/api/stores/${storeId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  // --- THEME ---
  async getTheme(storeId: string) {
    return this.request<{ themeConfig: any; availablePresets: string[] }>(`/api/stores/${storeId}/theme`);
  }

  async updateTheme(storeId: string, body: any) {
    return this.request<{ themeConfig: any }>(`/api/stores/${storeId}/theme`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async applyThemePreset(storeId: string, presetName: string) {
    return this.request<{ themeConfig: any }>(`/api/stores/${storeId}/theme/preset`, {
      method: 'POST',
      body: JSON.stringify({ presetName }),
    });
  }

  // --- PRODUCTS & INVENTORY ---
  async getProducts(storeId: string, params: { category?: string; status?: string; search?: string } = {}) {
    const q = new URLSearchParams();
    if (params.category) q.append('category', params.category);
    if (params.status) q.append('status', params.status);
    if (params.search) q.append('search', params.search);
    const queryString = q.toString() ? `?${q.toString()}` : '';
    return this.request<{ products: ProductDTO[] }>(`/api/stores/${storeId}/products${queryString}`);
  }

  async createProduct(storeId: string, body: any) {
    return this.request<{ product: ProductDTO }>(`/api/stores/${storeId}/products`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateProduct(storeId: string, productId: string, body: any) {
    return this.request<{ product: ProductDTO }>(`/api/stores/${storeId}/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteProduct(storeId: string, productId: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/products/${productId}`, {
      method: 'DELETE',
    });
  }

  async adjustInventory(storeId: string, productId: string, body: { changeAmount: number; reason: string; variantId?: string }) {
    return this.request<{ message: string; newQuantity: number }>(`/api/stores/${storeId}/products/${productId}/inventory`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  // --- CUSTOM DOMAINS ---
  async getDomains(storeId: string) {
    return this.request<{ domains: CustomDomainDTO[] }>(`/api/stores/${storeId}/domains`);
  }

  async addDomain(storeId: string, domain: string) {
    return this.request<{ domain: CustomDomainDTO; instructions: any }>(`/api/stores/${storeId}/domains`, {
      method: 'POST',
      body: JSON.stringify({ domain }),
    });
  }

  async verifyDomain(storeId: string, domainId: string, simulateSuccess = false) {
    return this.request<{ verified: boolean; message: string; domain: CustomDomainDTO }>(
      `/api/stores/${storeId}/domains/${domainId}/verify`,
      {
        method: 'POST',
        body: JSON.stringify({ simulateSuccess }),
      }
    );
  }

  async removeDomain(storeId: string, domainId: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/domains/${domainId}`, {
      method: 'DELETE',
    });
  }

  // --- ORDERS ---
  async getOrders(storeId: string, params: { status?: string; fulfillmentStatus?: string } = {}) {
    const q = new URLSearchParams();
    if (params.status) q.append('status', params.status);
    if (params.fulfillmentStatus) q.append('fulfillmentStatus', params.fulfillmentStatus);
    const queryString = q.toString() ? `?${q.toString()}` : '';
    return this.request<{ orders: OrderDTO[] }>(`/api/stores/${storeId}/orders${queryString}`);
  }

  async fulfillOrder(storeId: string, orderId: string) {
    return this.request<{ message: string; order: OrderDTO }>(`/api/stores/${storeId}/orders/${orderId}/fulfill`, {
      method: 'PATCH',
    });
  }

  async updateOrderStatus(storeId: string, orderId: string, status: string) {
    return this.request<{ message: string; order: OrderDTO }>(`/api/stores/${storeId}/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // --- MEDIA & UPLOADS ---
  async uploadImage(image: string, filename?: string) {
    return this.request<{ success: boolean; url: string; filename: string }>('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ image, filename }),
    });
  }

  // --- PROFIT AND LOSS ANALYTICS ---
  async getProfitLoss(storeId: string) {
    return this.request<{
      summary: {
        totalRevenue: number;
        totalCogs: number;
        grossProfit: number;
        profitMarginPercentage: number;
        totalOrders: number;
        ordersByStatus: Record<string, number>;
      };
      productBreakdown: Array<{
        id: string;
        title: string;
        category: string;
        price: number;
        costPrice: number;
        unitsSold: number;
        revenue: number;
        cost: number;
        profit: number;
        margin: number;
        inventoryQuantity: number;
        image: string;
      }>;
    }>(`/api/stores/${storeId}/profit-loss`);
  }

  // --- CATEGORIES ---
  async getCategories(storeId: string) {
    return this.request<{ categories: any[]; all: any[] }>(`/api/stores/${storeId}/categories`);
  }

  async createCategory(storeId: string, body: any) {
    return this.request<{ category: any }>(`/api/stores/${storeId}/categories`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateCategory(storeId: string, categoryId: string, body: any) {
    return this.request<{ category: any }>(`/api/stores/${storeId}/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteCategory(storeId: string, categoryId: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/categories/${categoryId}`, {
      method: 'DELETE',
    });
  }

  // --- OCCASIONS ---
  async getOccasions(storeId: string) {
    return this.request<{ occasions: any[] }>(`/api/stores/${storeId}/occasions`);
  }

  async createOccasion(storeId: string, body: any) {
    return this.request<{ occasion: any }>(`/api/stores/${storeId}/occasions`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateOccasion(storeId: string, occasionId: string, body: any) {
    return this.request<{ occasion: any }>(`/api/stores/${storeId}/occasions/${occasionId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteOccasion(storeId: string, occasionId: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/occasions/${occasionId}`, {
      method: 'DELETE',
    });
  }

  // --- DELIVERY & SERVICE AREAS ---
  async getServiceAreas(storeId: string) {
    return this.request<{ serviceAreas: any[] }>(`/api/stores/${storeId}/delivery/service-areas`);
  }

  async createServiceArea(storeId: string, body: any) {
    return this.request<{ serviceArea: any }>(`/api/stores/${storeId}/delivery/service-areas`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateServiceArea(storeId: string, id: string, body: any) {
    return this.request<{ serviceArea: any }>(`/api/stores/${storeId}/delivery/service-areas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteServiceArea(storeId: string, id: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/delivery/service-areas/${id}`, {
      method: 'DELETE',
    });
  }

  async getDeliveryMethods(storeId: string) {
    return this.request<{ deliveryMethods: any[] }>(`/api/stores/${storeId}/delivery/methods`);
  }

  async updateDeliveryMethod(storeId: string, id: string, body: any) {
    return this.request<{ deliveryMethod: any }>(`/api/stores/${storeId}/delivery/methods/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async updateDeliverySlot(storeId: string, slotId: string, body: any) {
    return this.request<{ slot: any }>(`/api/stores/${storeId}/delivery/slots/${slotId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  // --- COUPONS ---
  async getCoupons(storeId: string) {
    return this.request<{ coupons: any[] }>(`/api/stores/${storeId}/coupons`);
  }

  async createCoupon(storeId: string, body: any) {
    return this.request<{ coupon: any }>(`/api/stores/${storeId}/coupons`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateCoupon(storeId: string, id: string, body: any) {
    return this.request<{ coupon: any }>(`/api/stores/${storeId}/coupons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteCoupon(storeId: string, id: string) {
    return this.request<{ message: string }>(`/api/stores/${storeId}/coupons/${id}`, {
      method: 'DELETE',
    });
  }

  // --- DASHBOARD SUMMARY ---
  async getDashboardSummary(storeId: string) {
    return this.request<{
      summary: {
        totalRevenue: number;
        totalOrders: number;
        pendingOrders: number;
        todaysDeliveries: number;
        productCount: number;
        lowInventoryCount: number;
        salesByCategory: Array<{ category: string; count: number; total: number }>;
      };
      recentOrders: any[];
    }>(`/api/stores/${storeId}/dashboard/summary`);
  }
}

export const api = new ApiClient();
