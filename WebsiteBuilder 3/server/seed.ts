import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  const existing = await db.select().from(users).where(eq(users.username, "admin"));
  if (existing.length > 0) {
    console.log("Admin user already exists, skipping seed.");
    await pool.end();
    return;
  }

  const passwordHash = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    username: "admin",
    passwordHash,
    displayName: "Administrador",
    role: "admin",
  });

  console.log("✅ Admin user created — username: admin, password: admin123");
  console.log("⚠️  Please change the password immediately after first login.");
  await pool.end();
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
