import fs from "node:fs";
import { defineConfig } from "prisma/config";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

function isLocalPrismaDevUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const isPostgres =
      parsed.protocol === "postgres:" || parsed.protocol === "postgresql:";
    const isLocalHost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    return isPostgres && isLocalHost && parsed.port === "51214";
  } catch {
    return false;
  }
}

const databaseUrl = process.env.DATABASE_URL ?? "";

if (isLocalPrismaDevUrl(databaseUrl) && !process.env.PGMAX) {
  process.env.PGMAX = "1";
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
});
