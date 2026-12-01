(() => {
  "use strict";

  const PALETTE = {
    cyan: "#009CDE",
    orange: "#FF6900",
    crimson: "#E0004D",
    navy: "#1D1F2A",
    white: "#F7F8FC",
  };

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // =========================================================
  // 1. Wordmark exact equal-width fitter
  //    Locks line 1 ("11328") and line 2 ("HELLCATS 天劫悍猫")
  //    to the exact same visual width at every viewport size.
  // =========================================================
  const wordmarkEl = document.getElementById("wordmark");
  const line1El = document.getElementById("wm-line-1");
  const line2El = document.getElementById("wm-line-2");

  function fitWordmark() {
    if (!wordmarkEl || !line1El || !line2El) return;
    const targetWidth = wordmarkEl.clientWidth;
    if (targetWidth <= 0) return;

    const refSize = 100;
    line1El.style.fontSize = `${refSize}px`;
    line2El.style.fontSize = `${refSize}px`;

    const w1 = line1El.getBoundingClientRect().width;
    const w2 = line2El.getBoundingClientRect().width;

    if (w1 > 0 && w2 > 0) {
      line1El.style.fontSize = `${(targetWidth / w1) * refSize}px`;
      line2El.style.fontSize = `${(targetWidth / w2) * refSize}px`;
    }
  }

  fitWordmark();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitWordmark);
  }
  const ro = new ResizeObserver(fitWordmark);
  if (wordmarkEl) ro.observe(wordmarkEl);

  // =========================================================
  // 2. Mascot subtle eye-tracking & natural blinking
  //    (Exact logo eye size & color, non-clickable)
  // =========================================================
  const mascotEl = document.getElementById("mascot");
  const pupilLeft = document.getElementById("pupil-left");
  const pupilRight = document.getElementById("pupil-right");

  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  function updatePupils() {
    if (!mascotEl || !pupilLeft || !pupilRight || prefersReducedMotion) return;
    const rect = mascotEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = mouse.x - cx;
    const dy = mouse.y - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(Math.hypot(dx, dy) / 300, 1);
    const maxOffset = 14; // Subtle natural glance inside the exact logo ring
    const ox = Math.cos(angle) * maxOffset * dist;
    const oy = Math.sin(angle) * maxOffset * dist;
    const transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    pupilLeft.style.transform = transform;
    pupilRight.style.transform = transform;
  }

  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    updatePupils();
  });

  if (!prefersReducedMotion && mascotEl) {
    const scheduleBlink = () => {
      const wait = 3400 + Math.random() * 5200;
      setTimeout(() => {
        mascotEl.classList.add("blink");
        setTimeout(() => mascotEl.classList.remove("blink"), 130);
        scheduleBlink();
      }, wait);
    };
    scheduleBlink();
  }

  // =========================================================
  // 3. Copy email button
  // =========================================================
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("contact@team11328.com");
        copyBtn.classList.add("copied");
        setTimeout(() => copyBtn.classList.remove("copied"), 1800);
      } catch {
        // Clipboard API unavailable
      }
    });
  }

  // =========================================================
  // 4. Meteor Shower & Transition Spark Canvas
  //    (Runs continuously once the intro -> poster transition completes)
  // =========================================================
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const METEOR_COLORS = [
    PALETTE.white,
    PALETTE.white,
    PALETTE.navy,
    PALETTE.orange,
    PALETTE.crimson,
    PALETTE.cyan,
  ];
  const sparks = [];
  const rings = [];
  const meteors = [];
  let meteorShowerActive = false;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnBurst(x, y, count = 24) {
    const burstColors = [PALETTE.cyan, PALETTE.orange, PALETTE.crimson, PALETTE.white];
    rings.push({
      x,
      y,
      r: 10,
      maxR: Math.min(width, height) * 0.42,
      color: PALETTE.white,
      alpha: 0.75,
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 3 + Math.random() * 6.5;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 5,
        rot: angle,
        kind: i % 2 === 0 ? "bolt" : "dot",
        color: burstColors[i % burstColors.length],
        life: 1,
        decay: 0.018 + Math.random() * 0.016,
      });
    }
  }

  function spawnMeteor(fromTop = Math.random() < 0.65) {
    const startX = fromTop ? Math.random() * width * 1.05 : -40;
    const startY = fromTop ? -30 : Math.random() * height * 0.65;
    const speed = 7.5 + Math.random() * 5.5;
    // Diagonal angle aligned with the kinetic poster energy
    const angle = 0.48 + (Math.random() - 0.5) * 0.14;
    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      tail: 10 + Math.random() * 8,
      thickness: 1.8 + Math.random() * 1.4,
      color: METEOR_COLORS[Math.floor(Math.random() * METEOR_COLORS.length)],
      life: 1,
    });
  }

  function spawnMeteorWave(n = 7) {
    for (let i = 0; i < n; i++) {
      setTimeout(() => spawnMeteor(i % 2 === 0), i * 115);
    }
  }

  let nextMeteorAt = 0;
  let rafId = null;

  function tick(now) {
    if (!ctx) return;
    if (document.hidden) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);

    // Continuous meteor shower once intro finishes
    if (meteorShowerActive && !prefersReducedMotion && now >= nextMeteorAt) {
      spawnMeteor();
      // Occasional paired meteor for a livelier shower
      if (Math.random() < 0.35) {
        setTimeout(() => spawnMeteor(), 140);
      }
      nextMeteorAt = now + 520 + Math.random() * 780;
    }

    // Expanding shockwave rings (during intro -> poster transition)
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += (r.maxR - r.r) * 0.12;
      r.alpha *= 0.91;
      if (r.alpha < 0.02) {
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Transition sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= p.decay;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      if (p.kind === "bolt") {
        ctx.fillRect(-p.size, -1.3, p.size * 2, 2.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Continuous meteors
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.0085;
      if (m.life <= 0 || m.x > width + 180 || m.y > height + 180) {
        meteors.splice(i, 1);
        continue;
      }
      ctx.save();
      const grad = ctx.createLinearGradient(
        m.x,
        m.y,
        m.x - m.vx * m.tail,
        m.y - m.vy * m.tail
      );
      grad.addColorStop(0, m.color);
      grad.addColorStop(1, "transparent");
      ctx.strokeStyle = grad;
      ctx.globalAlpha = Math.min(m.life, 0.72);
      ctx.lineWidth = m.thickness;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * m.tail, m.y - m.vy * m.tail);
      ctx.stroke();

      ctx.fillStyle = PALETTE.white;
      ctx.globalAlpha = Math.min(m.life, 0.85);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.thickness * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && rafId === null) {
        nextMeteorAt = performance.now() + 300;
        rafId = requestAnimationFrame(tick);
      }
    });
    rafId = requestAnimationFrame(tick);
  }

  // =========================================================
  // 5. Random Bottom-Right Cat Doodle with Stroke Draw-In
  // =========================================================
  const DOODLE_FILES = [
    "./assets/svg/doodle-1.svg",
    "./assets/svg/doodle-2.svg",
    "./assets/svg/doodle-3.svg",
  ];

  // Inline fallback so stroke draw-in also works when opened via file://
  const DOODLE_FALLBACKS = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M 46 56 Q 71 45 94 34"/><path d="M 39 63 Q 49 65 58 61 Q 77 52 94 44"/><path d="M 114 25 L 134 16 L 138 20 L 120 33"/><path d="M 92 64 Q 98 46 97 30 Q 99 22 108 24 Q 124 39 131 66 L 132 76"/><path d="M 62 78 Q 76 66 94 64"/><path d="M 104 63 L 106 62" stroke-width="5.5"/><path d="M 101 78 L 111 71 L 116 80"/><path d="M 117 67 Q 130 78 134 94"/><path d="M 62 84 Q 54 80 48 83 L 54 94"/><path d="M 55 95 Q 57 107 64 114 Q 65 129 77 134 Q 92 135 104 132 L 108 129"/><path d="M 73 114 L 85 117" stroke-width="6"/><path d="M 83 121 L 83.2 121.2" stroke-width="9.5"/><path d="M 102 113 L 113 108" stroke-width="6"/><path d="M 105 117 L 105.2 117.2" stroke-width="9.5"/><path d="M 140 103 L 148 124 Q 164 130 168 148 Q 172 152 178 152 Q 165 159 152 161 L 150 154 Q 141 162 128 163"/><path d="M 92 147 L 103 166 Q 100 173 112 174 Q 124 173 129 167 L 122 161 L 114 141"/><path d="M 77 136 Q 74 146 75 155 Q 66 167 62 177 Q 56 182 63 184 Q 76 182 85 178 L 99 176"/><path d="M 74 155 Q 63 151 54 140 Q 43 137 42 147 Q 45 158 68 160"/><path d="M 30 97 L 31 102" stroke-width="5.5"/><path d="M 35 112 L 35 116" stroke-width="5.5"/><path d="M 24 109 L 28 108" stroke-width="5.5"/><path d="M 37 105 L 42 104" stroke-width="5.5"/><path d="M 149 49 L 150 54" stroke-width="5.5"/><path d="M 154 63 L 155 68" stroke-width="5.5"/><path d="M 142 60 L 147 59" stroke-width="5.5"/><path d="M 155 57 L 160 55" stroke-width="5.5"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"><path d="M 30 134 Q 25 119 24 106 Q 36 102 54 111 Q 68 100 86 100 Q 95 79 103 73 Q 112 73 122 96"/><path d="M 28 145 L 32 144"/><path d="M 31 152 Q 33 158 32 161 Q 22 169 26 175 Q 52 178 90 174 Q 106 171 117 164"/><path d="M 48 163 L 63 155"/><path d="M 93 143 Q 103 141 112 142"/><path d="M 128 104 L 132 103"/><path d="M 134 113 Q 140 121 142 131"/><path d="M 136 140 C 145 140 149 147 148 156 C 147 164 139 167 131 165 C 123 163 121 154 124 147 C 126 142 131 140 136 140"/><path d="M 146 115 Q 167 124 172 144 Q 174 158 158 163"/><path d="M 159 121 Q 164 104 174 103 Q 182 106 180 114 Q 172 119 166 124"/><path d="M 125 47 L 140 44 L 130 62 L 144 59"/><path d="M 153 24 L 162 22 L 154 36 L 165 33"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M 20 116 Q 27 94 36 83 L 38 56 L 59 66 L 88 59 L 97 38 L 113 58 Q 129 64 142 74"/><path d="M 25 126 L 23 138"/><path d="M 137 86 L 148 91"/><path d="M 56 108 L 67 104"/><path d="M 93 96 L 105 92"/><path d="M 72 113 Q 77 115 80 108 Q 86 113 90 107"/><path d="M 41 125 L 62 118 L 72 168 L 48 177 L 46 167"/><path d="M 36 135 L 39 144"/><path d="M 45 143 C 53 142 57 149 56 157 C 55 164 47 167 40 165 C 34 162 34 152 38 146 C 40 144 42 143 45 143"/><path d="M 71 156 Q 88 163 106 162"/><path d="M 113 143 Q 103 150 107 160 Q 116 168 132 165 Q 142 160 133 151"/><path d="M 121 110 Q 141 103 156 101 Q 164 107 161 119 Q 154 128 134 127"/><path d="M 162 120 Q 168 127 170 132 Q 182 135 181 144 Q 173 154 142 157"/><path d="M 125 18 L 126 24" stroke-width="5.5"/><path d="M 128 36 L 129 42" stroke-width="5.5"/><path d="M 116 31 L 122 30" stroke-width="5.5"/><path d="M 133 29 L 138 28" stroke-width="5.5"/></svg>`,
  ];

  async function drawRandomCornerDoodle() {
    const container = document.getElementById("corner-doodle");
    if (!container) return;

    const idx = Math.floor(Math.random() * DOODLE_FILES.length);
    let svgText = "";

    try {
      const res = await fetch(DOODLE_FILES[idx]);
      if (!res.ok) throw new Error("fetch failed");
      svgText = await res.text();
    } catch {
      svgText = DOODLE_FALLBACKS[idx];
    }

    container.innerHTML = svgText;
    const svg = container.querySelector("svg");
    if (!svg) return;

    const paths = Array.from(svg.querySelectorAll("path, line, polyline, circle"));
    if (prefersReducedMotion) {
      container.classList.add("drawing");
      return;
    }

    // Animate each stroke sequentially like a marker pen via Web Animations API
    // (immune to CSS transition batching on freshly-inserted SVG nodes)
    container.classList.add("drawing");
    let delayMs = 0;

    paths.forEach((el) => {
      if (typeof el.getTotalLength === "function") {
        const len = Math.max(el.getTotalLength(), 1);
        const dash = len + 2;
        el.style.strokeDasharray = `${dash}`;
        el.style.strokeDashoffset = `${dash}`;

        const durMs = Math.round(Math.min(420, Math.max(110, len * 2.2)));
        if (typeof el.animate === "function") {
          el.animate(
            [
              { strokeDashoffset: dash, opacity: 0 },
              { strokeDashoffset: dash, opacity: 1, offset: 0.02 },
              { strokeDashoffset: 0, opacity: 1 },
            ],
            {
              duration: durMs,
              delay: delayMs,
              easing: "cubic-bezier(0.32, 0, 0.22, 1)",
              fill: "both",
            }
          );
        } else {
          el.style.strokeDashoffset = "0";
        }
        delayMs += Math.round(durMs * 0.62);
      }
    });
  }

  // =========================================================
  // 6. Choreographed Intro Sequence
  //    Blackout -> Orbital Kinetic Reveal -> Automatic Poster Mode
  //    -> Continuous Meteor Shower + Random Corner Doodle Draw-In
  // =========================================================
  function triggerZap() {
    if (!wordmarkEl) return;
    wordmarkEl.classList.remove("zap");
    void wordmarkEl.offsetWidth;
    wordmarkEl.classList.add("zap");
  }

  function startIntroSequence() {
    if (prefersReducedMotion) {
      document.body.classList.remove("phase-blackout");
      document.body.classList.add("poster-mode");
      drawRandomCornerDoodle();
      return;
    }

    // Step 1: Drop blackout curtain & launch orbital kinetic reveal
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.body.classList.remove("phase-blackout");
        document.body.classList.add("phase-orbital");
      }, 90);
    });

    // Step 2: Automatically snap into Poster Mode after orbital reveal lands
    setTimeout(() => {
      triggerZap();
      document.body.classList.add("poster-mode");
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.48, 28);
      spawnMeteorWave(8);
    }, 1700);

    // Step 3: Start continuous ambient meteor shower & draw corner cat doodle
    setTimeout(() => {
      meteorShowerActive = true;
      nextMeteorAt = performance.now() + 400;
      drawRandomCornerDoodle();
    }, 2350);
  }

  // Wait briefly for the tiny preloaded WOFF2 wordmark fonts so fitWordmark()
  // locks widths cleanly before the blackout curtain lifts (max 350ms wait).
  const fontsReady =
    document.fonts && document.fonts.ready
      ? Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 350)),
        ])
      : Promise.resolve();

  fontsReady.then(() => {
    fitWordmark();
    startIntroSequence();
  });

  // =========================================================
  // 7. DevTools Console Easter Egg
  // =========================================================
  console.log(
    "%c  11328  %c HELLCATS 天劫悍猫 ",
    "background:#009CDE;color:#1D1F2A;font-weight:900;font-size:16px;padding:4px 8px;border-radius:4px 0 0 4px;",
    "background:#E0004D;color:#FFFFFF;font-weight:700;font-size:16px;padding:4px 8px;border-radius:0 4px 4px 0;"
  );
  console.log(
    "%cLooking under the hood? Say hi at contact@team11328.com ⚡",
    "color:#FF6900;font-size:12px;"
  );
})();
