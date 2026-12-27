import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { checkoutFetch } from "./authenticatedFetch";
import { browserUuid } from "./browserUuid";

/** Tells the dashboard's "Live visitors" that this tab is open. It counts visitors seen in the last 2 minutes. */
export function useHeartbeat(enabled: boolean) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const session = useRef("");
  const lastSent = useRef(0);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_LIVE_PRESENCE_ENABLED === "false") return;
    if (!enabled || loading) return;
    if (!session.current) {
      try {
        session.current = localStorage.getItem("encrypted-presence-browser") || browserUuid();
        localStorage.setItem("encrypted-presence-browser", session.current);
      } catch { session.current = browserUuid(); }
    }
    const send = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      let previous = lastSent.current;
      try { previous = Math.max(previous, Number(localStorage.getItem("encrypted-presence-last-sent")) || 0); } catch {}
      if (now >= previous && now - previous < 55000) return;
      lastSent.current = now;
      try { localStorage.setItem("encrypted-presence-last-sent", String(now)); } catch {}
      void checkoutFetch("/api/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.current, path: pathname }),
      }).catch(() => {});
    };
    send();
    const interval = setInterval(send, 60000);
    return () => clearInterval(interval);
  }, [enabled, loading, user, pathname]);
}
