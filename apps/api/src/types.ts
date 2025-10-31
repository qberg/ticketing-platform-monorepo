export interface EventAnalytics {
  eventId: number;
  eventName: string;
  totalCapacity: number;
  ticketsSold: number;
  ticketsRemaining: number;
  totalBookings: number;
  totalRevenue: number;
  averagePrice: number;
  currentPrice: number;
  basePrice: number;
  occupancyRate: number;
}

export interface EventsSystemAnalyticsEvent {
  id: number;
  name: string;
  capacity: number;
  ticketsSold: number;
  revenue: number;
  occupancyRate: number;
}

export interface SystemAnalytics {
  totalEvents: number;
  totalBookings: number;
  totalTicketsSold: number;
  totalRevenue: number;
  averagePrice: number;
  events: EventsSystemAnalyticsEvent[];
}


export interface BookingCreationResult {
  booking: any; // see Booking type in @repo/database
  pricePerTicket: number;
  totalPrice: number;
  pricingBreakdown: any;
}

export interface PriceCalculationResult {
  currentPrice: number;
  basePrice: number;
  adjustments: {
    timeBased: number;
    demandBased: number;
    inventoryBased: number;
  };
  breakdown: {
    timeBasedAdjustment: number;
    demandBasedAdjustment: number;
    inventoryBasedAdjustment: number;
    totalAdjustment: number;
  };
}
