import request from "supertest";
import express from "express";
import { db, events, bookings } from "@repo/database";
import { EventController } from "../controllers/eventController";

jest.mock("@repo/database", () => ({
  db: {
    select: jest.fn(),
    insert: jest.fn(),
    values: jest.fn(),
    returning: jest.fn(),
  },
  events: {},
  bookings: {},
  eq: jest.fn(),
  and: jest.fn(),
  gte: jest.fn(),
}));

// Helpers
const createApp = (controller: EventController) => {
  const app = express();
  app.use(express.json());
  app.get("/events", (req, res) => controller.getAllEvents(req, res));
  app.get("/events/:id", (req, res) => controller.getEventById(req, res));
  app.post("/events", (req, res) => controller.createEvent(req, res));
  return app;
};

const withPricingRules = (e: any) => ({
  pricingRules: {
    timeBased: { enabled: false, weight: 0, rules: [] },
    demandBased: { enabled: false, weight: 0, rules: [] },
    inventoryBased: { enabled: false, weight: 0, rules: [] },
  },
  ...e,
});

const mockDbSelectForEventsAndBookings = (
  eventsResult: any[],
  recentBookingsCount: number,
  opts: { eventsWhereReturnsList?: boolean } = {}
) => {
  (db.select as jest.Mock).mockImplementation(() => {
    const builder: any = {
      _table: null as any,
      from: jest.fn().mockImplementation(function (tbl: any) {
        builder._table = tbl;
        return builder;
      }),
      where: jest.fn().mockImplementation(() => {
        if (builder._table === bookings) {
          // For bookings chain, controller awaits the result directly (no limit)
          return Promise.resolve(
            Array.from({ length: recentBookingsCount }, () => ({ id: Math.random() }))
          );
        }
        // For events chain
        if (opts.eventsWhereReturnsList) {
          // getAllEvents path: returns list directly
          return Promise.resolve(eventsResult);
        }
        // getEventById path: allow chaining to limit(1)
        return builder;
      }),
      limit: jest.fn().mockResolvedValue(eventsResult),
    };
    return builder;
  });
};

describe("EventController", () => {
  let app: express.Application;
  let controller: EventController;

  beforeEach(() => {
    controller = new EventController();
    app = createApp(controller);
    jest.clearAllMocks();
  });

  it("GET /events returns active events with pricing", async () => {
    const evts = [
      withPricingRules({
        id: 1,
        name: "E1",
        description: "d",
        venue: "v",
        eventDate: new Date("2030-01-01T00:00:00Z"),
        totalCapacity: 100,
        bookedTickets: 20,
        basePrice: "100.00",
        currentPrice: "100.00",
        priceFloor: "50.00",
        priceCeiling: "300.00",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];
    mockDbSelectForEventsAndBookings(evts as any, 0, { eventsWhereReturnsList: true });

    const res = await request(app).get("/events");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toHaveProperty("currentPrice");
    expect(res.body[0]).toHaveProperty("remainingTickets");
    expect(res.body[0]).toHaveProperty("pricingBreakdown");
  });

  it("GET /events handles errors", async () => {
    (db.select as jest.Mock).mockImplementation(() => ({
      from: () => ({ where: () => Promise.reject(new Error("db")) }),
    }));

    const res = await request(app).get("/events");
    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Failed to fetch events");
  });

  it("GET /events/:id returns event details with pricing", async () => {
    const evt = withPricingRules({
      id: 1,
      name: "E1",
      description: "d",
      venue: "v",
      eventDate: new Date("2030-01-01T00:00:00Z"),
      totalCapacity: 100,
      bookedTickets: 20,
      basePrice: "100.00",
      currentPrice: "100.00",
      priceFloor: "50.00",
      priceCeiling: "300.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    mockDbSelectForEventsAndBookings([evt] as any, 3, { eventsWhereReturnsList: false });

    const res = await request(app).get("/events/1");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("currentPrice");
    expect(res.body).toHaveProperty("remainingTickets");
    expect(res.body).toHaveProperty("pricingBreakdown");
    expect(res.body).toHaveProperty("adjustments");
  });

  it("GET /events/:id returns 404 when not found", async () => {
    mockDbSelectForEventsAndBookings([] as any, 0, { eventsWhereReturnsList: false });
    const res = await request(app).get("/events/999");
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Event not found");
  });

  it("GET /events/:id validates id", async () => {
    const res = await request(app).get("/events/invalid");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid event ID");
  });

  it("POST /events creates new event with valid data", async () => {
    const body = {
      name: "New Event",
      description: "d",
      venue: "v",
      eventDate: new Date("2030-01-01T00:00:00Z").toISOString(),
      totalCapacity: 100,
      basePrice: 100,
      priceFloor: 50,
      priceCeiling: 300,
    };

    const created = withPricingRules({
      id: 1,
      ...body,
      eventDate: new Date(body.eventDate),
      basePrice: body.basePrice.toString(),
      currentPrice: body.basePrice.toString(),
      priceFloor: body.priceFloor.toString(),
      priceCeiling: body.priceCeiling.toString(),
      bookedTickets: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    (db.insert as jest.Mock).mockReturnValue({
      values: jest.fn().mockReturnThis(),
      returning: jest.fn().mockResolvedValue([created]),
    });

    const res = await request(app).post("/events").send(body);
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
    expect(res.body.name).toBe("New Event");
  });

  it("POST /events validates required fields", async () => {
    const res = await request(app).post("/events").send({ name: "New" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Missing required fields");
  });
});

