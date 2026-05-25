// src/config/db.js
// Prisma client configuration

const { PrismaClient } = require("@prisma/client");

// ============================================================
// FIXED: The database URL now reads from process.env.DATABASE_URL.
// This allows the app to work across different environments
// (local, staging, production) without code changes.
// ============================================================

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

module.exports = prisma;
