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

    // Measure each line at a clean reference font size, then scale precisely
    const refSize = 100;
    line1El.style.fontSize = `${refSize}px`;
    line2El.style.fontSize = `${refSize}px`;

    const w1 = line1El.getBoundingClientRect().width;
    const w2 = line2El.getBoundingClientRect().width;

    if (w1 > 0 && w2 > 0) {
      const size1 = (targetWidth / w1) * refSize;
      const size2 = (targetWidth / w2) * refSize;
      line1El.style.fontSize = `${size1}px`;
      line2El.style.fontSize = `${size2}px`;
    }
  }

  fitWordmark();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitWordmark);
  }
  const ro = new ResizeObserver(fitWordmark);
  if (wordmarkEl) ro.observe(wordmarkEl);

  // =========================================================
  // 2. Mascot eye-tracking, blinking & click easter eggs
  // =========================================================
  const mascotBtn = document.getElementById("mascot-btn");
  const mascotSpeech = document.getElementById("mascot-speech");
  const pupilLeft = document.getElementById("pupil-left");
  const pupilRight = document.getElementById("pupil-right");
  const modeToggle = document.getElementById("mode-toggle");
  const modeLabel = document.getElementById("mode-label");

  const QUIPS = [
    "MEOW // 11328",
    "⚡ MORE THAN ROBOTS",
    "POSTER OVERDRIVE!",
    "GRACIOUS MEOWFESSIONALISM",
    "ORBITAL SYSTEMS ONLINE",
    "SHENZHEN → THE WORLD",
  ];

  let mascotClicks = 0;
  let speechTimer = null;
  let isPosterMode = false;

  function showSpeech(text, duration = 1800) {
    if (!mascotSpeech) return;
    mascotSpeech.textContent = text;
    mascotSpeech.classList.add("visible");
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      mascotSpeech.classList.remove("visible");
    }, duration);
  }

  function triggerZap() {
    if (!wordmarkEl) return;
    wordmarkEl.classList.remove("zap");
    void wordmarkEl.offsetWidth;
    wordmarkEl.classList.add("zap");
  }

  function setPosterMode(next, announce = true) {
    isPosterMode = next;
    document.body.classList.toggle("poster-mode", isPosterMode);
    if (modeToggle) {
      modeToggle.setAttribute("aria-pressed", String(isPosterMode));
    }
    if (modeLabel) {
      modeLabel.textContent = isPosterMode ? "POSTER" : "ORBITAL";
    }
    triggerZap();
    if (announce) {
      showSpeech(isPosterMode ? "⚡ POSTER OVERDRIVE!" : "ORBITAL MODE", 1900);
    }
    // Launch a celebratory burst of sparks from the center
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 26);
  }

  if (modeToggle) {
    modeToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setPosterMode(!isPosterMode);
    });
  }

  if (mascotBtn) {
    mascotBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      mascotClicks += 1;

      mascotBtn.classList.remove("boing");
      void mascotBtn.offsetWidth;
      mascotBtn.classList.add("boing");

      const rect = mascotBtn.getBoundingClientRect();
      spawnBurst(
        rect.left + rect.width * 0.56,
        rect.top + rect.height * 0.22,
        16
      );

      if (mascotClicks % 3 === 0) {
        setPosterMode(!isPosterMode);
      } else {
        const quip = QUIPS[(mascotClicks - 1) % QUIPS.length];
        showSpeech(quip);
      }
    });
  }

  // Smooth cursor-tracking pupils
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };

  function updatePupils() {
    if (!mascotBtn || !pupilLeft || !pupilRight || prefersReducedMotion) return;
    const rect = mascotBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = mouse.x - cx;
    const dy = mouse.y - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(Math.hypot(dx, dy) / 260, 1);
    const maxOffset = 22; // viewBox units inside the 1186x1186 SVG
    const ox = Math.cos(angle) * maxOffset * dist;
    const oy = Math.sin(angle) * maxOffset * dist;
    const transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    pupilLeft.style.transform = transform;
    pupilRight.style.transform = transform;
  }

  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
    updatePupils();
  });

  // Occasional natural blink
  if (!prefersReducedMotion && mascotBtn) {
    const scheduleBlink = () => {
      const wait = 3200 + Math.random() * 4800;
      setTimeout(() => {
        mascotBtn.classList.add("blink");
        setTimeout(() => mascotBtn.classList.remove("blink"), 130);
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
    copyBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText("contact@team11328.com");
        copyBtn.classList.add("copied");
        showSpeech("EMAIL COPIED!", 1400);
        setTimeout(() => copyBtn.classList.remove("copied"), 1800);
      } catch {
        // Fallback if clipboard API is unavailable
        showSpeech("contact@team11328.com", 2000);
      }
    });
  }

  // =========================================================
  // 4. Keyboard Easter Eggs ("11328", "meow", Escape)
  // =========================================================
  let keyBuffer = "";
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPosterMode) {
      setPosterMode(false);
      return;
    }
    if (e.key.length !== 1) return;
    keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-8);

    if (keyBuffer.endsWith("11328")) {
      keyBuffer = "";
      setPosterMode(!isPosterMode, false);
      showSpeech("⚡ 11328 HELLCATS!", 2200);
      spawnCometShower(8);
    } else if (keyBuffer.endsWith("meow")) {
      keyBuffer = "";
      showSpeech("🐱 NYA~ // 11328", 2200);
      spawnCometShower(6);
    }
  });

  // =========================================================
  // 5. Interactive Background Doodle & Spark Canvas
  // =========================================================
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const DOODLE_TYPES = ["bolt", "saturn", "cat", "hex", "spark", "arc"];
  const ACCENTS = [PALETTE.cyan, PALETTE.orange, PALETTE.crimson, PALETTE.white];

  const doodles = [];
  const sparks = [];
  const rings = [];
  const comets = [];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initDoodles() {
    doodles.length = 0;
    const count = Math.max(14, Math.min(28, Math.floor((width * height) / 48000)));
    for (let i = 0; i < count; i++) {
      doodles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        size: 10 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.0045,
        type: DOODLE_TYPES[i % DOODLE_TYPES.length],
        color: ACCENTS[i % ACCENTS.length],
        alpha: 0.14 + Math.random() * 0.18,
      });
    }
  }

  function spawnBurst(x, y, count = 14) {
    rings.push({
      x,
      y,
      r: 6,
      maxR: 68 + Math.random() * 34,
      color: ACCENTS[Math.floor(Math.random() * 3)],
      alpha: 0.85,
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.2 + Math.random() * 4.4;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        rot: angle,
        kind: i % 3 === 0 ? "bolt" : "dot",
        color: ACCENTS[i % 3],
        life: 1,
        decay: 0.02 + Math.random() * 0.018,
      });
    }
  }

  function spawnComet(fromTop = false) {
    const startX = fromTop ? Math.random() * width : -40;
    const startY = fromTop ? -30 : Math.random() * height * 0.55;
    comets.push({
      x: startX,
      y: startY,
      vx: 7 + Math.random() * 5,
      vy: 3.5 + Math.random() * 3.5,
      color: ACCENTS[Math.floor(Math.random() * 3)],
      life: 1,
      size: 10 + Math.random() * 6,
    });
  }

  function spawnCometShower(n = 6) {
    for (let i = 0; i < n; i++) {
      setTimeout(() => spawnComet(i % 2 === 0), i * 110);
    }
  }

  // Clicking empty background spawns a playful spark + orbital ring
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    spawnBurst(e.clientX, e.clientY, 12);
  });

  function drawDoodle(d) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    const strokeColor =
      isPosterMode && d.color === PALETTE.white ? PALETTE.navy : d.color;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.globalAlpha = isPosterMode ? Math.min(d.alpha * 1.4, 0.42) : d.alpha;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const s = d.size;
    switch (d.type) {
      case "bolt":
        ctx.beginPath();
        ctx.moveTo(s * 0.15, -s * 0.75);
        ctx.lineTo(-s * 0.35, s * 0.05);
        ctx.lineTo(s * 0.08, s * 0.05);
        ctx.lineTo(-s * 0.15, s * 0.75);
        ctx.lineTo(s * 0.35, -s * 0.05);
        ctx.lineTo(-s * 0.08, -s * 0.05);
        ctx.closePath();
        ctx.stroke();
        break;

      case "saturn":
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.95, s * 0.28, -0.35, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case "cat":
        // Minimal geometric cat ears + head outline
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, s * 0.35);
        ctx.lineTo(-s * 0.45, -s * 0.45);
        ctx.lineTo(-s * 0.1, -s * 0.12);
        ctx.lineTo(s * 0.1, -s * 0.12);
        ctx.lineTo(s * 0.45, -s * 0.45);
        ctx.lineTo(s * 0.55, s * 0.35);
        ctx.quadraticCurveTo(0, s * 0.65, -s * 0.55, s * 0.35);
        ctx.stroke();
        break;

      case "hex":
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = Math.cos(a) * s * 0.55;
          const py = Math.sin(a) * s * 0.55;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case "spark":
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.65);
        ctx.quadraticCurveTo(0, 0, s * 0.65, 0);
        ctx.quadraticCurveTo(0, 0, 0, s * 0.65);
        ctx.quadraticCurveTo(0, 0, -s * 0.65, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s * 0.65);
        ctx.stroke();
        break;

      case "arc":
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.65, 0, Math.PI * 1.25);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
    }
    ctx.restore();
  }

  let lastCometTime = performance.now();

  function tick(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Occasional ambient shooting star
    if (!prefersReducedMotion && now - lastCometTime > 7500) {
      if (Math.random() < 0.35) spawnComet(Math.random() < 0.5);
      lastCometTime = now;
    }

    // Update & draw floating doodles
    for (const d of doodles) {
      if (!prefersReducedMotion) {
        d.x += d.vx;
        d.y += d.vy;
        d.rot += d.vrot;

        // Gentle cursor repulsion
        if (mouse.active) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 130) {
            const push = ((130 - dist) / 130) * 0.45;
            d.x += (dx / dist) * push;
            d.y += (dy / dist) * push;
          }
        }

        // Wrap around viewport
        const pad = 40;
        if (d.x < -pad) d.x = width + pad;
        if (d.x > width + pad) d.x = -pad;
        if (d.y < -pad) d.y = height + pad;
        if (d.y > height + pad) d.y = -pad;
      }
      drawDoodle(d);
    }

    // Expanding orbital rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += (r.maxR - r.r) * 0.12;
      r.alpha *= 0.92;
      if (r.alpha < 0.02) {
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Click & celebration sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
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
        ctx.fillRect(-p.size, -1.2, p.size * 2, 2.4);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Shooting comets
    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life -= 0.012;
      if (c.life <= 0 || c.x > width + 120 || c.y > height + 120) {
        comets.splice(i, 1);
        continue;
      }
      ctx.save();
      const grad = ctx.createLinearGradient(
        c.x,
        c.y,
        c.x - c.vx * 12,
        c.y - c.vy * 12
      );
      grad.addColorStop(0, c.color);
      grad.addColorStop(1, "transparent");
      ctx.strokeStyle = grad;
      ctx.globalAlpha = c.life * 0.8;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x - c.vx * 12, c.y - c.vy * 12);
      ctx.stroke();

      ctx.fillStyle = PALETTE.white;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  if (canvas && ctx) {
    resizeCanvas();
    initDoodles();
    window.addEventListener("resize", () => {
      resizeCanvas();
      initDoodles();
    });
    requestAnimationFrame(tick);
  }

  // =========================================================
  // 6. DevTools Console Easter Egg
  // =========================================================
  console.log(
    "%c  11328  %c HELLCATS 天劫悍猫 ",
    "background:#009CDE;color:#1D1F2A;font-weight:900;font-size:16px;padding:4px 8px;border-radius:4px 0 0 4px;",
    "background:#E0004D;color:#FFFFFF;font-weight:700;font-size:16px;padding:4px 8px;border-radius:0 4px 4px 0;"
  );
  console.log(
    "%cLooking under the hood? Say hi at contact@team11328.com ⚡\nTip: Try clicking the Saturn-cat 3 times, or typing 11328 / meow on the page!",
    "color:#FF6900;font-size:12px;"
  );
})();
