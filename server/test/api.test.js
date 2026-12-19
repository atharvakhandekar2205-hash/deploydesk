import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import bcrypt from "bcryptjs";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "deploydesk-test-secret-very-long-and-secure";

const mongo = await MongoMemoryServer.create();
process.env.MONGO_URI = mongo.getUri();

const { default: app } = await import("../src/server.js");

const User = (await import("../src/models/User.js")).default;
const Service = (await import("../src/models/Service.js")).default;
const Deployment = (await import("../src/models/Deployment.js")).default;
const Incident = (await import("../src/models/Incident.js")).default;

let tokenA, tokenB, serviceA, serviceB;

async function register(name, email) {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name, email, password: "Password123" });

  assert.equal(response.status, 201);
  return response.body.token;
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  tokenA = await register("User A", "a@example.com");
  tokenB = await register("User B", "b@example.com");

  const a = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ name: "Service A" });

  const b = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${tokenB}`)
    .send({ name: "Service B" });

  serviceA = a.body.data._id;
  serviceB = b.body.data._id;
});

beforeEach(async () => {
  await Deployment.deleteMany({});
  await Incident.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test("Health endpoint responds successfully", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("Registration rejects invalid input", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test", email: "invalid", password: "123" });

  assert.equal(res.status, 400);
});

test("Duplicate registration is rejected", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({
      name: "User A",
      email: "a@example.com",
      password: "Password123"
    });

  assert.equal(res.status, 409);
});

test("Passwords are stored as bcrypt hashes", async () => {
  const user = await User.findOne({ email: "a@example.com" }).select("+password");

  assert.notEqual(user.password, "Password123");
  assert.equal(await bcrypt.compare("Password123", user.password), true);
});

test("Login succeeds with valid credentials", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "a@example.com", password: "Password123" });

  assert.equal(res.status, 200);
  assert.ok(res.body.token);
});

test("Login rejects incorrect passwords", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "a@example.com", password: "WrongPassword" });

  assert.equal(res.status, 401);
});

test("Protected routes reject missing tokens", async () => {
  const res = await request(app).get("/api/services");
  assert.equal(res.status, 401);
});

test("Authenticated user can access their profile", async () => {
  const res = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 200);
  assert.equal(res.body.user.email, "a@example.com");
});

test("Users cannot see another user's services", async () => {
  const res = await request(app)
    .get("/api/services")
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 200);
  assert.ok(res.body.data.every(s => s.name !== "Service B"));
});

test("Users cannot create deployments using another user's service", async () => {
  const res = await request(app)
    .post("/api/deployments")
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ service: serviceB, version: "1.0.0" });

  assert.equal(res.status, 400);
});

test("Users cannot update another user's service", async () => {
  const res = await request(app)
    .patch(`/api/services/${serviceB}`)
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ name: "Hacked Service" });

  assert.equal(res.status, 404);
});

test("Users cannot delete another user's service", async () => {
  const res = await request(app)
    .delete(`/api/services/${serviceB}`)
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 404);

  assert.ok(await Service.findById(serviceB));
});

test("Users can create their own deployments", async () => {
  const res = await request(app)
    .post("/api/deployments")
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ service: serviceA, version: "1.0.0" });

  assert.equal(res.status, 201);
  assert.equal(res.body.data.version, "1.0.0");
});

test("Users cannot access another user's deployments", async () => {
  await Deployment.create({
    service: serviceB,
    version: "2.0.0",
    owner: (await User.findOne({ email: "b@example.com" }))._id
  });

  const res = await request(app)
    .get("/api/deployments")
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 0);
});

test("Invalid resource IDs are rejected", async () => {
  const res = await request(app)
    .patch("/api/services/invalid-id")
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ name: "Test" });

  assert.equal(res.status, 400);
});

test("Unknown API resources return 404", async () => {
  const res = await request(app)
    .get("/api/unknown")
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 404);
});

test("Dashboard returns user-specific statistics", async () => {
  const res = await request(app)
    .get("/api/dashboard")
    .set("Authorization", `Bearer ${tokenA}`);

  assert.equal(res.status, 200);
  assert.equal(res.body.data.services, 1);
  assert.equal(res.body.data.deployments, 0);
});
