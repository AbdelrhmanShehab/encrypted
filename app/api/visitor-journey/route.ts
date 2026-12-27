import type { NextRequest } from "next/server";
import { parseVisitorEvent, recordJourneyEvents, validVisitorSession, VISITOR_COOKIE } from "@/lib/visitorJourney";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
  const sessionId = request.cookies.get(VISITOR_COOKIE)?.value;
  if (!validVisitorSession(sessionId)) return new Response(null, { status: 400 });
  const body = await request.text();
  if (body.length > 4096) return new Response(null, { status: 413 });
  let data;
  try { data = JSON.parse(body); } catch { return new Response(null, { status: 400 }); }
  const incoming: unknown[] = Array.isArray(data?.events) ? data.events : [data];
  if (!incoming.length || incoming.length > 12) return new Response(null, { status: 400 });
  const events = incoming.map(parseVisitorEvent).filter(event => event !== null);
  if (events.length !== incoming.length) return new Response(null, { status: 400 });
  try {
    await recordJourneyEvents(sessionId, events, data.device);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
