"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

const DAY = 1000 * 60 * 60 * 24;

export async function generateInvoice(fd: FormData) {
  const reservationId = z.string().min(1).parse(fd.get("reservationId"));

  const res = await db.reservation.findUniqueOrThrow({
    where: { id: reservationId },
    include: { room: { include: { roomType: true } } },
  });

  const nights = Math.max(1, Math.ceil((+res.checkOut - +res.checkIn) / DAY));
  const rate = Number(res.room.roomType.basePrice);
  const amount = nights * rate;
  const lines = [
    { label: `${nights} night(s) × $${rate} (${res.room.roomType.name})`, amount },
  ];

  await db.invoice.create({ data: { reservationId, amount, lines } });
  revalidatePath("/dashboard/billing");
}

export async function setPaid(fd: FormData) {
  const id = z.string().min(1).parse(fd.get("id"));
  const inv = await db.invoice.findUniqueOrThrow({ where: { id } });
  await db.invoice.update({ where: { id }, data: { paid: !inv.paid } });
  revalidatePath("/dashboard/billing");
}
