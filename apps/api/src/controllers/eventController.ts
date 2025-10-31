import { Request, Response } from "express";
import {
  db,
  events,
  bookings,
  type Event,
  type NewEvent,
  type Booking,
  type NewBooking,
} from "@repo/database";
import { eq, desc, and, gte } from "drizzle-orm";
import { PricingEngine } from "../services/pricingService";

const pricingEngine = new PricingEngine();

export class EventController {
  async getAllEvents(req: Request, res: Response) {
    try {
      const now = new Date();
      const allEvents = await db
        .select()
        .from(events)
        .where(and(eq(events.isActive, true), gte(events.eventDate, now)));

      const eventsWithPricing = await Promise.all(
        allEvents.map(async (event) => {
          // Get recent bookings count (last hour)
          const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
          const recentBookings = await db
            .select()
            .from(bookings)
            .where(
              and(
                eq(bookings.eventId, event.id),
                gte(bookings.bookingTimestamp, oneHourAgo)
              )
            );
          const recentBookingsCount = recentBookings.reduce((sum, b) => sum + b.quantity, 0);
          const pricingResult = pricingEngine.calculatePrice(
            event,
            recentBookingsCount,
            event.pricingRules as any
          );

          return {
            ...event,
            currentPrice: pricingResult.currentPrice,
            remainingTickets: event.totalCapacity - event.bookedTickets,
            pricingBreakdown: pricingResult.breakdown,
          };
        })
      );

      res.json(eventsWithPricing);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  }

  async getEventById(req: Request, res: Response) {
    try {
      const eventIdParam = req.params.id;

      if (!eventIdParam) {
        return res.status(400).json({ error: "eventId parameter is required" });
      }

      const eventId = parseInt(eventIdParam);

      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event ID" });
      }

      const event = await db
        .select()
        .from(events)
        .where(eq(events.id, eventId))
        .limit(1);

      if (event.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      const eventData = event[0]!;

      // Get recent bookings count (last hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentBookings = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.eventId, eventId),
            gte(bookings.bookingTimestamp, oneHourAgo)
          )
        );

      const recentBookingsCount = recentBookings.reduce((sum, b) => sum + b.quantity, 0);
      const pricingResult = pricingEngine.calculatePrice(
        eventData,
        recentBookingsCount,
        eventData.pricingRules as any
      );

      res.json({
        ...eventData,
        currentPrice: pricingResult.currentPrice,
        remainingTickets: eventData.totalCapacity - eventData.bookedTickets,
        pricingBreakdown: pricingResult.breakdown,
        adjustments: pricingResult.adjustments,
      });
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ error: "Failed to fetch event" });
    }
  }

  async createEvent(req: Request, res: Response) {
    try {
      const {
        name,
        description,
        venue,
        eventDate,
        totalCapacity,
        basePrice,
        priceFloor,
        priceCeiling,
        pricingRules,
      } = req.body;

      if (!name || !venue || !eventDate || !totalCapacity || !basePrice) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const newEvent: NewEvent = {
        name,
        description,
        venue,
        eventDate: new Date(eventDate),
        totalCapacity: parseInt(totalCapacity),
        basePrice: basePrice.toString(),
        currentPrice: basePrice.toString(),
        priceFloor: priceFloor?.toString() || basePrice.toString(),
        priceCeiling:
          priceCeiling?.toString() || (parseFloat(basePrice) * 3).toString(),
        pricingRules: pricingRules || {},
      };

      const createdEvent = await db.insert(events).values(newEvent).returning();

      res.status(201).json(createdEvent[0]);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  }
}
