type CountEvent = "page_view" | "product_view" | "add_to_cart" | "checkout_started";

export function countVisitorAction(event: CountEvent) {
  void fetch("/api/visitor-counts", {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: event,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
