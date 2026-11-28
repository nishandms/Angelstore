export type DeliveryMethodCode = 'STANDARD' | 'SAME_DAY' | 'FIXED_TIME' | 'MIDNIGHT' | 'EXPRESS';

export interface DeliverySlotDTO {
  id: string;
  deliveryMethodId: string;
  startTime: string; // "09:00"
  endTime: string; // "13:00"
  slotLabel: string; // "09:00 AM - 01:00 PM"
  priceDelta: number;
  capacity: number;
  availableRemaining?: number;
  isActive: boolean;
}

export interface DeliveryMethodDTO {
  id: string;
  storeId: string;
  code: DeliveryMethodCode;
  name: string; // e.g. "Standard Delivery", "Midnight Surprise"
  description?: string | null;
  basePrice: number;
  sortOrder: number;
  isActive: boolean;
  slots: DeliverySlotDTO[];
}

export interface ServiceAreaDTO {
  id: string;
  storeId: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
  isActive: boolean;
  sameDayCutoffHour: number; // e.g. 18 for 6:00 PM
  midnightCutoffHour: number; // e.g. 20 for 8:00 PM
  expressAvailable: boolean;
}

export interface ServiceabilityCheckInput {
  pincode: string;
  deliveryDate?: string; // "YYYY-MM-DD"
  productIds?: string[];
}

export interface AvailableDateOption {
  date: string; // "YYYY-MM-DD"
  dayName: string; // "Today", "Tomorrow", "Mon, 18 Nov"
  isSameDay: boolean;
  methods: {
    code: DeliveryMethodCode;
    name: string;
    basePrice: number;
    slots: DeliverySlotDTO[];
  }[];
}

export interface ServiceabilityCheckResponse {
  isServiceable: boolean;
  pincode: string;
  city?: string;
  state?: string;
  sameDayAvailable: boolean;
  midnightAvailable: boolean;
  earliestAvailableDate: string; // "YYYY-MM-DD"
  availableDates: AvailableDateOption[];
  message?: string;
}
