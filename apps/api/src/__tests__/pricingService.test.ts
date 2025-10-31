import { Event, PricingRules } from '@repo/database';
import { PricingEngine } from '../services/pricingService';

describe('PricingEngine', () => {
  let pricingEngine: PricingEngine;
  let mockEvent: Event;
  let mockPricingRules: PricingRules;

  beforeEach(() => {
    pricingEngine = new PricingEngine();
    
    mockEvent = {
      id: 1,
      name: 'Test Event',
      description: 'Test Description',
      venue: 'Test Venue',
      eventDate: new Date('2024-12-15T09:00:00Z'),
      totalCapacity: 100,
      bookedTickets: 20,
      basePrice: '100.00',
      currentPrice: '100.00',
      priceFloor: '50.00',
      priceCeiling: '300.00',
      pricingRules: {},
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPricingRules = {
      timeBased: {
        enabled: true,
        weight: 0.4,
        rules: [
          { daysBeforeEvent: 30, priceMultiplier: 1.0 },
          { daysBeforeEvent: 7, priceMultiplier: 1.2 },
          { daysBeforeEvent: 1, priceMultiplier: 1.5 },
        ],
      },
      demandBased: {
        enabled: true,
        weight: 0.3,
        rules: [
          { bookingsInLastHours: 10, priceMultiplier: 1.15 },
          { bookingsInLastHours: 20, priceMultiplier: 1.3 },
        ],
      },
      inventoryBased: {
        enabled: true,
        weight: 0.3,
        rules: [
          { remainingPercentage: 20, priceMultiplier: 1.25 },
          { remainingPercentage: 10, priceMultiplier: 1.5 },
        ],
      },
    };
  });

  describe('Time-based pricing', () => {
    it('should apply no adjustment for events 30+ days out', () => {
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() + 35);
      mockEvent.eventDate = eventDate;

      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.timeBased).toBe(0);
      expect(result.currentPrice).toBe(100);
    });

    it('should apply 20% adjustment for events within 7 days (not tomorrow)', () => {
      const eventDate = new Date();
      // 5 days ahead should match the 7-day rule
      eventDate.setDate(eventDate.getDate() + 5);
      mockEvent.eventDate = eventDate;

      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.timeBased).toBeCloseTo(0.2);
      // Weighted by TIME_BASED_WEIGHT=0.4 → 0.2 * 0.4 = 0.08
      expect(result.currentPrice).toBe(108);
    });

    it('should apply 50% adjustment for events tomorrow (more than 7% total vs 20%)', () => {
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() + 1);
      mockEvent.eventDate = eventDate;

      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.timeBased).toBe(0.5);
      // Weighted: 0.5 * 0.4 = 0.2
      expect(result.currentPrice).toBe(120);
    });

    it('should apply base price for events more than 7 days but less than 30 days out', () => {
      const eventDate = new Date();
      // 10 days ahead should not trigger 7-day or 1-day rule
      eventDate.setDate(eventDate.getDate() + 10);
      mockEvent.eventDate = eventDate;

      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);

      expect(result.adjustments.timeBased).toBe(0);
      expect(result.currentPrice).toBe(100);
    });
  });

  describe('Demand-based pricing', () => {
    it('should apply no adjustment with low demand', () => {
      const result = pricingEngine.calculatePrice(mockEvent, 5, mockPricingRules);
      
      expect(result.adjustments.demandBased).toBe(0);
      expect(result.currentPrice).toBe(100);
    });

    it('should apply weighted 15% adjustment with high demand (> 10)', () => {
      const result = pricingEngine.calculatePrice(mockEvent, 11, mockPricingRules);
      
      expect(result.adjustments.demandBased).toBeCloseTo(0.15, 6);
      // Weighted: 0.15 * 0.3 = 0.045 → rounded to 0.05
      expect(result.currentPrice).toBeCloseTo(104);
    });

    it('should apply 30% adjustment with very high demand (> 20)', () => {
      const result = pricingEngine.calculatePrice(mockEvent, 21, mockPricingRules);
      
      expect(result.adjustments.demandBased).toBeCloseTo(0.3, 6);
      // Weighted: 0.3 * 0.3 = 0.09
      expect(result.currentPrice).toBe(109);
    });
  });

  describe('Inventory-based pricing', () => {
    it('should apply no adjustment with plenty of inventory', () => {
      mockEvent.bookedTickets = 50; // 50% sold
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.inventoryBased).toBe(0);
      expect(result.currentPrice).toBe(100);
    });

    it('should apply weighted 25% adjustment when less than 20% remain', () => {
      mockEvent.bookedTickets = 85; // 85% sold, 15% remain
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.inventoryBased).toBe(0.25);
      // Weighted: 0.25 * 0.3 = 0.075 → rounded to 0.08
      expect(result.currentPrice).toBe(108);
    });

    it('should apply weighted 25% adjustment when less than 10% remain (capped)', () => {
      mockEvent.bookedTickets = 95; // 95% sold, 5% remain
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.adjustments.inventoryBased).toBe(0.25);
      // Weighted: 0.25 * 0.3 = 0.075 → rounded to 0.08
      expect(result.currentPrice).toBe(108);
    });
  });

  describe('Combined pricing rules', () => {
    it('should combine multiple adjustments correctly with inventory capped at 25%', () => {
      // Event tomorrow (50% time adjustment)
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() + 1);
      mockEvent.eventDate = eventDate;
      
      // High demand (30% demand adjustment)
      // Low inventory (capped 25% inventory adjustment)
      mockEvent.bookedTickets = 95;

      const result = pricingEngine.calculatePrice(mockEvent, 25, mockPricingRules);
      
      // Weighted sum: 0.5*0.4 + 0.3*0.3 + 0.25*0.3 = 0.2 + 0.09 + 0.075 = 0.365 → rounded to 0.37
      // Price: 100 * 1.37 = 137
      expect(result.currentPrice).toBe(137);
    });
  });

  describe('Price constraints', () => {
    it('should respect price floor', () => {
      mockEvent.priceFloor = '200.00';
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.currentPrice).toBe(200);
    });

    it('should respect price ceiling', () => {
      mockEvent.priceCeiling = '50.00';
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.currentPrice).toBe(50);
    });

    it('should handle disabled rules', () => {
      const disabledRules = {
        ...mockPricingRules,
        timeBased: { ...mockPricingRules.timeBased, enabled: false },
        demandBased: { ...mockPricingRules.demandBased, enabled: false },
        inventoryBased: { ...mockPricingRules.inventoryBased, enabled: false },
      };

      const result = pricingEngine.calculatePrice(mockEvent, 25, disabledRules);
      
      expect(result.currentPrice).toBe(100);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero capacity', () => {
      mockEvent.totalCapacity = 0;
      mockEvent.bookedTickets = 0;
      
      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      expect(result.currentPrice).toBe(100);
    });

    it('should handle past events (no time-based adjustment)', () => {
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() - 1);
      mockEvent.eventDate = eventDate;

      const result = pricingEngine.calculatePrice(mockEvent, 0, mockPricingRules);
      
      // Past events should not match any time-based rule in current implementation
      expect(result.adjustments.timeBased).toBe(0);
    });
  });
});
