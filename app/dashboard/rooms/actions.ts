"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

const statusSchema = z.enum(["CLEAN", "OCCUPIED", "MAINTENANCE"]);

export async function createRoom(fd: FormData) {
  const data = z
    .object({ number: z.string().min(1), roomTypeId: z.string().min(1) })
    .parse({ number: fd.get("number"), roomTypeId: fd.get("roomTypeId") });
  await db.room.create({ data });
  revalidatePath("/dashboard/rooms");
}

export async function setRoomStatus(fd: FormData) {
  const data = z
    .object({ roomId: z.string().min(1), status: statusSchema })
    .parse({ roomId: fd.get("roomId"), status: fd.get("status") });
  await db.room.update({ where: { id: data.roomId }, data: { status: data.status } });
  revalidatePath("/dashboard/rooms");
}
