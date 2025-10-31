import { Request, Response } from "express";
import { db, events, bookings } from "@repo/database";
import { eq, sql } from "drizzle-orm";
import type { EventAnalytics, SystemAnalytics } from '../types';

export class AnalyticsController {
  async getEventAnalytics(req: Request, res: Response) {
    try {
      const eventIdParam = req.params.id;
      if (!eventIdParam) {
        return res
          .status(400)
          .json({ error: "Event ID parameter is required" });
      }
      const eventId = parseInt(eventIdParam);

      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event ID" });
      }

      // Get event details
      const event = await db
        .select()
        .from(events)
        .where(eq(events.id, eventId))
        .limit(1);

      if (event.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      const eventData = event[0]!;

      // Get booking statistics
      const bookingStats = await db
        .select({
          totalBookings: sql<number>`count(*)`,
          totalTicketsSold: sql<number>`sum(${bookings.quantity})`,
          totalRevenue: sql<number>`sum(${bookings.pricePaid})`,
          averagePrice: sql<number>`avg(${bookings.pricePaid})`,
        })
        .from(bookings)
        .where(eq(bookings.eventId, eventId));

      const stats = bookingStats[0];
      if (!stats) {
        return res
          .status(404)
          .json({ error: "No booking stats found for this event" });
      }
      const analytics = {
        eventId,
        eventName: eventData.name,
        totalCapacity: eventData.totalCapacity,
        ticketsSold: stats.totalTicketsSold || 0,
        ticketsRemaining:
          eventData.totalCapacity - (stats.totalTicketsSold || 0),
        totalBookings: stats.totalBookings || 0,
        totalRevenue: parseFloat(stats.totalRevenue?.toString() || "0"),
        averagePrice: parseFloat(stats.averagePrice?.toString() || "0"),
        currentPrice: parseFloat(eventData.currentPrice),
        basePrice: parseFloat(eventData.basePrice),
        occupancyRate:
          ((stats.totalTicketsSold || 0) / eventData.totalCapacity) * 100,
      };

      res.json(analytics as EventAnalytics);
    } catch (error) {
      console.error("Error fetching event analytics:", error);
      res.status(500).json({ error: "Failed to fetch event analytics" });
    }
  }

  async getSystemAnalytics(req: Request, res: Response) {
    try {
      // Get overall system statistics
      const systemStats = await db
        .select({
          totalEvents: sql<number>`count(*)`,
          totalBookings: sql<number>`count(*)`,
          totalTicketsSold: sql<number>`sum(${bookings.quantity})`,
          totalRevenue: sql<number>`sum(${bookings.pricePaid})`,
          averagePrice: sql<number>`avg(${bookings.pricePaid})`,
        })
        .from(events)
        .leftJoin(bookings, eq(events.id, bookings.eventId));

      const stats = systemStats[0];
      if (!stats) {
        return res
          .status(404)
          .json({ error: "No system stats found for this event" });
      }
      // Get events with their booking counts
      const eventsWithBookings = await db
        .select({
          event: events,
          bookingCount: sql<number>`count(${bookings.id})`,
          ticketsSold: sql<number>`sum(${bookings.quantity})`,
          revenue: sql<number>`sum(${bookings.pricePaid})`,
        })
        .from(events)
        .leftJoin(bookings, eq(events.id, bookings.eventId))
        .groupBy(events.id);

      const analytics = {
        totalEvents: stats.totalEvents || 0,
        totalBookings: stats.totalBookings || 0,
        totalTicketsSold: stats.totalTicketsSold || 0,
        totalRevenue: parseFloat(stats.totalRevenue?.toString() || "0"),
        averagePrice: parseFloat(stats.averagePrice?.toString() || "0"),
        events: eventsWithBookings.map((item) => ({
          id: item.event.id,
          name: item.event.name,
          capacity: item.event.totalCapacity,
          ticketsSold: item.ticketsSold || 0,
          revenue: parseFloat(item.revenue?.toString() || "0"),
          occupancyRate:
            ((item.ticketsSold || 0) / item.event.totalCapacity) * 100,
        })),
      };

      res.json(analytics as SystemAnalytics);
    } catch (error) {
      console.error("Error fetching system analytics:", error);
      res.status(500).json({ error: "Failed to fetch system analytics" });
    }
  }
}
