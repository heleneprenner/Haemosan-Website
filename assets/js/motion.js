/* Seitenleiste: markiert den Abschnitt, in dem man gerade ist */
(() => {
  const links = [...document.querySelectorAll(".subnav a[href^='#']")];
  if (!links.length) return;
  const map = new Map(links.map((a) => [document.querySelector(a.getAttribute("href")), a]).filter(([s]) => s));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((l) => l.classList.remove("on"));
    const a = map.get(e.target); a.classList.add("on");
    const w = a.parentElement; w.scrollTo({ left: a.offsetLeft - w.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
  }), { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((_, sec) => io.observe(sec));
})();

/* Hämosan – Bewegung rund um die rote Scheibe (Blutkörperchen).
   Alles wird abgeschaltet, wenn im System „Bewegung reduzieren“ aktiv ist. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const body = document.body;
  const area = body.classList.contains("theme-ls") ? "ls" : body.classList.contains("theme-ai") ? "it" : body.classList.contains("theme-tr") ? "tr" : body.classList.contains("theme-gh") ? "gh" : "home";
  const pride = () => document.documentElement.classList.contains("pride");

  /* 1 · Bilder öffnen sich beim Scrollen, große Bilder mit Parallaxe */
  const medias = [...document.querySelectorAll("main .media")].filter((m) => !m.closest(".panel") && !m.closest(".cr-plan"));
  if (!reduce) {
    medias.forEach((m) => m.classList.add("unveil"));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-open"); io.unobserve(e.target); } }), { threshold: 0.15 });
    medias.forEach((m) => io.observe(m));
    const px = medias.filter((m) => m.closest(".page-hero") || m.getBoundingClientRect().width > innerWidth * 0.45);
    px.forEach((m) => m.setAttribute("data-px", ""));
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        px.forEach((m) => {
          const r = m.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
          const el = m.querySelector("img[data-ok], video[data-ok]") || m.querySelector("img, video");
          if (el) el.style.transform = `translate3d(0, ${(-p * 7).toFixed(2)}%, 0)`;
        });
        ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* 2 · Begleiter: die Scheibe zeigt den Scrollfortschritt und das Bereichszeichen */
  const SYM = {
    home: '<circle cx="29" cy="29" r="6" fill="#fff"/>',
    ls: '<g fill="none" stroke="#fff" stroke-width="1.6"><circle cx="29" cy="29" r="11"/><circle cx="29" cy="29" r="6.5"/><circle cx="29" cy="29" r="2"/></g>',
    it: '<g fill="#fff">' + [-6.5, 0, 6.5].map((y) => [-6.5, 0, 6.5].map((x) => `<circle cx="${29 + x}" cy="${29 + y}" r="1.5"/>`).join("")).join("") + "</g>",
    tr: '<path d="M20 32 C 25 23, 32 35, 38 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    gh: '<path d="M22.5 36 V28 a6.5 6.5 0 0 1 13 0 V36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  };
  const C = 2 * Math.PI * 26;
  const guide = document.createElement("button");
  guide.className = "cell-guide"; guide.type = "button"; guide.setAttribute("aria-label", "Nach oben");
  guide.innerHTML = `<svg viewBox="0 0 58 58" aria-hidden="true"><defs><linearGradient id="cg-pride" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E40303"/><stop offset=".2" stop-color="#FF8C00"/><stop offset=".4" stop-color="#FFED00"/><stop offset=".6" stop-color="#008026"/><stop offset=".8" stop-color="#004DFF"/><stop offset="1" stop-color="#750787"/></linearGradient></defs><circle class="trk" cx="29" cy="29" r="26"/><circle class="prog" cx="29" cy="29" r="26" stroke-dasharray="${C}" stroke-dashoffset="${C}"/><g class="core-g"><circle class="core" cx="29" cy="29" r="18"/><g class="sym">${SYM[area]}</g></g></svg>`;
  body.appendChild(guide);
  if (pride()) guide.querySelector(".core").setAttribute("fill", "url(#cg-pride)"), guide.querySelector(".core").style.fill = "url(#cg-pride)";
  const prog = guide.querySelector(".prog"), sym = guide.querySelector(".sym");
  guide.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  // Auf der Startseite wechselt das Zeichen je nach Panel in Sicht
  const panelMap = { "panel-ls": "ls", "panel-ai": "it", "panel-tr": "tr", "panel-gh": "gh" };
  let current = area;
  const setSym = (k) => { if (k === current) return; current = k; sym.style.opacity = 0; setTimeout(() => { sym.innerHTML = SYM[k]; sym.style.opacity = 1; }, 220); };
  const panels = document.querySelectorAll(".panel");
  const updateGuide = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    prog.style.strokeDashoffset = C * (1 - p);
    guide.classList.toggle("on", scrollY > 320);
    if (area === "home" && panels.length) {
      let hit = "home";
      panels.forEach((pn) => { const r = pn.getBoundingClientRect(); if (r.top < innerHeight * .55 && r.bottom > innerHeight * .45) { for (const c in panelMap) if (pn.classList.contains(c)) hit = panelMap[c]; } });
      setSym(hit);
    }
  };
  addEventListener("scroll", updateGuide, { passive: true }); updateGuide();
  // Startseite (Desktop): Panels nebeneinander, dann zählt die Maus
  panels.forEach((pn) => pn.addEventListener("mouseenter", () => { for (const c in panelMap) if (pn.classList.contains(c)) setSym(panelMap[c]); }));

  if (reduce) return;

  /* 3 · Cursor-Zelle */
  if (finePointer) {
    const cur = document.createElement("div"); cur.className = "cursor-cell"; body.appendChild(cur);
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("on"));
    document.addEventListener("pointerover", (e) => cur.classList.toggle("big", !!e.target.closest("a, button, summary, .panel")));
    const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; cur.style.transform = `translate3d(${x}px, ${y}px, 0)`; requestAnimationFrame(loop); };
    loop();

    /* Magnetische Buttons */
    document.querySelectorAll(".btn, .crosslink .circle").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* 4 · Startseite: schwebende Scheiben mit den Bereichszeichen.
        Die vier großen führen zu den Bereichen, kleine rote Scheiben füllen den Raum.
        Tiefe durch Größe, Unschärfe und Parallaxe zu Maus und Scroll. */
  const hero = document.querySelector(".home-hero");
  if (hero) {
    const S = {
      ls: '<g fill="none" stroke="#fff" stroke-width="2.2"><circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="4"/></g>',
      it: '<g fill="#fff">' + [-12, 0, 12].map((y) => [-12, 0, 12].map((x) => `<circle cx="${32 + x}" cy="${32 + y}" r="2.6"/>`).join("")).join("") + "</g>",
      tr: '<path d="M15 38 C 24 22, 36 44, 49 25" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>',
      gh: '<path d="M21 46 V30 a11 11 0 0 1 22 0 V46" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>',
      dot: '<circle cx="32" cy="32" r="10" fill="#fff"/>',
      none: "",
    };
    const prideFill = '<defs><clipPath id="CID"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#CID)">' + ["#E40303", "#FF8C00", "#FFED00", "#008026", "#004DFF", "#750787"].map((c, i) => `<rect x="0" y="${i * 10.67}" width="64" height="11.1" fill="${c}"/>`).join("") + "</g>";
    const small = innerWidth < 700;
    // x/y in % der Hero-Fläche, s = Größe in px, d = Tiefe 0..1 (1 = vorne)
    const spec = [
      { k: "ls", href: "life-science.html", label: "Life Science", x: 64, y: 16, s: 170, d: 1 },
      { k: "it", href: "it.html", label: "IT", x: 86, y: 40, s: 140, d: .85 },
      { k: "tr", href: "training.html", label: "Training", x: 68, y: 58, s: 120, d: .75 },
      { k: "gh", href: "gaeste.html", label: "Gäste & Räume", x: 90, y: 66, s: 104, d: .7 },
      { k: "dot", x: 52, y: 8, s: 52, d: .45 },
      { k: "none", x: 80, y: 10, s: 34, d: .3 },
      { k: "none", x: 97, y: 14, s: 58, d: .4 },
      { k: "dot", x: 58, y: 86, s: 40, d: .35 },
      { k: "none", x: 78, y: 92, s: 26, d: .25 },
      { k: "none", x: 49, y: 70, s: 22, d: .2 },
    ];
    const layer = document.createElement("div"); layer.className = "cells"; layer.setAttribute("aria-label", "Bereiche"); hero.prepend(layer);
    const items = spec.map((c, n) => {
      const el = document.createElement(c.href ? "a" : "span");
      el.className = "cell" + (c.href ? " cell-link cell-" + c.k : "");
      if (c.href) { el.href = c.href; el.setAttribute("aria-label", c.label); } else el.setAttribute("aria-hidden", "true");
      const size = small ? c.s * .55 : c.s;
      el.style.cssText = `left:${c.x}%;top:${c.y}%;width:${size}px;height:${size}px;--d:${c.d};--i:${n};filter:${c.d < .5 ? `blur(${((.5 - c.d) * 6).toFixed(1)}px)` : "none"};z-index:${Math.round(c.d * 10)}`;
      const COL = { ls: "var(--ls-accent)", it: "var(--ai-accent)", tr: "var(--tr-accent)", gh: "var(--gh-accent)" };
      const fill = pride() ? prideFill.replaceAll("CID", "pc" + n) : `<circle cx="32" cy="32" r="32" style="fill:${COL[c.k] || "var(--brand-red)"}"/>`;
      el.innerHTML = `<span class="cell-in"><svg viewBox="0 0 64 64" aria-hidden="true">${fill}<g class="sym">${S[c.k]}</g></svg></span>` + (c.label ? `<span class="cell-lab">${c.label}</span>` : "");
      layer.appendChild(el);
      return { el, c, ph: Math.random() * Math.PI * 2, sp: .35 + Math.random() * .35 };
    });
    requestAnimationFrame(() => layer.classList.add("in"));
    if (!reduce) {
      let mx = 0, my = 0, cx = 0, cy = 0;
      addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
      let visible = true;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
      const t0 = performance.now();
      const tick = (now) => {
        if (visible) {
          const t = (now - t0) / 1000;
          cx += (mx - cx) * .06; cy += (my - cy) * .06;
          const sy = scrollY;
          items.forEach(({ el, c, ph, sp }) => {
            const fx = Math.sin(t * sp + ph) * 14 * c.d, fy = Math.cos(t * sp * .8 + ph) * 18 * c.d;
            const px = -cx * 60 * c.d, py = -cy * 40 * c.d - sy * (.15 + c.d * .35);
            const rot = Math.sin(t * sp * .6 + ph) * 8;
            el.style.transform = `translate3d(calc(-50% + ${(fx + px).toFixed(1)}px), calc(-50% + ${(fy + py).toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg)`;
          });
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
})();
