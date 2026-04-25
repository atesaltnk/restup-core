import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";
import { config as loadEnv } from "dotenv";

for (const path of [".env.local", ".env", ".env.example"]) {
  if (existsSync(path)) {
    loadEnv({ path, override: false });
  }
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  strict: true,
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
