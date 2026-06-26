import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Reservations API not implemented" }, { status: 501 });
}
