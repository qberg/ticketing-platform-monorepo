import { Event, PricingRules } from "@repo/database";
import type { PriceCalculationResult } from "../types";

export class PricingEngine {
  private timeBasedWeight: number;
  private demandBasedWeight: number;
  private inventoryBasedWeight: number;

  constructor() {
    // Prefer new env var names, fallback to legacy names, then defaults
    this.timeBasedWeight = parseFloat(
      process.env.TIME_WEIGHT || "0.4"
    );
    this.demandBasedWeight = parseFloat(
      process.env.DEMAND_WEIGHT || "0.3"
    );
    this.inventoryBasedWeight = parseFloat(
      process.env.INVENTORY_WEIGHT || "0.3"
    );
  }

  calculatePrice(
    event: Event,
    recentBookingsCount: number,
    pricingRules: PricingRules
  ): PriceCalculationResult {
    const basePrice = parseFloat(event.basePrice);
    const priceFloor = parseFloat(event.priceFloor);
    const priceCeiling = parseFloat(event.priceCeiling);

    // Calculate adjustments for each rule
    const timeBasedAdjustment = this.calculateTimeBasedAdjustment(
      event,
      pricingRules
    );
    const demandBasedAdjustment = this.calculateDemandBasedAdjustment(
      recentBookingsCount,
      pricingRules
    );
    const inventoryBasedAdjustment = this.calculateInventoryBasedAdjustment(
      event,
      pricingRules
    );

    // Apply weights to adjustments
    const weightedTimeAdjustment = timeBasedAdjustment * this.timeBasedWeight;
    const weightedDemandAdjustment =
      demandBasedAdjustment * this.demandBasedWeight;
    const weightedInventoryAdjustment =
      inventoryBasedAdjustment * this.inventoryBasedWeight;

    // Calculate total adjustment
    const totalAdjustment =
      weightedTimeAdjustment +
      weightedDemandAdjustment +
      weightedInventoryAdjustment;
    // Round total adjustment to the nearest whole percent (e.g., 0.155 -> 0.16)
    const roundedTotalAdjustment = Math.round(totalAdjustment * 100) / 100;
    // Calculate final price using rounded percent
    let currentPrice = basePrice * (1 + roundedTotalAdjustment);

    // Apply floor and ceiling constraints
    currentPrice = Math.max(currentPrice, priceFloor);
    currentPrice = Math.min(currentPrice, priceCeiling);

    return {
      currentPrice: Math.round(currentPrice * 100) / 100, // Round to 2 decimal places
      basePrice,
      adjustments: {
        timeBased: timeBasedAdjustment,
        demandBased: demandBasedAdjustment,
        inventoryBased: inventoryBasedAdjustment,
      },
      breakdown: {
        timeBasedAdjustment: weightedTimeAdjustment,
        demandBasedAdjustment: weightedDemandAdjustment,
        inventoryBasedAdjustment: weightedInventoryAdjustment,
        totalAdjustment: roundedTotalAdjustment,
      },
    };
  }

  private calculateTimeBasedAdjustment(
    event: Event,
    pricingRules: PricingRules
  ): number {
    if (!pricingRules.timeBased.enabled) return 0;
    const eventDate = new Date(event.eventDate);
    const now = new Date();
    // Compare by calendar days to avoid timezone/time-of-day edge cases
    const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const daysUntilEvent = Math.floor(
      (startOfDay(eventDate) - startOfDay(now)) / (1000 * 60 * 60 * 24)
    );

    // Do not apply time-based adjustments for past events
    if (daysUntilEvent < 0) return 0;

    // Find the applicable rule based on days until event
    // Interpret daysBeforeEvent as an upper bound ("within X days")
    const applicableRule = pricingRules.timeBased.rules
      .sort((a, b) => a.daysBeforeEvent - b.daysBeforeEvent)
      .find((rule) => daysUntilEvent <= rule.daysBeforeEvent);

    if (!applicableRule) return 0;

    return applicableRule.priceMultiplier - 1; // Convert multiplier to adjustment percentage
  }

  private calculateDemandBasedAdjustment(
    recentBookingsCount: number,
    pricingRules: PricingRules
  ): number {
    if (!pricingRules.demandBased.enabled) return 0;
    // Find the applicable rule based on recent bookings
    const applicableRule = pricingRules.demandBased.rules
      .sort((a, b) => b.bookingsInLastHours - a.bookingsInLastHours)
      .find((rule) => recentBookingsCount > rule.bookingsInLastHours);

    if (!applicableRule) return 0;
    return applicableRule.priceMultiplier - 1; // Convert multiplier to adjustment percentage
  }

  private calculateInventoryBasedAdjustment(
    event: Event,
    pricingRules: PricingRules
  ): number {
    if (!pricingRules.inventoryBased.enabled) return 0;

    const remainingTickets = event.totalCapacity - event.bookedTickets;
    const remainingPercentage = (remainingTickets / event.totalCapacity) * 100;

    // Find the applicable rule based on remaining percentage
    // Choose the most severe tier (smallest remainingPercentage threshold first)
    const applicableRule = pricingRules.inventoryBased.rules
      .sort((a, b) => a.remainingPercentage - b.remainingPercentage)
      .find((rule) => remainingPercentage <= rule.remainingPercentage);

    if (!applicableRule) return 0;

    // Convert multiplier to adjustment percentage and cap at 25%
    const rawAdjustment = applicableRule.priceMultiplier - 1;
    return Math.min(rawAdjustment, 0.25);
  }
}
