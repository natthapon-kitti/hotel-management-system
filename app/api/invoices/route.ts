import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Invoices API not implemented" }, { status: 501 });
}
