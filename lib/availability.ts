import { db } from "@/lib/db";

export async function isRoomAvailable(
  roomId: string,
  checkIn: Date,
  checkOut: Date,
  excludeId?: string,
): Promise<boolean> {
  const clash = await db.reservation.findFirst({
    where: {
      roomId,
      status: { not: "CANCELLED" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
      checkIn: { lt: checkOut },
      checkOut: { gt: checkIn },
    },
  });
  return !clash;
}

export async function availableRooms(checkIn: Date, checkOut: Date) {
  return db.room.findMany({
    where: {
      reservations: {
        none: {
          status: { not: "CANCELLED" },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      },
    },
    include: { roomType: true },
    orderBy: { number: "asc" },
  });
}
