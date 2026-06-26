import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Guests API not implemented" }, { status: 501 });
}
