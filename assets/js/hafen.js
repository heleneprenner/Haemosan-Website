/* Karriere: Hafen-Szene. Scroll steuert Kamera, Sonne, Boote und Stege. */
(() => {
  const sec = document.querySelector(".hf");
  if (!sec) return;
  const svg = sec.querySelector(".hf-scene");
  const steps = [...sec.querySelectorAll(".hf-step")];
  const dots = [...sec.querySelectorAll(".hf-dots button")];
  const piers = [...sec.querySelectorAll(".hf-pier")];
  const boats = [...sec.querySelectorAll(".hf-boat")];
  const sun = sec.querySelector(".hf-sun"), glow = sec.querySelector(".hf-glow");
  const dawn = sec.querySelector(".hf-dawn"), refl = sec.querySelector(".hf-refl");
  const N = steps.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Steg-Geometrie (wie im Markup): Ende des Stegs am Wasser
  const XB = [250, 800, 1350], TOPY = 545, HOR = 430;
  const xt = (xb) => 800 + (xb - 800) * 0.42;
  // Kamera-Ziele je Station: Mittelpunkt und Mindestausschnitt
  const camDesk = [
    { x: 800, y: 560, w: 1500, h: 860 },
    { x: 430, y: 640, w: 860, h: 540 },
    { x: 800, y: 640, w: 860, h: 540 },
    { x: 1170, y: 640, w: 860, h: 540 },
    { x: 800, y: 520, w: 1700, h: 940 },
  ];
  const camMob = [
    { x: 800, y: 600, w: 1050, h: 600 },
    { x: 470, y: 600, w: 560, h: 420 },
    { x: 800, y: 600, w: 560, h: 420 },
    { x: 1130, y: 600, w: 560, h: 420 },
    { x: 800, y: 560, w: 1150, h: 700 },
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  let target = 0, cur = 0, active = -1, raf = 0;

  const progress = () => {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - innerHeight;
    return clamp(-r.top / total, 0, 1);
  };

  function viewBox(s) {
    const mob = innerWidth <= 900;
    const C = mob ? camMob : camDesk;
    const i = Math.min(N - 2, Math.floor(s)), f = ease(clamp(s - i, 0, 1));
    const a = C[i], b = C[i + 1];
    const c = { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) };
    const W = svg.clientWidth || 1, H = svg.clientHeight || 1, A = W / H;
    let vw, vh;
    if (A > c.w / c.h) { vh = c.h; vw = vh * A; } else { vw = c.w; vh = vw / A; }
    // Desktop: Fokus rechts neben dem Textpanel; Mobil: Fokus oberhalb des Panels
    const ax = mob ? 0.5 : 0.6, ay = mob ? 0.36 : 0.5;
    return `${(c.x - vw * ax).toFixed(1)} ${(c.y - vh * ay).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
  }

  function boat(k, s) {
    const g = boats[k];
    const end = { x: xt(XB[k]) + 58, y: TOPY + 8 };
    const hor = { x: 800 + (XB[k] - 800) * 0.2 + 30, y: HOR + 6 };
    const away = { x: 800 + (k - 1) * 520, y: HOR + 4 };
    let x, y, sc, op;
    if (s < k + 0.15) { x = hor.x; y = hor.y; sc = 0.2; op = clamp((s - k + 0.6) / 0.6, 0, 1) * (s > k - 0.6 ? 1 : 0); }
    else if (s < k + 1) { const f = ease(clamp((s - k - 0.15) / 0.85, 0, 1)); x = lerp(hor.x, end.x, f); y = lerp(hor.y, end.y, f); sc = lerp(0.2, 0.62, f); op = 1; }
    else if (s < N - 1.6) { x = end.x; y = end.y; sc = 0.62; op = 1; }
    else { const f = ease(clamp((s - (N - 1.6)) / 1.6, 0, 1)); x = lerp(end.x, away.x, f); y = lerp(end.y, away.y, f); sc = lerp(0.62, 0.16, f); op = 1 - f * 0.4; }
    g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
    g.setAttribute("opacity", op.toFixed(2));
  }

  function render(s) {
    svg.setAttribute("viewBox", viewBox(s));
    const t = s / (N - 1);
    const sy = lerp(585, 300, ease(t));
    sun.setAttribute("transform", `translate(0 ${(sy - 560).toFixed(1)})`);
    glow.setAttribute("cy", sy.toFixed(1));
    dawn.setAttribute("opacity", (1 - t * 0.9).toFixed(2));
    refl.setAttribute("opacity", clamp((585 - sy) / 120, 0, 1).toFixed(2));
    boats.forEach((_, k) => boat(k, s));
    piers.forEach((p, k) => {
      p.classList.toggle("is-active", Math.round(s) === k + 1);
      p.classList.toggle("is-lit", s >= k + 0.55);
    });
    const a = clamp(Math.round(s), 0, N - 1);
    if (a !== active) {
      active = a;
      steps.forEach((el, i) => { el.classList.toggle("is-active", i === a); el.inert = i !== a; });
      dots.forEach((d, i) => d.classList.toggle("is-active", i === a));
    }
  }

  function tick() {
    cur = reduce ? target : cur + (target - cur) * 0.1;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    render(cur);
    raf = cur !== target ? requestAnimationFrame(tick) : 0;
  }
  function update() {
    target = progress() * (N - 1);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  dots.forEach((d, i) => d.addEventListener("click", () => {
    const total = sec.offsetHeight - innerHeight;
    scrollTo({ top: sec.offsetTop + (i / (N - 1)) * total + 2, behavior: reduce ? "auto" : "smooth" });
  }));

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => { render(cur); update(); });
  cur = target = progress() * (N - 1);
  render(cur);
})();
