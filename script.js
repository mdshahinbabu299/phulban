"use strict";

/* ============================================================
   ফুলবাগান — Phulban Night Garden
   Calm vanilla JS: fireflies, reveals, parallax, overlay,
   breathing session, ambient audio. No dependencies.
   ============================================================ */

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Flower data ---------------- */
const FLOWERS = [
  {
    bn: "গোলাপ", en: "Rose",
    lang: "ভালোবাসা",
    poem: "কাঁটা থাকলেও এর গল্প নরম —<br />ভালোবাসা কখনো নিরীহ হয় না।",
  },
  {
    bn: "পদ্ম", en: "Lotus",
    lang: "পবিত্রতা",
    poem: "কাদা থেকে জন্মায় যে আলো,<br />তার নামই পদ্ম।",
  },
  {
    bn: "গন্ধরাজ", en: "Night Jasmine",
    lang: "বিশুদ্ধ ভালোবাসা",
    poem: "সন্ধ্যা নামলেই ডেকে যায় সে —<br />মিষ্টি, ছোট্ট, সাদা ডাকে।",
  },
  {
    bn: "শিউলি", en: "Shiuli",
    lang: "প্রথম প্রেম",
    poem: "ভোরের আলো নামার আগেই ঘাসে নেমে আসে —<br />শিউলি, শরতের প্রথম চিঠি।",
  },
  {
    bn: "সূর্যমুখী", en: "Sunflower",
    lang: "ভরসা",
    poem: "রাত যত গভীর, তার মুখ তত উঁচু —<br />সে জানে, ভোর আসবেই।",
  },
  {
    bn: "রজনীগন্ধা", en: "Tuberose",
    lang: "মধুর সুবাস",
    poem: "রাত যত গহন, সুবাস তত গভীর —<br />রজনীগন্ধা শুধু রাতেই পুরো হয়।",
  },
];

/* Photo credits — replace with real photo credits after swapping placeholders */
const CREDITS = [
  "গোলাপ · Rose — placeholder art (replace with Unsplash/Pexels photo credit)",
  "পদ্ম · Lotus — placeholder art (replace with Unsplash/Pexels photo credit)",
  "গন্ধরাজ · Night Jasmine — placeholder art (replace with Unsplash/Pexels photo credit)",
  "শিউলি · Shiuli — placeholder art (replace with Unsplash/Pexels photo credit)",
  "সূর্যমুখী · Sunflower — placeholder art (replace with Unsplash/Pexels photo credit)",
  "রজনীগন্ধা · Tuberose — placeholder art (replace with Unsplash/Pexels photo credit)",
  "Ambient audio — procedural rain-noise placeholder (see README for CC0 sources)",
];

(function renderCredits() {
  const footer = document.getElementById("credits");
  if (!footer) return;
  footer.innerHTML =
    "<p><b>ছবি ও শব্দের কৃতজ্ঞতা — Credits</b></p>" +
    CREDITS.map((c) => `<p>${c}</p>`).join("");
})();

/* ---------------- Intro flower petals ---------------- */
(function buildIntroFlower() {
  const g = document.getElementById("introPetals");
  if (!g) return;
  const NS = "http://www.w3.org/2000/svg";
  const layers = [
    { n: 8, scale: 1.0, off: 0, d: 0 },
    { n: 7, scale: 0.68, off: 26, d: 350 },
    { n: 6, scale: 0.44, off: 10, d: 700 },
  ];
  layers.forEach((L) => {
    for (let i = 0; i < L.n; i++) {
      const p = document.createElementNS(NS, "path");
      const a = (i * 360) / L.n + L.off;
      p.setAttribute(
        "d",
        "M0,-2 C-20,-14 -24,-52 -12,-68 C-6,-76 6,-76 12,-68 C24,-52 20,-14 0,-2 Z"
      );
      p.setAttribute("transform", `rotate(${a}) scale(${L.scale})`);
      p.setAttribute("fill", "rgba(191,232,216,0.10)");
      p.setAttribute("stroke", "rgba(191,232,216,0.35)");
      p.setAttribute("stroke-width", "0.8");
      p.setAttribute("class", "ip");
      p.style.transitionDelay = `${L.d + i * 60}ms`;
      g.appendChild(p);
    }
  });
})();

(function introSequence() {
  const intro = document.getElementById("intro");
  const flower = document.getElementById("introFlower");
  const btn = document.getElementById("enterBtn");
  if (!intro || !flower || !btn) return;
  requestAnimationFrame(() => {
    intro.classList.add("lit");
    btn.classList.add("visible");
  });
})();

/* ---------------- Audio ---------------- */
const Sound = (() => {
  const audio = document.getElementById("ambient");
  const icon = document.getElementById("soundIcon");
  const toggle = document.getElementById("soundToggle");
  const TARGET = 0.25;
  let on = false;
  let fadeTimer = null;

  try {
    on = localStorage.getItem("phulban-sound") === "on";
  } catch {}

  function applyIcon() {
    icon.textContent = on ? "🔊" : "🔇";
    toggle.setAttribute("aria-pressed", String(on));
  }

  function fade(to, cb) {
    if (fadeTimer) clearInterval(fadeTimer);
    const steps = 40; // ~2s at 50ms
    let i = 0;
    const from = audio.volume;
    fadeTimer = setInterval(() => {
      i++;
      audio.volume = Math.min(from + ((to - from) * i) / steps, 1);
      if (i >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (cb) cb();
      }
    }, 50);
  }

  function stop() {
    fade(0, () => {
      audio.pause();
    });
  }

  function start() {
    const p = audio.play();
    if (p && p.catch) p.catch(() => {}); // tolerate missing file gracefully
    fade(TARGET);
  }

  toggle.addEventListener("click", () => {
    on = !on;
    try {
      localStorage.setItem("phulban-sound", on ? "on" : "off");
    } catch {}
    applyIcon();
    if (on) start();
    else if (!audio.paused) stop();
  });

  applyIcon();
  audio.volume = 0;

  return {
    startIfOn: () => {
      if (on) start();
    },
  };
})();

/* ---------------- Enter button ---------------- */
(function enterGarden() {
  const btn = document.getElementById("enterBtn");
  btn.addEventListener("click", () => {
    Sound.startIfOn();
    const garden = document.getElementById("garden");
    garden.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
  });
})();

/* ---------------- Fireflies (max 25) ---------------- */
(function fireflies() {
  const canvas = document.getElementById("fireflies");
  if (!canvas || REDUCED) return;
  const ctx = canvas.getContext("2d");
  let W, H;
  const N = Math.min(25, window.innerWidth < 600 ? 14 : 25);
  const flies = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  for (let i = 0; i < N; i++) {
    flies.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.12,
      r: 1 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.7,
    });
  }

  let raf = null;
  function loop(t) {
    ctx.clearRect(0, 0, W, H);
    for (const f of flies) {
      f.x += f.vx;
      f.y += f.vy;
      if (f.x < -10) f.x = W + 10;
      if (f.x > W + 10) f.x = -10;
      if (f.y < -10) f.y = H + 10;
      if (f.y > H + 10) f.y = -10;
      const a = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.001 * f.speed + f.phase));
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(216,239,230,${a.toFixed(3)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(loop);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    } else if (raf === null) {
      raf = requestAnimationFrame(loop);
    }
  });
})();

/* ---------------- Scroll reveals ---------------- */
(function reveals() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("shown");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.18 }
  );
  document.querySelectorAll(".reveal, .ending").forEach((t) => io.observe(t));
})();

/* ---------------- Gentle parallax on flower images ---------------- */
(function parallax() {
  if (REDUCED) return;
  const imgs = [...document.querySelectorAll(".flower-btn")];
  if (!imgs.length) return;
  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    for (const el of imgs) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue; // skip off-screen
      const mid = r.top + r.height / 2 - vh / 2;
      const y = -(mid / vh) * 18; // max ±9px, very gentle
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
})();

/* ---------------- Flower detail overlay ---------------- */
(function overlay() {
  const ov = document.getElementById("overlay");
  const img = document.getElementById("ovImg");
  const name = document.getElementById("ovName");
  const en = document.getElementById("ovEn");
  const lang = document.getElementById("ovLang");
  const poem = document.getElementById("ovPoem");
  const closeBtn = document.getElementById("overlayClose");
  let lastFocus = null;

  function open(i, opener, imgSrc) {
    const f = FLOWERS[i];
    name.textContent = f.bn;
    en.textContent = f.en;
    lang.innerHTML = `ফুলের ভাষা — <b>${f.lang}</b>`;
    poem.innerHTML = f.poem;
    img.src = imgSrc.replace("-800.svg", "-1600.svg");
    img.alt = `${f.bn} (${f.en}) ফুলের বড় ছবি`;
    lastFocus = opener;
    ov.hidden = false;
    requestAnimationFrame(() => {
      ov.classList.add("open");
      closeBtn.focus();
    });
    document.body.style.overflow = "hidden";
  }

  function close() {
    ov.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
    setTimeout(() => {
      ov.hidden = true;
    }, 500);
  }

  document.querySelectorAll(".flower-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.flower);
      const imgEl = btn.querySelector("img");
      open(i, btn, imgEl ? imgEl.currentSrc || imgEl.src : "");
    });
  });

  closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (ov.hidden) return;
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key === "Tab") {
      // focus trap: keep Tab inside the overlay card
      const focusables = ov.querySelectorAll("button, [href]");
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // swipe down to close (touch)
  let startY = null;
  ov.addEventListener(
    "touchstart",
    (e) => {
      startY = e.touches[0].clientY;
    },
    { passive: true }
  );
  ov.addEventListener(
    "touchmove",
    (e) => {
      if (startY === null) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 90) {
        close();
        startY = null;
      }
    },
    { passive: true }
  );
  ov.addEventListener("touchend", () => {
    startY = null;
  });
})();

/* ---------------- Breathing session ---------------- */
(function breathing() {
  const circle = document.getElementById("breathCircle");
  const label = document.getElementById("breathLabel");
  const btn = document.getElementById("breathBtn");
  const timer = document.getElementById("breathTimer");
  if (!circle || !btn) return;

  let running = false;
  let startTs = 0;
  let raf = null;

  const bnDigits = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

  function tick() {
    const elapsed = (performance.now() - startTs) / 1000;
    const secs = Math.floor(elapsed);
    const phase = Math.floor(elapsed / 4) % 2;
    label.textContent = phase === 0 ? "শ্বাস নাও" : "ছাড়ো";

    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    let text = `${bnDigits(mins)} মিনিট ${bnDigits(rem)} সেকেন্ড`;
    if (secs >= 60) text += " · চমৎকার! চাইলে থামতে পারো";
    timer.textContent = text;

    if (running) raf = requestAnimationFrame(tick);
  }

  btn.addEventListener("click", () => {
    running = !running;
    if (running) {
      startTs = performance.now();
      btn.textContent = "থামো";
      circle.classList.add("running");
      if (!REDUCED) label.textContent = "শ্বাস নাও";
      else timer.textContent = "ধীরে শ্বাস নাও…";
      raf = requestAnimationFrame(tick);
    } else {
      btn.textContent = "শুরু করো";
      label.textContent = "শুরু করো";
      circle.classList.remove("running");
      timer.textContent = "";
      if (raf) cancelAnimationFrame(raf);
    }
  });

  // pause label updates when section is off-screen (cheap; the CSS animation
  // is paused too via animation-play-state)
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!running) return;
      circle.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
    },
    { threshold: 0.1 }
  );
  io.observe(document.getElementById("breathing"));
})();
