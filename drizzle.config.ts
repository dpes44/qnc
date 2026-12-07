import { defineConfig } from "drizzle-kit";

// Only used to generate SQL migrations (`npm run db:generate`).
// Migrations are applied with `npm run db:migrate`, which handles SSL for Aiven.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
