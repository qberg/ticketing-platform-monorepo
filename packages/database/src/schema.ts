import { pgTable, serial, text, timestamp, decimal, integer, jsonb, boolean } from 'drizzle-orm/pg-core';

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  venue: text('venue').notNull(),
  eventDate: timestamp('event_date', { withTimezone: true }).notNull(),
  totalCapacity: integer('total_capacity').notNull(),
  bookedTickets: integer('booked_tickets').notNull().default(0),
  basePrice: decimal('base_price', { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal('current_price', { precision: 10, scale: 2 }).notNull(),
  priceFloor: decimal('price_floor', { precision: 10, scale: 2 }).notNull(),
  priceCeiling: decimal('price_ceiling', { precision: 10, scale: 2 }).notNull(),
  pricingRules: jsonb('pricing_rules').notNull().default('{}'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id),
  userEmail: text('user_email').notNull(),
  quantity: integer('quantity').notNull(),
  pricePaid: decimal('price_paid', { precision: 10, scale: 2 }).notNull(),
  bookingTimestamp: timestamp('booking_timestamp', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;

export interface PricingRules {
  timeBased: {
    enabled: boolean;
    weight: number;
    rules: Array<{
      daysBeforeEvent: number;
      priceMultiplier: number;
    }>;
  };
  demandBased: {
    enabled: boolean;
    weight: number;
    rules: Array<{
      bookingsInLastHours: number;
      priceMultiplier: number;
    }>;
  };
  inventoryBased: {
    enabled: boolean;
    weight: number;
    rules: Array<{
      remainingPercentage: number;
      priceMultiplier: number;
    }>;
  };
}
