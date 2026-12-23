/* Hämosan – Interaktionen. Kein Framework, keine Abhängigkeiten. */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header: Hintergrund beim Scrollen, beim Runterscrollen ausblenden */
  const header = document.querySelector(".site-header");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 20);
      header.classList.toggle("is-hidden", y > 400 && y > lastY && !header.classList.contains("menu-open"));
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobiles Menü */
  const toggle = document.querySelector(".menu-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Schließen" : "Menü";
    });
  }

  /* Reveal-Animationen */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll(".reveal, .split").forEach((el) => io.observe(el));

  /* Medien: erst einblenden, wenn die Datei wirklich geladen ist (sonst bleibt der Platzhalter) */
  document.querySelectorAll(".media video").forEach((v) => {
    v.addEventListener("loadeddata", () => v.setAttribute("data-ok", ""), { once: true });
    if (v.readyState >= 2) v.setAttribute("data-ok", "");
  });
  document.querySelectorAll(".media img").forEach((img) => {
    const ok = () => img.setAttribute("data-ok", "");
    if (img.complete && img.naturalWidth) ok(); else img.addEventListener("load", ok, { once: true });
  });

  /* Startseite: Panel-Videos laufen bei Hover/Fokus */
  document.querySelectorAll(".panel").forEach((p) => {
    const v = p.querySelector("video");
    if (!v || reduce) return;
    const play = () => { v.play().catch(() => {}); };
    const stop = () => { v.pause(); };
    p.addEventListener("mouseenter", play); p.addEventListener("focus", play);
    p.addEventListener("mouseleave", stop); p.addEventListener("blur", stop);
  });

  /* Life Science: Reinraumplan – Zonen beim Scrollen aktivieren, Partikel nehmen ab */
  const steps = document.querySelectorAll(".cr-step");
  if (steps.length) {
    const zones = document.querySelectorAll(".cr-zone");
    const canvas = document.querySelector(".cr-plan canvas");
    const density = { out: 1, D: 0.55, C: 0.22, B: 0.06 };
    let level = "out";
    const stepIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const z = e.target.dataset.zone;
        level = z;
        steps.forEach((s) => s.classList.toggle("is-active", s === e.target));
        zones.forEach((zn) => zn.classList.toggle("is-active", zn.dataset.zone === z));
      });
    }, { threshold: 0.6 });
    steps.forEach((s) => stepIO.observe(s));

    if (canvas && !reduce) {
      const ctx = canvas.getContext("2d");
      let W, H, parts = [];
      const resize = () => {
        const r = canvas.getBoundingClientRect();
        W = canvas.width = r.width * devicePixelRatio;
        H = canvas.height = r.height * devicePixelRatio;
        parts = Array.from({ length: 260 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .6) * devicePixelRatio, v: Math.random() * .4 + .15, k: Math.random() }));
      };
      resize(); window.addEventListener("resize", resize);
      let shown = 1;
      const tick = () => {
        shown += ((density[level] ?? 1) - shown) * 0.04;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "rgba(15,97,104,.55)";
        parts.forEach((p) => {
          if (p.k > shown) return;
          p.y += p.v * devicePixelRatio; if (p.y > H) p.y = 0;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        requestAnimationFrame(tick);
      };
      tick();
    }
  }

  /* AI Studio: Netz aus Linien im Hero */
  const net = document.querySelector(".ai-hero canvas");
  if (net) {
    const ctx = net.getContext("2d");
    let W, H, pts = [], mouse = { x: -1e4, y: -1e4 };
    const resize = () => {
      W = net.width = net.offsetWidth * devicePixelRatio;
      H = net.height = net.offsetHeight * devicePixelRatio;
      const n = Math.min(110, Math.floor((W * H) / (devicePixelRatio * devicePixelRatio * 14000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
    };
    resize(); window.addEventListener("resize", resize);
    net.parentElement.addEventListener("pointermove", (e) => { const r = net.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) * devicePixelRatio, y: (e.clientY - r.top) * devicePixelRatio }; });
    const D = 150 * devicePixelRatio;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p) => {
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      });
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]; const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < D) {
            const near = dm < D * 1.6;
            ctx.strokeStyle = near ? `rgba(59,91,140,${(1 - d / D) * .6})` : `rgba(28,26,23,${(1 - d / D) * .1})`;
            ctx.lineWidth = devicePixelRatio * (near ? 1 : .7);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = dm < D * 1.6 ? "#3b5b8c" : "rgba(28,26,23,.25)";
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6 * devicePixelRatio, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    draw();
  }

  /* AI Studio: Pfad zeichnet sich beim Scrollen */
  const path = document.querySelector(".path");
  if (path) {
    const wire = path.querySelector(".wire");
    const nodes = path.querySelectorAll(".node");
    const len = wire.getTotalLength();
    wire.style.strokeDasharray = len; wire.style.strokeDashoffset = len;
    const upd = () => {
      const r = path.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.35)));
      wire.style.strokeDashoffset = len * (1 - t);
      nodes.forEach((n, i) => n.classList.toggle("on", t >= i / (nodes.length - 1) - 0.02));
    };
    window.addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* AI Studio: Tipp-Effekt */
  document.querySelectorAll("[data-type]").forEach((el) => {
    const words = el.dataset.type.split("|");
    if (reduce) { el.textContent = words[0]; return; }
    let w = 0, c = 0, del = false;
    const step = () => {
      const word = words[w];
      el.textContent = word.slice(0, c);
      if (!del && c < word.length) { c++; setTimeout(step, 70); }
      else if (!del) { del = true; setTimeout(step, 1800); }
      else if (c > 0) { c--; setTimeout(step, 35); }
      else { del = false; w = (w + 1) % words.length; setTimeout(step, 300); }
    };
    step();
  });

  /* Training: Terminfilter */
  const filters = document.querySelectorAll(".filters button");
  filters.forEach((b) => b.addEventListener("click", () => {
    filters.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.filter;
    document.querySelectorAll(".dates li").forEach((li) => { li.hidden = f !== "all" && !li.dataset.tags.includes(f); });
  }));
})();

/* Logo-Varianten: neu (C3), alt (bisheriges Logo), pride (C3 in Regenbogenfarben), altpride (altes Logo in Regenbogenfarben).
   Im Juni ist "pride" der Standard. Umschalter unten links, die Wahl wird gemerkt. */
(() => {
  const cols = ["#E40303", "#FF8C00", "#FFED00", "#008026", "#004DFF", "#750787"];
  const ns = "http://www.w3.org/2000/svg";
  const logos = [...document.querySelectorAll(".logo")].filter(l => l.querySelector("svg.c3"));
  const orig = logos.map(l => l.innerHTML);
  const pride = () => {
    document.querySelectorAll("svg.c3 circle.disc, svg.a1 circle[r='37']").forEach((disc, n) => {
      const svg = disc.ownerSVGElement, id = "pride-" + n;
      const cx = +disc.getAttribute("cx"), cy = +disc.getAttribute("cy"), r = +disc.getAttribute("r"), h = (2 * r) / 6;
      const clip = document.createElementNS(ns, "clipPath"); clip.id = id;
      const c = document.createElementNS(ns, "circle"); c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", r); clip.appendChild(c);
      const g = document.createElementNS(ns, "g"); g.setAttribute("clip-path", `url(#${id})`);
      cols.forEach((col, i) => { const rc = document.createElementNS(ns, "rect"); rc.setAttribute("x", cx - r); rc.setAttribute("y", cy - r + i * h); rc.setAttribute("width", 2 * r); rc.setAttribute("height", h + 0.4); rc.setAttribute("fill", col); g.appendChild(rc); });
      svg.insertBefore(clip, disc); svg.insertBefore(g, disc); disc.remove();
    });
  };
  const old = (pr) => logos.forEach(l => {
    const lab = l.querySelector("svg .lab")?.textContent || "";
    const dark = !!l.closest(".site-footer");
    l.innerHTML = `<img class="logo-old" src="assets/media/${dark ? "logo-alt-weiss" : "logo-alt"}${pr ? "-pride" : ""}.png" alt="Hämosan">` + (lab ? `<span class="logo-old-lab">${lab}</span>` : "");
  });
  const apply = mode => {
    logos.forEach((l, i) => { l.innerHTML = orig[i]; });
    document.documentElement.classList.remove("pride", "logo-alt");
    if (mode === "alt" || mode === "altpride") { old(mode === "altpride"); document.documentElement.classList.add("logo-alt"); }
    if (mode === "altpride") document.documentElement.classList.add("pride");
    if (mode === "pride") { pride(); document.documentElement.classList.add("pride"); }
    document.querySelectorAll(".logo-switch .lsw-pride").forEach(b => b.setAttribute("aria-pressed", String(mode === "altpride" || mode === "pride")));
  };
  /* Nur noch ein Umschalter: altes Logo mit oder ohne Pride-Farben. */
  const q = new URLSearchParams(location.search).get("pride");
  let saved = null; try { saved = localStorage.getItem("hm-logo-v2"); } catch (e) {}
  if (saved === "pride") saved = "altpride"; else if (saved && saved !== "altpride") saved = "alt";
  const start = q === "1" ? "altpride" : q === "0" ? "alt" : saved || (new Date().getMonth() === 5 ? "altpride" : "alt");
  if (logos.length && !document.body.classList.contains("no-logo-switch")) {
    const box = document.createElement("div");
    box.className = "logo-switch";
    box.innerHTML = `<button type="button" class="lsw-pride" aria-pressed="false"><i aria-hidden="true"></i>Pride</button>`;
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const m = b.getAttribute("aria-pressed") === "true" ? "alt" : "altpride"; try { localStorage.setItem("hm-logo-v2", m); } catch (err) {}
      /* Ganze Seite neu laden, damit auch Hero-Bubbles und Scroll-Guide umschalten. ?pride= würde die Wahl überstimmen, daher entfernen. */
      const u = new URL(location.href); u.searchParams.delete("pride"); location.replace(u.toString()); });
    document.body.appendChild(box);
  }
  apply(start);
})();
