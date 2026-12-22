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

  useEffect(() => {
    if (!enabled || loading) return;
    session.current ||= browserUuid();
    const send = () => {
      if (document.visibilityState !== "visible") return;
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
