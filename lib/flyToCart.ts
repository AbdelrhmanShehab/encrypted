/** Flies a copy of the product photo from `source` into the header's bag icon, then bumps the icon. */
export function flyToCart(source: HTMLElement | null, image: string) {
  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!source || !target) return;

  const bump = () =>
    target.animate(
      [
        { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(0,242,58,.7)" },
        { transform: "scale(1.35)", boxShadow: "0 0 0 8px rgba(0,242,58,.25)" },
        { transform: "scale(1)", boxShadow: "0 0 0 14px rgba(0,242,58,0)" },
      ],
      { duration: 450, easing: "ease-out" },
    );

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bump();
    return;
  }

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const width = Math.min(from.width, 220);
  const height = width * 1.25;
  const left = from.left + (from.width - width) / 2;
  const top = from.top + (from.height - height) / 2;
  const dx = to.left + to.width / 2 - (left + width / 2);
  const dy = to.top + to.height / 2 - (top + height / 2);

  const ghost = document.createElement("img");
  ghost.src = image;
  ghost.alt = "";
  ghost.setAttribute("aria-hidden", "true");
  ghost.dataset.flyGhost = "";
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    objectFit: "cover",
    borderRadius: "16px",
    border: "2px solid #00f23a",
    boxShadow: "0 0 28px rgba(0,242,58,.55)",
    pointerEvents: "none",
    zIndex: "80",
  });
  document.body.appendChild(ghost);

  const flight = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      // lift first, so the path is an arc instead of a straight line
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 90}px) scale(.6) rotate(8deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(24deg)`, opacity: 0.4 },
    ],
    { duration: 850, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" },
  );
  flight.onfinish = () => {
    ghost.remove();
    bump();
  };
  flight.oncancel = () => ghost.remove();
}
