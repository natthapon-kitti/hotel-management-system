"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createGuest(fd: FormData) {
  const data = z
    .object({
      name: z.string().min(1),
      email: z.union([z.string().email(), z.literal("")]).optional(),
      phone: z.string().optional(),
    })
    .parse({
      name: fd.get("name"),
      email: fd.get("email") ?? "",
      phone: fd.get("phone") ?? "",
    });
  await db.guest.create({
    data: { name: data.name, email: data.email || null, phone: data.phone || null },
  });
  revalidatePath("/dashboard/guests");
}
