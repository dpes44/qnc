/**
 * Creates the super admin from ADMIN_EMAIL / ADMIN_PASSWORD (skips if it exists).
 * With --demo, also adds a sample company, theatres and a running campaign.
 *
 *   npm run db:seed
 *   npm run db:seed -- --demo
 */
import "./env";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { createPool } from "../src/db/client";
import * as schema from "../src/db/schema";
import { shiftDate, todayInNepal } from "../src/lib/dates";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.");
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");

  const pool = createPool();
  const db = drizzle(pool, { schema });

  const findUser = async (e: string) =>
    (await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${e}`).limit(1))[0];

  if (await findUser(email)) {
    console.log(`Admin ${email} already exists.`);
  } else {
    await db.insert(schema.users).values({
      email,
      name: "Super admin",
      passwordHash: await bcrypt.hash(password, 10),
      role: "admin",
    });
    console.log(`Admin created: ${email}`);
  }

  if (process.argv.includes("--demo")) await seedDemo(db, findUser);
  await pool.end();
}

async function seedDemo(
  db: ReturnType<typeof drizzle<typeof schema>>,
  findUser: (e: string) => Promise<schema.User | undefined>,
) {
  if (await findUser("xtreme@demo.test")) {
    console.log("Demo data already exists.");
    return;
  }
  const demoPassword = "demo-pass-123";
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const [company] = await db
    .insert(schema.organizations)
    .values({ name: "Xtreme Energy Drink", type: "company", city: "Kathmandu" })
    .returning();
  await db.insert(schema.users).values({
    name: "Xtreme Marketing",
    email: "xtreme@demo.test",
    passwordHash,
    role: "company",
    organizationId: company.id,
  });

  const theatreDefs = [
    { name: "Big Movies Cinema", city: "Kathmandu", email: "bigmovies@demo.test" },
    { name: "Lakeside Cineplex", city: "Pokhara", email: "lakeside@demo.test" },
    { name: "Terai Talkies", city: "Butwal", email: "terai@demo.test" },
  ];
  const theatres = [];
  for (const t of theatreDefs) {
    const [org] = await db.insert(schema.organizations).values({ name: t.name, type: "theatre", city: t.city }).returning();
    await db.insert(schema.users).values({
      name: `${t.name} staff`,
      email: t.email,
      passwordHash,
      role: "theatre",
      organizationId: org.id,
    });
    theatres.push(org);
  }

  const today = todayInNepal();
  const [campaign] = await db
    .insert(schema.campaigns)
    .values({
      companyId: company.id,
      name: "Xtreme Winter Blast",
      notes: "Play the 30-second Xtreme spot before every evening show. Posters on the lobby wall and vending machine wraps.",
    })
    .returning();
  await db.insert(schema.bookings).values([
    { campaignId: campaign.id, theatreId: theatres[0].id, startDate: shiftDate(today, -5), endDate: shiftDate(today, 9) },
    { campaignId: campaign.id, theatreId: theatres[1].id, startDate: shiftDate(today, -2), endDate: shiftDate(today, 12) },
    { campaignId: campaign.id, theatreId: theatres[2].id, startDate: shiftDate(today, 3), endDate: shiftDate(today, 17) },
  ]);

  console.log(`Demo data added. Logins (password "${demoPassword}"):`);
  console.log("  company: xtreme@demo.test");
  for (const t of theatreDefs) console.log(`  theatre: ${t.email}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
