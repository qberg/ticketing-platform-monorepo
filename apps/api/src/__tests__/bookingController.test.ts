import request from "supertest";
import express from "express";
import { db } from "@repo/database";
import { BookingController } from "../controllers/bookingController";

jest.mock("@repo/database", () => ({
  db: { transaction: jest.fn(), select: jest.fn() },
  events: {},
  bookings: {},
  eq: jest.fn(),
  and: jest.fn(),
  gte: jest.fn(),
}));

const createApp = (controller: BookingController) => {
  const app = express();
  app.use(express.json());
  app.post("/bookings", (req, res) => controller.createBooking(req, res));
  app.get("/bookings", (req, res) => controller.getUserBookings(req, res));
  app.get("/bookings/event/:eventId", (req, res) =>
    controller.getBookingsByEvent(req, res)
  );
  return app;
};

const mockEvent = (overrides = {}) => ({
  id: 1,
  name: "Test Event",
  totalCapacity: 100,
  bookedTickets: 90,
  basePrice: "100.00",
  currentPrice: "100.00",
  priceFloor: "50.00",
  priceCeiling: "300.00",
  pricingRules: {
    timeBased: { enabled: false, weight: 0, rules: [] },
    demandBased: { enabled: false, weight: 0, rules: [] },
    inventoryBased: { enabled: false, weight: 0, rules: [] },
  },
  eventDate: new Date("2030-01-01T00:00:00Z"),
  ...overrides,
});

const mockBooking = (overrides = {}) => ({
  id: 10,
  eventId: 1,
  userEmail: "test@example.com",
  quantity: 1,
  pricePaid: "100.00",
  bookingTimestamp: new Date(),
  createdAt: new Date(),
  ...overrides,
});

const mockTx = (
  options: {
    eventResult?: any[];
    bookingInsert?: any;
    availableTickets?: number;
  } = {}
) => {
  const { eventResult = [], bookingInsert, availableTickets } = options;
  let tickets =
    typeof availableTickets === "number" ? availableTickets : undefined;

  return async (callback: any) => {
    let selectCalls = 0;
    const eventSelectBuilder: any = {
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      for: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue(eventResult),
    };

    const recentBookingsResult: any[] = []; // default no recent bookings
    const bookingsSelectBuilder: any = {
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockImplementation(() => Promise.resolve(recentBookingsResult)),
    };

    const tx = {
      select: jest.fn().mockImplementation(() => {
        const builder = selectCalls === 0 ? eventSelectBuilder : bookingsSelectBuilder;
        selectCalls += 1;
        return builder;
      }),
      insert: jest.fn().mockImplementation(() => {
        if (tickets !== undefined) {
          if (tickets <= 0) {
            throw new Error(`Only ${tickets} tickets available, requested 1`);
          }
          tickets -= 1;
        }
        return {
          values: jest.fn().mockReturnThis(),
          returning: jest.fn().mockResolvedValue([bookingInsert]),
        };
      }),
      update: jest.fn().mockReturnValue({
        set: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(1),
        }),
      }),
    };
    return await callback(tx);
  };
};

describe("Concurrent Bookings", () => {
  let app: express.Application;
  let controller: BookingController;

  beforeEach(() => {
    controller = new BookingController();
    app = createApp(controller);
    jest.clearAllMocks();
  });

  it("prevents overbooking of last ticket", async () => {
    let available = 1;
    const event = mockEvent({ bookedTickets: 99 });

    (db.transaction as jest.Mock).mockImplementation(
      mockTx({
        eventResult: [event],
        bookingInsert: mockBooking(),
        availableTickets: available,
      })
    );

    const req1 = request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "u1@example.com", quantity: 1 });
    const req2 = request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "u2@example.com", quantity: 1 });

    const [res1, res2] = await Promise.all([req1, req2]);

    const success = [res1, res2].filter((r) => r.status === 201).length;
    const fail = [res1, res2].filter((r) => r.status === 409).length;

    expect(success).toBe(1);
    expect(fail).toBe(1);
  });
});

describe("BookingController", () => {
  let app: express.Application;
  let controller: BookingController;

  beforeEach(() => {
    controller = new BookingController();
    app = createApp(controller);
    jest.clearAllMocks();
  });

  it("400 for missing fields", async () => {
    const res = await request(app).post("/bookings").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toContain("Missing required fields");
  });

  it("400 for non-positive quantity", async () => {
    const res = await request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "a@b.com", quantity: 0 });
    expect(res.status).toBe(400);
  });

  it("404 when event not found", async () => {
    (db.transaction as jest.Mock).mockImplementation(
      mockTx({ eventResult: [] })
    );
    const res = await request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "a@b.com", quantity: 1 });
    expect(res.status).toBe(404);
  });

  it("409 when not enough tickets", async () => {
    const fullEvent = mockEvent({ bookedTickets: 100 });
    (db.transaction as jest.Mock).mockImplementation(
      mockTx({ eventResult: [fullEvent], availableTickets: 0 })
    );
    const res = await request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "a@b.com", quantity: 1 });
    expect(res.status).toBe(409);
  });

  it("201 with booking payload", async () => {
    const event = mockEvent();
    const booking = mockBooking({ quantity: 2 });
    (db.transaction as jest.Mock).mockImplementation(
      mockTx({ eventResult: [event], bookingInsert: booking })
    );

    const res = await request(app)
      .post("/bookings")
      .send({ eventId: 1, userEmail: "a@b.com", quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking.quantity).toBe(2);
    expect(res.body).toHaveProperty("totalPrice");
  });

  it("GET /bookings returns user bookings", async () => {
    const data = [{ booking: { id: 1 }, event: { id: 1 } }];
    (db.select as jest.Mock).mockReturnValue({
      from: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockResolvedValue(data),
    });
    const res = await request(app)
      .get("/bookings")
      .query({ userEmail: "a@b.com" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual(data);
  });

  it("GET /bookings requires userEmail", async () => {
    const res = await request(app).get("/bookings");
    expect(res.status).toBe(400);
  });

  it("GET /bookings/event/:eventId validates id and returns list", async () => {
    const data = [{ id: 1 }];
    (db.select as jest.Mock).mockReturnValue({
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockResolvedValue(data),
    });
    const bad = await request(app).get("/bookings/event/abc");
    expect(bad.status).toBe(400);

    const ok = await request(app).get("/bookings/event/1");
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual(data);
  });
});
