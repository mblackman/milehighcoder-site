(function () {
  const host = document.querySelector("[data-hero-grid]");
  if (!host) return;

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("(pointer: coarse)").matches
  ) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "absolute inset-0 w-full h-full pointer-events-none";
  host.insertBefore(canvas, host.firstChild);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const STEP = 24;
  const RADIUS = 148;
  const RADIUS_SQ = RADIUS * RADIUS;
  const DPR_CAP = 2;

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let energy = new Float32Array(0);
  let pointer = { x: -9999, y: -9999, active: false };
  let rafId = 0;
  let inView = true;
  let accentColor = "#c084fc";

  function readAccent() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const isDark =
      meta && meta.content === "dark"
        ? true
        : meta && meta.content === "light"
          ? false
          : window.matchMedia("(prefers-color-scheme: dark)").matches;
    accentColor = isDark ? "192, 132, 252" : "124, 58, 237";
  }

  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / STEP) + 1;
    rows = Math.ceil(height / STEP) + 1;
    energy = new Float32Array(cols * rows);
  }

  function startLoop() {
    if (!rafId && inView) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick() {
    rafId = 0;
    if (!inView) return;

    ctx.clearRect(0, 0, width, height);
    let maxEnergy = 0;

    for (let r = 0; r < rows; r++) {
      const y = r * STEP;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        let target = 0;
        if (pointer.active) {
          const dx = c * STEP - pointer.x;
          const dy = y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < RADIUS_SQ) {
            const t = 1 - Math.sqrt(distSq) / RADIUS;
            target = t * t;
          }
        }
        const next = energy[idx] + (target - energy[idx]) * (target > energy[idx] ? 0.24 : 0.08);
        energy[idx] = next < 0.004 ? 0 : next;
        if (energy[idx] > maxEnergy) maxEnergy = energy[idx];
      }
    }

    if (maxEnergy > 0) {
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const y = r * STEP;
        for (let c = 0; c < cols; c++) {
          const e = energy[r * cols + c];
          if (e <= 0.03) continue;
          const x = c * STEP;

          if (c + 1 < cols) {
            const er = energy[r * cols + c + 1];
            const link = Math.min(e, er);
            if (link > 0.06) {
              ctx.strokeStyle = `rgba(${accentColor}, ${(link * 0.32).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + STEP, y);
              ctx.stroke();
            }
          }

          if (r + 1 < rows) {
            const eb = energy[(r + 1) * cols + c];
            const link = Math.min(e, eb);
            if (link > 0.06) {
              ctx.strokeStyle = `rgba(${accentColor}, ${(link * 0.32).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + STEP);
              ctx.stroke();
            }
          }

          ctx.fillStyle = `rgba(${accentColor}, ${(0.18 + e * 0.68).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.1 + e * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (pointer.active || maxEnergy > 0.004) {
      rafId = requestAnimationFrame(tick);
    }
  }

  host.addEventListener(
    "pointermove",
    function (event) {
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      startLoop();
    },
    { passive: true }
  );

  host.addEventListener(
    "pointerleave",
    function () {
      pointer.active = false;
      startLoop();
    },
    { passive: true }
  );

  const io = new IntersectionObserver(
    function (entries) {
      const entry = entries.at(-1);
      inView = Boolean(entry && entry.isIntersecting);
      if (!inView && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (inView && pointer.active) {
        startLoop();
      }
    },
    { threshold: 0.01 }
  );
  io.observe(host);

  const ro = new ResizeObserver(function () {
    resize();
    if (pointer.active) startLoop();
  });
  ro.observe(host);

  document.addEventListener("themeChanged", function () {
    readAccent();
    startLoop();
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
    readAccent();
    startLoop();
  });

  readAccent();
  resize();
})();
