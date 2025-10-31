export interface UserBooking {
  booking: {
    id: number;
    eventId: number;
    userEmail: string;
    quantity: number;
    pricePaid: string;
    bookingTimestamp: string;
    createdAt: string;
  };
  event: {
    id: number;
    name: string;
    description: string;
    venue: string;
    eventDate: string;
    totalCapacity: number;
    bookedTickets: number;
    basePrice: string;
    currentPrice: string;
    priceFloor: string;
    priceCeiling: string;
    pricingRules: any;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

export interface Event {
  id: number;
  name: string;
  description: string;
  venue: string;
  eventDate: string;
  totalCapacity: number;
  remainingTickets: number;
  currentPrice: number;
  basePrice: number;
  pricingBreakdown: {
    timeBasedAdjustment: number;
    demandBasedAdjustment: number;
    inventoryBasedAdjustment: number;
    totalAdjustment: number;
  };
  adjustments?: {
    timeBased: number;
    demandBased: number;
    inventoryBased: number;
  };
}

export interface BookingFormProps {
  eventId: number;
  currentPrice: number;
}

export type SearchParams = {
  bookingId?: string;
  eventId?: string;
  userEmail?: string;
  quantity?: string;
  totalPrice?: string;
};

export interface BookingSuccessPageProps {
  searchParams?: Promise<SearchParams>;
}

export interface EventDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export interface CreateEventState {
  error: string | null;
  success: boolean;
}
