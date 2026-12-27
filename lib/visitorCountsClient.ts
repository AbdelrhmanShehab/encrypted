type CountEvent = "page_view" | "product_view" | "add_to_cart" | "checkout_started";
let pending: Partial<Record<CountEvent, number>> = {};

export function countVisitorAction(event: CountEvent) {
  const schedule = Object.keys(pending).length === 0;
  pending[event] = Math.min(20, (pending[event] ?? 0) + 1);
  if (schedule) queueMicrotask(flushCounts);
}

function flushCounts() {
  const body = JSON.stringify(pending);
  pending = {};
  void fetch("/api/visitor-counts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
