import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Rooms API not implemented" }, { status: 501 });
}
