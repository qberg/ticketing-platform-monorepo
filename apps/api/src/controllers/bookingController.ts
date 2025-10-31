import { Request, Response } from "express";
import { db, events, bookings, type NewBooking } from "@repo/database";
import { eq, and, gte } from "drizzle-orm";
import { PricingEngine } from "../services/pricingService";
import type { BookingCreationResult } from '../types';

const pricingEngine = new PricingEngine();

export class BookingController {
  async createBooking(req: Request, res: Response) {
    const { eventId, userEmail, quantity } = req.body;

    if (eventId == null || userEmail == null || quantity == null) {
      return res.status(400).json({
        error: "Missing required fields: eventId, userEmail, quantity",
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({ error: "Quantity must be greater than 0" });
    }

    try {
      // Use a transaction to prevent race conditions
      const result = await db.transaction(async (tx) => {
        // Lock the event row for update to prevent concurrent modifications
        const event = await tx
          .select()
          .from(events)
          .where(eq(events.id, eventId))
          .for("update")
          .limit(1);

        if (event.length === 0) {
          throw new Error("Event not found");
        }

        const eventData = event[0]!;

        // Check if there are enough tickets available
        const availableTickets =
          eventData.totalCapacity - eventData.bookedTickets;
        if (availableTickets < quantity) {
          throw new Error(
            `Only ${availableTickets} tickets available, requested ${quantity}`
          );
        }

        // Get recent bookings count for pricing calculation
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const recentBookings = await tx
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.eventId, eventId),
              gte(bookings.bookingTimestamp, oneHourAgo)
            )
          );
        // Calculate current price using total quantity in the last hour
        const recentBookingsCount = recentBookings.reduce((sum, b) => sum + b.quantity, 0);
        const pricingResult = pricingEngine.calculatePrice(
          eventData,
          recentBookingsCount,
          eventData.pricingRules as any
        );

        const pricePerTicket = pricingResult.currentPrice;
        const totalPrice = pricePerTicket * quantity;

        // Create the booking
        const newBooking: NewBooking = {
          eventId,
          userEmail,
          quantity,
          pricePaid: totalPrice.toString(),
        };

        const createdBooking = await tx
          .insert(bookings)
          .values(newBooking)
          .returning();

        // Update the event's booked tickets count
        await tx
          .update(events)
          .set({
            bookedTickets: eventData.bookedTickets + quantity,
            currentPrice: pricePerTicket.toString(),
            updatedAt: new Date(),
          })
          .where(eq(events.id, eventId));

        return {
          booking: createdBooking[0],
          pricePerTicket,
          totalPrice,
          pricingBreakdown: pricingResult.breakdown,
        };
      });

      res.status(201).json(result as BookingCreationResult);
    } catch (error) {
      console.error("Error creating booking:", error);

      if (error instanceof Error) {
        if (error.message.includes("tickets available")) {
          return res.status(409).json({ error: error.message });
        }
        if (error.message === "Event not found") {
          return res.status(404).json({ error: error.message });
        }
      }

      res.status(500).json({ error: "Failed to create booking" });
    }
  }

  async getBookingsByEvent(req: Request, res: Response) {
    try {
      const eventIdParam = req.params.eventId;

      if (!eventIdParam) {
        return res.status(400).json({ error: "eventId parameter is required" });
      }

      const eventId = parseInt(eventIdParam);

      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event ID" });
      }

      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event ID" });
      }

      const eventBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.eventId, eventId))
        .orderBy(bookings.bookingTimestamp);

      res.json(eventBookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  }

  async getUserBookings(req: Request, res: Response) {
    try {
      const { userEmail } = req.query;

      if (!userEmail) {
        return res
          .status(400)
          .json({ error: "userEmail query parameter is required" });
      }

      const userBookings = await db
        .select({
          booking: bookings,
          event: events,
        })
        .from(bookings)
        .innerJoin(events, eq(bookings.eventId, events.id))
        .where(eq(bookings.userEmail, userEmail as string))
        .orderBy(bookings.bookingTimestamp);

      res.json(userBookings);
    } catch (error) {
      // console.error("Error fetching user bookings:", error);
      res.status(500).json({ error: "Failed to fetch user bookings" });
    }
  }
}
