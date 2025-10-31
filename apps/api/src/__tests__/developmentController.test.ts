import request from "supertest";
import express from "express";
import { seed } from "@repo/database";
import { DevelopmentController } from "../controllers/developmentController";

jest.mock("@repo/database", () => ({
  seed: jest.fn(),
}));

const createApp = (controller: DevelopmentController) => {
  const app = express();
  app.use(express.json());
  app.post("/seed", (req, res) => controller.seedDatabase(req, res));
  return app;
};

describe("DevelopmentController", () => {
  let app: express.Application;
  let controller: DevelopmentController;
  const originalAdminKey = process.env.ADMIN_API_KEY;

  beforeEach(() => {
    controller = new DevelopmentController();
    app = createApp(controller);
    jest.clearAllMocks();
    process.env.ADMIN_API_KEY = "admin-key";
  });

  afterEach(() => {
    process.env.ADMIN_API_KEY = originalAdminKey;
  });

  it("returns 401 without valid Authorization header", async () => {
    const res = await request(app).post("/seed");
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/Unauthorized/);
  });

  it("seeds database when authorized", async () => {
    (seed as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app)
      .post("/seed")
      .set("Authorization", "Bearer admin-key");
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/Database seeded successfully/);
    expect(seed).toHaveBeenCalled();
  });

  it("returns 500 when seeding fails", async () => {
    (seed as jest.Mock).mockRejectedValue(new Error("seed error"));
    const res = await request(app)
      .post("/seed")
      .set("Authorization", "Bearer admin-key");
    expect(res.status).toBe(500);
    expect(res.body.error).toMatch(/Failed to seed database/);
  });
});


