const { PrismaClient } = require("@prisma/client");

// Use singleton pattern to prevent multiple instances in development
const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__prisma ||
  new PrismaClient({
    log: ["error", "warn"],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__prisma = prisma;
}

// Test connection on startup
prisma
  .$connect()
  .then(() => {
    console.log("✅ Database connected successfully");
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err.message);
    console.error("   Check your DATABASE_URL in .env file");
    console.error("   If using Supabase free tier, the database may be paused — go to supabase.com to resume it");
  });

module.exports = prisma;

