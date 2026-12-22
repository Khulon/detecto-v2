/**
 * Small coloured dots that fly from a question's dial to the Clue bar.
 * Plain DOM + Web Animations: no React re-renders, no layout polling.
 */
export function launchParticles(from: Element, to: Element, score: number, count = 8) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const end = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  const color = score <= 3 ? "#ef4444" : score <= 6 ? "#f59e0b" : "#10b981";

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "9999" });
  document.body.appendChild(layer);

  const runs: Promise<unknown>[] = [];
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("div");
    Object.assign(dot.style, {
      position: "absolute",
      left: `${start.x - 11}px`,
      top: `${start.y - 11}px`,
      width: "22px",
      height: "22px",
      borderRadius: "11px",
      background: color,
      opacity: "0",
      boxShadow: "0 2px 3px rgba(0,0,0,0.3)",
    });
    layer.appendChild(dot);
    const dx = end.x - start.x + (Math.random() - 0.5) * 15;
    const dy = end.y - start.y + (Math.random() - 0.5) * 15;
    const anim = dot.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 0 },
        { opacity: 0.35, offset: 0.15 },
        { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) scale(0.6)`, opacity: 0.35, offset: 0.8 },
        { transform: `translate(${dx}px,${dy}px) scale(0.5)`, opacity: 0 },
      ],
      { duration: 1000, delay: i * 50, easing: "ease-in-out", fill: "both" },
    );
    runs.push(anim.finished.catch(() => {}));
  }
  Promise.all(runs).then(() => layer.remove());
}
