import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  await db.staff.upsert({
    where: { email: "admin@hms.test" },
    update: {},
    create: { email: "admin@hms.test", name: "Admin", role: "ADMIN", passwordHash },
  });
  await db.staff.upsert({
    where: { email: "recep@hms.test" },
    update: {},
    create: { email: "recep@hms.test", name: "Receptionist", role: "RECEPTIONIST", passwordHash },
  });

  const standard = await db.roomType.upsert({
    where: { name: "Standard" },
    update: {},
    create: { name: "Standard", basePrice: 80, capacity: 2 },
  });
  const deluxe = await db.roomType.upsert({
    where: { name: "Deluxe" },
    update: {},
    create: { name: "Deluxe", basePrice: 150, capacity: 3 },
  });

  for (const [number, roomTypeId] of [
    ["101", standard.id],
    ["102", standard.id],
    ["201", deluxe.id],
  ] as const) {
    await db.room.upsert({
      where: { number },
      update: {},
      create: { number, roomTypeId },
    });
  }

  await db.guest.upsert({
    where: { id: "seed-guest-1" },
    update: {},
    create: { id: "seed-guest-1", name: "Jane Doe", email: "jane@example.com", phone: "555-0100" },
  });

  console.log("Seed complete.");
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
