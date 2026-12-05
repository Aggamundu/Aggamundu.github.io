const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* ---------- 1. Split hero name into letters ---------- */
let charIndex = 0;
document.querySelectorAll("[data-split]").forEach((line) => {
  const target = line.querySelector("em") || line;
  const text = target.textContent;
  target.textContent = "";
  for (const c of text) {
    const span = document.createElement("span");
    span.className = "ch";
    span.textContent = c;
    span.style.setProperty("--i", charIndex++);
    span.setAttribute("aria-hidden", "true");
    target.appendChild(span);
  }
});

/* ---------- 2. Signature: letters swell toward the cursor ---------- */
const chars = [...document.querySelectorAll(".hero__name .ch")];
if (finePointer && !reduceMotion) {
  const hero = document.querySelector(".hero");
  let mx = -9999, my = -9999, queued = false;

  const update = () => {
    queued = false;
    const radius = Math.max(window.innerWidth * 0.22, 220);
    for (const ch of chars) {
      const r = ch.getBoundingClientRect();
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
      const t = Math.max(0, 1 - d / radius);   // 0 far → 1 near
      const e = t * t * (3 - 2 * t);           // smoothstep
      ch.style.setProperty("--w", Math.round(300 + e * 600));
      ch.style.setProperty("--s", Math.round(e * 100));
    }
  };
  hero.addEventListener("pointermove", (ev) => {
    mx = ev.clientX; my = ev.clientY;
    if (!queued) { queued = true; requestAnimationFrame(update); }
  });
  hero.addEventListener("pointerleave", () => { mx = my = -9999; update(); });
}

/* ---------- 3. Scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 60}ms`;
  io.observe(el);
});

/* ---------- 4. Live local clock in colophon ---------- */
const clock = document.getElementById("clock");
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " local";
};
tick(); setInterval(tick, 30_000);

/* ---------- 6. A note for curious devs ---------- */
console.log("%cHello, view-source reader. 👋  Built by hand — let's talk.", "font: 14px serif; color: #E5432A");
