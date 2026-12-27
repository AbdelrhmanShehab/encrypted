import { useCallback, useEffect, useRef, useState } from "react";
import type { Order } from "@/data/order";
import { useAuth } from "@/context/AuthContext";
import { authenticatedFetch } from "@/lib/authenticatedFetch";

type HistoryOrder = Order & { id: string; total?: number };
type History = { uid: string; orders: HistoryOrder[]; cursor: string | null };

export function useCustomerOrders() {
  const uid = useAuth().user?.uid;
  const [history, setHistory] = useState<History | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const current = history?.uid === uid ? history : null;

  const load = useCallback(async (cursor: string | null = null) => {
    if (!uid || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const params = new URLSearchParams({ uid });
      if (cursor) params.set("cursor", cursor);
      const response = await authenticatedFetch("/api/orders?" + params, { signal: controller.signal });
      if (!response.ok) throw new Error("Could not load orders");
      const page: HistoryOrder[] = await response.json();
      if (!Array.isArray(page)) throw new Error("Invalid order history response");
      const next = response.headers.get("X-Next-Cursor");
      const nextCursor = next ? decodeURIComponent(next) : null;
      if (controller.signal.aborted) return;
      setHistory(previous => {
        const orders = cursor && previous?.uid === uid ? previous.orders : [];
        const byId = new Map([...orders, ...page].map(order => [order.id, order]));
        return { uid, orders: [...byId.values()], cursor: nextCursor };
      });
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, [uid]);

  useEffect(() => {
    void load();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [load]);

  return {
    orders: current?.orders ?? [],
    loading: !uid || loading,
    failed,
    hasMore: Boolean(current?.cursor),
    loadMore: () => load(current?.cursor ?? null),
  };
}
