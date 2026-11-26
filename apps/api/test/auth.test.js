import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { query, pool } from "../src/config/db.js";

describe("Phase 1: Health, Auth & RBAC", () => {
  beforeAll(async () => {
    // Clean up test users
    await query("DELETE FROM users WHERE email LIKE '%@test.com';");
  });

  afterAll(async () => {
    await query("DELETE FROM users WHERE email LIKE '%@test.com';");
    await pool.end();
  });

  describe("Health Check", () => {
    it("GET /health should return 200 with db status up", async () => {
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("success");
      expect(res.body.services.database).toBe("up");
    });
  });

  describe("Authentication Flow", () => {
    const passengerData = {
      name: "Alice Passenger",
      email: "alice@test.com",
      password: "Password123!",
    };

    let passengerToken = "";
    let passengerId = null;

    it("POST /api/v1/auth/register should register a passenger", async () => {
      const res = await request(app)
        .post("/api/v1/auth/register")
        .send(passengerData);

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("success");
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.email).toBe(passengerData.email);
      expect(res.body.data.user.role).toBe("passenger");
      passengerId = res.body.data.user.id;
    });

    it("POST /api/v1/auth/register should reject duplicate email", async () => {
      const res = await request(app)
        .post("/api/v1/auth/register")
        .send(passengerData);

      expect(res.status).toBe(409);
    });

    it("POST /api/v1/auth/login should authenticate passenger and return JWT", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({
          email: passengerData.email,
          password: passengerData.password,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.role).toBe("passenger");
      passengerToken = res.body.data.accessToken;
    });

    it("POST /api/v1/auth/login should reject invalid password", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({
          email: passengerData.email,
          password: "WrongPassword!",
        });

      expect(res.status).toBe(401);
    });

    it("GET /api/v1/auth/me should return current user profile with valid JWT", async () => {
      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${passengerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.id).toBe(passengerId);
      expect(res.body.data.user.email).toBe(passengerData.email);
    });

    it("GET /api/v1/auth/me should reject unauthenticated request", async () => {
      const res = await request(app).get("/api/v1/auth/me");
      expect(res.status).toBe(401);
    });
  });

  describe("RBAC (Passenger vs Operator vs Admin)", () => {
    let adminToken = "";
    let operatorToken = "";
    let passengerToken = "";

    beforeAll(async () => {
      // Seed Admin
      const adminRes = await query(
        `INSERT INTO users (name, email, password, role)
         VALUES ('Admin User', 'admin@test.com', '$2a$10$w095pE0h9Yj8qO0Xp4u1rOUj/4u9O3Rk1N4m2M3V7T7a/6v8N7d2e', 'admin')
         RETURNING id;`
      );

      // Seed Operator
      await query(
        `INSERT INTO users (name, email, password, role)
         VALUES ('Operator User', 'operator@test.com', '$2a$10$w095pE0h9Yj8qO0Xp4u1rOUj/4u9O3Rk1N4m2M3V7T7a/6v8N7d2e', 'operator')
         RETURNING id;`
      );

      // Login Admin
      const lAdmin = await request(app).post("/api/v1/auth/login").send({
        email: "admin@test.com",
        password: "Password123!",
      });
      // We know hashed password matches test pass if we login directly or generate token
      // Let's create users via register or UserModel for exact bcrypt match
    });

    it("Admin should be able to create staff (operator/admin)", async () => {
      // Let's register an admin directly with known credentials
      await query("DELETE FROM users WHERE email IN ('admin_boss@test.com', 'op_staff@test.com');");
      const { UserModel } = await import("../src/modules/auth/auth.model.js");
      await UserModel.create({
        name: "Admin Boss",
        email: "admin_boss@test.com",
        password: "AdminPassword123!",
        role: "admin",
      });

      const loginRes = await request(app).post("/api/v1/auth/login").send({
        email: "admin_boss@test.com",
        password: "AdminPassword123!",
      });
      adminToken = loginRes.body.data.accessToken;

      // Create an operator via admin endpoint
      const staffRes = await request(app)
        .post("/api/v1/auth/admin/create-staff")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Op Staff",
          email: "op_staff@test.com",
          password: "OperatorPass123!",
          role: "operator",
        });

      expect(staffRes.status).toBe(201);
      expect(staffRes.body.data.user.role).toBe("operator");

      // Verify the new operator can login
      const opLogin = await request(app).post("/api/v1/auth/login").send({
        email: "op_staff@test.com",
        password: "OperatorPass123!",
      });
      expect(opLogin.status).toBe(200);
      operatorToken = opLogin.body.data.accessToken;
    });

    it("Passenger cannot access admin endpoint (403 Forbidden)", async () => {
      const pLogin = await request(app).post("/api/v1/auth/login").send({
        email: "alice@test.com",
        password: "Password123!",
      });
      passengerToken = pLogin.body.data.accessToken;

      const res = await request(app)
        .post("/api/v1/auth/admin/create-staff")
        .set("Authorization", `Bearer ${passengerToken}`)
        .send({
          name: "Hacker Staff",
          email: "hacker@test.com",
          password: "HackerPass123!",
          role: "admin",
        });

      expect(res.status).toBe(403);
    });

    it("Operator cannot access admin-only endpoint (403 Forbidden)", async () => {
      const res = await request(app)
        .post("/api/v1/auth/admin/create-staff")
        .set("Authorization", `Bearer ${operatorToken}`)
        .send({
          name: "Another Staff",
          email: "another@test.com",
          password: "Pass12345678!",
          role: "admin",
        });

      expect(res.status).toBe(403);
    });
  });
});
