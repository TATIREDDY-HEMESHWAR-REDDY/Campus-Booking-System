// Runs the API on a throwaway in-memory MongoDB with demo data. No MongoDB install needed.
// Usage: npm run demo
require("dotenv").config();
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

(async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.JWT_SECRET = process.env.JWT_SECRET || "local-demo-secret-change-me";
  await mongoose.connect(mongo.getUri());
  await require("../models/Booking").syncIndexes();
  await require("./seed").seed();

  const app = require("../app");
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Demo API on http://localhost:${PORT} (in-memory database, password ${process.env.SEED_PASSWORD || "Demo@12345"})`);
  });

  const stop = async () => {
    await mongoose.disconnect();
    await mongo.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
})();
