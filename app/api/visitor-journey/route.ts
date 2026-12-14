import type { NextRequest } from "next/server";
import { parseVisitorEvent, recordJourneyEvent, validVisitorSession, VISITOR_COOKIE } from "@/lib/visitorJourney";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
  const sessionId = request.cookies.get(VISITOR_COOKIE)?.value;
  if (!validVisitorSession(sessionId)) return new Response(null, { status: 400 });
  const body = await request.text();
  if (body.length > 512) return new Response(null, { status: 413 });
  let data;
  try { data = JSON.parse(body); } catch { return new Response(null, { status: 400 }); }
  const event = parseVisitorEvent(data);
  if (!event) return new Response(null, { status: 400 });
  try {
    await recordJourneyEvent(sessionId, event, data.device);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
