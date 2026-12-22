import { recordStoreTracking, TrackingError } from "@/lib/tracking-server";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") return Response.json({ error: "Invalid request" }, { status: 400 });
    const result = await recordStoreTracking(body);
    return Response.json({ success: true, ...result });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "Invalid JSON" }, { status: 400 });
    if (error instanceof TrackingError) return Response.json({ error: error.message }, { status: error.status });
    console.error("Tracking request failed", (error as { code?: string }).code ?? "write-failed");
    return Response.json({ error: "Could not save tracking event" }, { status: 500 });
  }
}
