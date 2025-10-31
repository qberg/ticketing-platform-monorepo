import request from "supertest";
import express from "express";
import { db, events, bookings } from "@repo/database";
import { AnalyticsController } from "../controllers/analyticsController";

jest.mock("@repo/database", () => ({
  db: { select: jest.fn() },
  events: {},
  bookings: {},
}));

const createApp = (controller: AnalyticsController) => {
  const app = express();
  app.use(express.json());
  app.get("/analytics/events/:id", (req, res) => controller.getEventAnalytics(req, res));
  app.get("/analytics/summary", (req, res) => controller.getSystemAnalytics(req, res));
  return app;
};

describe("AnalyticsController", () => {
  let app: express.Application;
  let controller: AnalyticsController;

  beforeEach(() => {
    controller = new AnalyticsController();
    app = createApp(controller);
    jest.clearAllMocks();
  });

  describe("GET /analytics/events/:id", () => {
    it("returns analytics for an event", async () => {
      const evt = {
        id: 1,
        name: "Concert",
        totalCapacity: 100,
        bookedTickets: 40,
        basePrice: "100.00",
        currentPrice: "120.00",
      } as any;

      const stats = [{
        totalBookings: 30,
        totalTicketsSold: 40,
        totalRevenue: 4800,
        averagePrice: 120,
      }];

      // First select → event row (with .limit(1))
      (db.select as jest.Mock)
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue([evt]),
        }))
        // Second select → booking stats for the event (directly awaited)
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          where: jest.fn().mockResolvedValue(stats),
        }));

      const res = await request(app).get("/analytics/events/1");
      expect(res.status).toBe(200);
      expect(res.body.eventId).toBe(1);
      expect(res.body.eventName).toBe("Concert");
      expect(res.body.ticketsSold).toBe(40);
      expect(res.body.ticketsRemaining).toBe(60);
      expect(res.body.totalRevenue).toBe(4800);
      expect(res.body.averagePrice).toBe(120);
      expect(res.body.occupancyRate).toBeCloseTo(40);
    });

    it("400 for invalid id", async () => {
      const res = await request(app).get("/analytics/events/invalid");
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Invalid event ID/);
    });

    it("404 when event not found", async () => {
      (db.select as jest.Mock)
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue([]),
        }));

      const res = await request(app).get("/analytics/events/999");
      expect(res.status).toBe(404);
      expect(res.body.error).toMatch(/Event not found/);
    });

    it("404 when no booking stats exist", async () => {
      const evt = { id: 1, name: "E", totalCapacity: 50, bookedTickets: 0, basePrice: "10", currentPrice: "10" } as any;
      (db.select as jest.Mock)
        // event row
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue([evt]),
        }))
        // booking stats → empty
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          where: jest.fn().mockResolvedValue([]),
        }));

      const res = await request(app).get("/analytics/events/1");
      expect(res.status).toBe(404);
      expect(res.body.error).toMatch(/No booking stats/);
    });

    it("500 on unexpected error", async () => {
      (db.select as jest.Mock).mockImplementation(() => ({
        from: () => ({ where: () => ({ limit: () => Promise.reject(new Error("db")) }) }),
      }));
      const res = await request(app).get("/analytics/events/1");
      expect(res.status).toBe(500);
      expect(res.body.error).toMatch(/Failed to fetch event analytics/);
    });
  });

  describe("GET /analytics/summary", () => {
    it("returns system analytics and per-event rows", async () => {
      const systemStats = [{
        totalEvents: 2,
        totalBookings: 3,
        totalTicketsSold: 5,
        totalRevenue: 550,
        averagePrice: 110,
      }];

      const eventsWithBookings = [
        { event: { id: 1, name: "E1", totalCapacity: 100 }, ticketsSold: 3, revenue: 330 },
        { event: { id: 2, name: "E2", totalCapacity: 50 }, ticketsSold: 2, revenue: 220 },
      ];

      // First select: system stats with leftJoin; we just need to resolve array
      (db.select as jest.Mock)
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          leftJoin: jest.fn().mockResolvedValue(systemStats),
        }))
        // Second select: events with groupBy
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          leftJoin: jest.fn().mockReturnThis(),
          groupBy: jest.fn().mockResolvedValue(eventsWithBookings as any),
        }));

      const res = await request(app).get("/analytics/summary");
      expect(res.status).toBe(200);
      expect(res.body.totalEvents).toBe(2);
      expect(res.body.totalTicketsSold).toBe(5);
      expect(res.body.totalRevenue).toBe(550);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0]).toHaveProperty("occupancyRate");
    });

    it("404 when system stats are empty", async () => {
      (db.select as jest.Mock)
        .mockImplementationOnce(() => ({
          from: jest.fn().mockReturnThis(),
          leftJoin: jest.fn().mockResolvedValue([]),
        }));
      const res = await request(app).get("/analytics/summary");
      expect(res.status).toBe(404);
    });

    it("500 on error", async () => {
      (db.select as jest.Mock).mockImplementation(() => ({
        from: () => ({ leftJoin: () => Promise.reject(new Error("db")) }),
      }));
      const res = await request(app).get("/analytics/summary");
      expect(res.status).toBe(500);
      expect(res.body.error).toMatch(/Failed to fetch system analytics/);
    });
  });
});


