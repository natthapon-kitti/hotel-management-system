"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isRoomAvailable } from "@/lib/availability";

export async function createReservation(fd: FormData) {
  const data = z
    .object({
      guestId: z.string().min(1),
      roomId: z.string().min(1),
      checkIn: z.coerce.date(),
      checkOut: z.coerce.date(),
    })
    .parse({
      guestId: fd.get("guestId"),
      roomId: fd.get("roomId"),
      checkIn: fd.get("checkIn"),
      checkOut: fd.get("checkOut"),
    });

  if (data.checkOut <= data.checkIn) {
    throw new Error("Check-out must be after check-in.");
  }
  if (!(await isRoomAvailable(data.roomId, data.checkIn, data.checkOut))) {
    throw new Error("Room is not available for those dates.");
  }

  await db.reservation.create({ data });
  revalidatePath("/dashboard/reservations");
}

export async function checkIn(fd: FormData) {
  const id = z.string().min(1).parse(fd.get("id"));
  const res = await db.reservation.update({
    where: { id },
    data: { status: "CHECKED_IN" },
  });
  await db.room.update({ where: { id: res.roomId }, data: { status: "OCCUPIED" } });
  revalidatePath("/dashboard/reservations");
}

export async function checkOut(fd: FormData) {
  const id = z.string().min(1).parse(fd.get("id"));
  const res = await db.reservation.update({
    where: { id },
    data: { status: "CHECKED_OUT" },
  });
  await db.room.update({ where: { id: res.roomId }, data: { status: "CLEAN" } });
  revalidatePath("/dashboard/reservations");
}

export async function cancelReservation(fd: FormData) {
  const id = z.string().min(1).parse(fd.get("id"));
  await db.reservation.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidatePath("/dashboard/reservations");
}
