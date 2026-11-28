import { prisma } from '../prisma.js';
import { DeliveryMethodCode, ServiceabilityCheckResponse, AvailableDateOption } from '@angelstore/shared';

export class DeliveryService {
  /**
   * Check whether a PIN code is serviceable and compute available dates & slots
   */
  static async checkServiceability(
    storeId: string,
    pincode: string,
    productId?: string
  ): Promise<ServiceabilityCheckResponse> {
    const cleanPincode = pincode.trim();

    const serviceArea = await prisma.serviceArea.findFirst({
      where: {
        storeId,
        pincode: cleanPincode,
        isActive: true,
      },
    });

    if (!serviceArea) {
      return {
        isServiceable: false,
        pincode: cleanPincode,
        sameDayAvailable: false,
        midnightAvailable: false,
        earliestAvailableDate: '',
        availableDates: [],
        message: `Currently we do not deliver to PIN code ${cleanPincode}. Please try another location.`,
      };
    }

    // Check product specific constraints if productId is passed
    let allowSameDay = true;
    let allowMidnight = true;
    let preparationLeadHours = 2;

    if (productId) {
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });
      if (product) {
        allowSameDay = product.allowSameDay;
        allowMidnight = product.allowMidnight;
        preparationLeadHours = product.preparationLeadTimeHours || 2;
      }
    }

    // Fetch delivery methods and their active slots for this store
    const methods = await prisma.deliveryMethod.findMany({
      where: { storeId, isActive: true },
      include: {
        slots: {
          where: { isActive: true },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const now = new Date();
    const currentHour = now.getHours();

    // Determine same day and midnight availability
    const sameDayEligibleByTime = currentHour < serviceArea.sameDayCutoffHour;
    const midnightEligibleByTime = currentHour < serviceArea.midnightCutoffHour;

    const canDoSameDay = allowSameDay && sameDayEligibleByTime;
    const canDoMidnight = allowMidnight && midnightEligibleByTime;

    // Generate next 7 available dates
    const availableDates: AvailableDateOption[] = [];
    const numDays = 7;

    const startOffset = canDoSameDay ? 0 : 1;

    for (let i = startOffset; i < startOffset + numDays; i++) {
      const targetDate = new Date();
      targetDate.setDate(now.getDate() + i);

      const dateStr = targetDate.toISOString().split('T')[0];
      const isToday = i === 0;
      const isTomorrow = i === 1;

      let dayName = targetDate.toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      if (isToday) dayName = 'Today';
      else if (isTomorrow) dayName = 'Tomorrow';

      // Filter applicable delivery methods for this date
      const dateMethods = methods
        .map((m) => {
          const code = m.code as DeliveryMethodCode;
          let isMethodEligible = true;

          if (isToday) {
            if (code === 'SAME_DAY' && !canDoSameDay) isMethodEligible = false;
            if (code === 'MIDNIGHT' && !canDoMidnight) isMethodEligible = false;
            if (code === 'STANDARD' && currentHour >= 16) isMethodEligible = false; // standard slots closed after 4pm today
          } else {
            // For future days, SAME_DAY method doesn't apply (STANDARD, FIXED_TIME, MIDNIGHT apply)
            if (code === 'SAME_DAY') isMethodEligible = false;
          }

          if (!isMethodEligible) return null;

          return {
            code,
            name: m.name,
            basePrice: m.basePrice,
            slots: m.slots.map((s) => ({
              id: s.id,
              deliveryMethodId: s.deliveryMethodId,
              startTime: s.startTime,
              endTime: s.endTime,
              slotLabel: s.slotLabel,
              priceDelta: s.priceDelta,
              capacity: s.capacity,
              isActive: s.isActive,
            })),
          };
        })
        .filter(Boolean) as AvailableDateOption['methods'];

      if (dateMethods.length > 0) {
        availableDates.push({
          date: dateStr,
          dayName,
          isSameDay: isToday,
          methods: dateMethods,
        });
      }
    }

    const earliestAvailableDate = availableDates[0]?.date || '';

    return {
      isServiceable: true,
      pincode: cleanPincode,
      city: serviceArea.city,
      state: serviceArea.state,
      sameDayAvailable: canDoSameDay,
      midnightAvailable: canDoMidnight,
      earliestAvailableDate,
      availableDates,
      message: `Delivery available to ${serviceArea.city}, ${serviceArea.state}.`,
    };
  }

  /**
   * Get available slots for a specific date and PIN code
   */
  static async getSlotsForDate(
    storeId: string,
    pincode: string,
    dateStr: string,
    productId?: string
  ) {
    const serviceability = await this.checkServiceability(storeId, pincode, productId);
    if (!serviceability.isServiceable) {
      return { isServiceable: false, methods: [] };
    }

    const dateOption = serviceability.availableDates.find((d) => d.date === dateStr);
    return {
      isServiceable: true,
      city: serviceability.city,
      state: serviceability.state,
      date: dateStr,
      methods: dateOption ? dateOption.methods : [],
    };
  }
}
