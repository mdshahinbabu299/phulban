"use strict";

/* ============================================================
   PHULBAN — ambient petals, mouse parallax, scroll bloom.
   ============================================================ */

/* ---------------- Falling petals canvas ---------------- */
(function () {
  const canvas = document.getElementById("petals");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const COLORS = ["#ff4d6d", "#ff758f", "#ffb3c6", "#c9184a", "#ffd166"];
  let W, H;
  const petals = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function spawn(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -24,
      r: 4 + Math.random() * 6,
      vy: 0.35 + Math.random() * 0.85,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02,
      swayA: 0.6 + Math.random() * 1.3,
      swayS: 0.003 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: 0.3 + Math.random() * 0.4,
    };
  }

  const N = window.innerWidth < 640 ? 14 : 24;
  for (let i = 0; i < N; i++) petals.push(spawn(true));

  function drawPetal(p, t) {
    const sway = Math.sin(t * p.swayS + p.phase) * p.swayA;
    ctx.save();
    ctx.translate(p.x + sway, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r, -p.r * 0.4, p.r * 0.8, p.r * 0.7, 0, p.r);
    ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.7, -p.r, -p.r * 0.4, 0, -p.r);
    ctx.fill();
    ctx.restore();
  }

  function loop(t) {
    ctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.y += p.vy;
      p.rot += p.vr;
      drawPetal(p, t);
      if (p.y > H + 30) Object.assign(p, spawn(false));
    }
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(loop);
})();

/* ---------------- Hero mouse parallax ---------------- */
(function () {
  const stage = document.querySelector(".hero-stage");
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let tx = 0, ty = 0, x = 0, y = 0;
  window.addEventListener("mousemove", (e) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 22;
    ty = (e.clientY / window.innerHeight - 0.5) * 14;
  });
  (function tick() {
    x += (tx - x) * 0.06;
    y += (ty - y) * 0.06;
    stage.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    requestAnimationFrame(tick);
  })();
})();

/* ---------------- Scroll bloom ---------------- */
(function () {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("bloomed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll(".flower-section, .flower-stage").forEach((t) => {
    observer.observe(t);
  });

  // hero blooms shortly after load
  setTimeout(() => {
    const hero = document.querySelector(".hero-stage");
    if (hero) hero.classList.add("bloomed");
  }, 400);
})();
