process.env.JWT_SECRET = "test-secret";
process.env.AUTH_RATE_LIMIT = "1000";

const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");
const User = require("../models/User");
const Facility = require("../models/Facility");
const Booking = require("../models/Booking");
const { nowParts, addDays, bookable } = require("../utils/time");

let mongo;
const PASSWORD = "Password123";
const tomorrow = () => addDays(nowParts().date, 1);
let gym, court, library;

async function makeUser(fields) {
  const user = await User.create({ name: fields.email.split("@")[0], password: await bcrypt.hash(PASSWORD, 4), ...fields });
  const res = await request(app).post("/api/auth/login").send({ email: fields.email, password: PASSWORD });
  expect(res.status).toBe(200);
  return { user, auth: { Authorization: `Bearer ${res.body.token}` } };
}

let arjun, rahul, priya, courtStaff, libraryStaff, admin;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  await Booking.syncIndexes();
  const slots = ["06:00-07:00", "07:00-08:00", "21:00-22:00"];
  court = await Facility.create({ name: "Court", location: "Sports", gender: "all", slots });
  gym = await Facility.create({ name: "Boys Gym", location: "A Block", gender: "male", slots });
  library = await Facility.create({ name: "Library", location: "Central", gender: "all", slots });
  arjun = await makeUser({ email: "arjun@test.dev", role: "student", gender: "male" });
  rahul = await makeUser({ email: "rahul@test.dev", role: "student", gender: "male" });
  priya = await makeUser({ email: "priya@test.dev", role: "student", gender: "female" });
  courtStaff = await makeUser({ email: "court@test.dev", role: "staff", facility: court._id });
  libraryStaff = await makeUser({ email: "lib@test.dev", role: "staff", facility: library._id });
  admin = await makeUser({ email: "admin@test.dev", role: "admin" });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const book = (who, facility = court, slot = "07:00-08:00", date = tomorrow()) =>
  request(app).post("/api/bookings").set(who.auth).send({ facilityId: facility._id, date, slot });

describe("auth", () => {
  test("sign-up always creates a student, whatever role is sent", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Eve", email: "eve@test.dev", password: "longpassword", gender: "female", role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("student");
  });

  test("same error for unknown email and wrong password", async () => {
    const a = await request(app).post("/api/auth/login").send({ email: "nobody@test.dev", password: "x" });
    const b = await request(app).post("/api/auth/login").send({ email: "arjun@test.dev", password: "wrong" });
    expect([a.status, b.status]).toEqual([401, 401]);
    expect(a.body.message).toBe(b.body.message);
  });

  test("every booking and facility route needs a token", async () => {
    for (const [method, url] of [["get", "/api/facilities"], ["get", "/api/bookings/mine"], ["get", "/api/bookings/manage"], ["post", "/api/bookings"]]) {
      expect((await request(app)[method](url)).status).toBe(401);
    }
  });
});

describe("booking rules", () => {
  test("student books a free slot and sees it", async () => {
    const res = await book(arjun);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: "pending", slot: "07:00-08:00", facility: { name: "Court" } });
    expect((await request(app).get("/api/bookings/mine").set(arjun.auth)).body).toHaveLength(1);
  });

  test("a slot can't be double-booked, and free slots are suggested", async () => {
    await book(arjun);
    const res = await book(rahul);
    expect(res.status).toBe(409);
    expect(res.body.suggestions).toEqual(["06:00-07:00", "21:00-22:00"]);
  });

  test("simultaneous requests for one slot: exactly one wins (database-level lock)", async () => {
    const results = await Promise.all([book(arjun), book(rahul), book(priya)]);
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(2);
  });

  test("a rejected or cancelled booking frees the slot again", async () => {
    const first = await book(arjun);
    await request(app).post(`/api/bookings/${first.body._id}/reject`).set(courtStaff.auth).send({ reason: "Court maintenance" });
    expect((await book(rahul)).status).toBe(201);
    const third = await book(arjun, court, "06:00-07:00");
    await request(app).post(`/api/bookings/${third.body._id}/cancel`).set(arjun.auth);
    expect((await book(priya, court, "06:00-07:00")).status).toBe(201);
  });

  test("students can't book facilities for another gender", async () => {
    expect((await book(priya, gym)).status).toBe(404);
    expect((await book(arjun, gym)).status).toBe(201);
    const list = await request(app).get("/api/facilities").set(priya.auth);
    expect(list.body.map((f) => f.name)).not.toContain("Boys Gym");
  });

  test("rejects past dates, far-future dates and unknown slots", async () => {
    expect((await book(arjun, court, "07:00-08:00", addDays(nowParts().date, -1))).status).toBe(400);
    expect((await book(arjun, court, "07:00-08:00", addDays(nowParts().date, 30))).status).toBe(400);
    expect((await book(arjun, court, "03:00-04:00")).status).toBe(400);
    expect((await book(arjun, court, "07:00-08:00", "2026-02-31")).status).toBe(400);
  });

  test("a student can hold at most 3 upcoming bookings", async () => {
    await book(arjun, court, "06:00-07:00");
    await book(arjun, court, "07:00-08:00");
    await book(arjun, library, "06:00-07:00");
    expect((await book(arjun, library, "07:00-08:00")).status).toBe(429);
  });

  test("slot timing rules (unit)", () => {
    const morning = new Date("2026-03-10T03:00:00Z"); // 08:30 in India
    expect(bookable("2026-03-10", "08:00-09:00", morning)).toMatch(/already started/);
    expect(bookable("2026-03-10", "09:00-10:00", morning)).toBeNull();
  });
});

describe("staff and access control", () => {
  test("staff only see and act on their own facility", async () => {
    const res = await book(arjun);
    expect((await request(app).get("/api/bookings/manage").set(libraryStaff.auth)).body).toHaveLength(0);
    expect((await request(app).post(`/api/bookings/${res.body._id}/approve`).set(libraryStaff.auth)).status).toBe(404);
    const ok = await request(app).post(`/api/bookings/${res.body._id}/approve`).set(courtStaff.auth);
    expect(ok.body.status).toBe("approved");
    expect(ok.body.decidedBy.role).toBe("staff");
  });

  test("students can't approve, and can't touch other students' bookings (no IDOR)", async () => {
    const res = await book(arjun);
    expect((await request(app).post(`/api/bookings/${res.body._id}/approve`).set(arjun.auth)).status).toBe(403);
    expect((await request(app).post(`/api/bookings/${res.body._id}/cancel`).set(rahul.auth)).status).toBe(404);
    expect((await request(app).get("/api/bookings/manage").set(arjun.auth)).status).toBe(403);
  });

  test("reject needs a reason; decided bookings can't be decided again", async () => {
    const res = await book(arjun);
    expect((await request(app).post(`/api/bookings/${res.body._id}/reject`).set(courtStaff.auth).send({})).status).toBe(400);
    await request(app).post(`/api/bookings/${res.body._id}/approve`).set(courtStaff.auth);
    expect((await request(app).post(`/api/bookings/${res.body._id}/reject`).set(courtStaff.auth).send({ reason: "x" })).status).toBe(409);
  });

  test("only admins add facilities and staff", async () => {
    const f = { name: "Pool", location: "Sports", slots: ["06:00-07:00"] };
    expect((await request(app).post("/api/facilities").set(courtStaff.auth).send(f)).status).toBe(403);
    expect((await request(app).post("/api/facilities").set(admin.auth).send(f)).status).toBe(201);
    expect((await request(app).post("/api/facilities").set(admin.auth).send({ ...f, name: "Bad", slots: ["6 to 7"] })).status).toBe(400);
    const staff = { name: "New", email: "new@test.dev", password: "longpassword", facilityId: court._id };
    expect((await request(app).post("/api/admin/staff").set(arjun.auth).send(staff)).status).toBe(403);
    expect((await request(app).post("/api/admin/staff").set(admin.auth).send(staff)).status).toBe(201);
  });

  test("availability shows free, taken and own slots", async () => {
    await book(arjun, court, "07:00-08:00");
    const res = await request(app).get(`/api/facilities/${court._id}/availability?date=${tomorrow()}`).set(rahul.auth);
    expect(res.body.slots.map((s) => s.state)).toEqual(["free", "taken", "free"]);
    const mine = await request(app).get(`/api/facilities/${court._id}/availability?date=${tomorrow()}`).set(arjun.auth);
    expect(mine.body.slots[1].state).toBe("yours");
  });

  test("malformed ids return 404, not a crash", async () => {
    expect((await request(app).post("/api/bookings/not-an-id/approve").set(courtStaff.auth)).status).toBe(404);
    expect((await request(app).post("/api/bookings").set(arjun.auth).send({ facilityId: "nope", date: tomorrow(), slot: "07:00-08:00" })).status).toBe(404);
  });
});
