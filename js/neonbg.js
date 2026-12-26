/* ============================================================
   الخلفية التفاعلية للمنصة — نمط النيون الأركيد
   ------------------------------------------------------------
   - لوحة Canvas ثابتة خلف كل الصفحات: شبكة أفق نيون متحركة +
     كرات ضوء طائرة + شهبات ضوئية
   - تفاعلية: الكرات تنجذب بلطف نحو إصبع/مؤشر اللاعب، ولمس
     الشاشة يطلق موجة ضوء وشرارات من نقطة اللمس
   - تتوقف عن الرسم تلقائيًا أثناء جلسات اللعب (الألعاب Canvas)
     للحفاظ على أداء كامل للعبة
   ============================================================ */

const COLORS = ["#3fd8ff", "#ff4d9d", "#a86bff", "#39ff9e", "#ffd23f"];

export function mountNeonBg() {
  if (document.getElementById("neonBg")) return { destroy() {} };
  const canvas = document.createElement("canvas");
  canvas.id = "neonBg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const g = canvas.getContext("2d");

  let w = 0, h = 0, dpr = 1;
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
  let ripples = [];   // موجات اللمس {x, y, r, life, color}
  let streaks = [];   // شهبات ضوئية {x, y, vx, vy, life, len, color}
  let t = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  resize();
  window.addEventListener("resize", resize);

  /* كرات الضوء الطائرة */
  const orbs = Array.from({ length: 16 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 2 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 0.012,
    vy: (Math.random() - 0.5) * 0.010,
    z: 0.3 + Math.random() * 0.7,               // عمق (للباراللاكس)
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    ph: Math.random() * 6.28,
  }));

  /* شهبة جديدة عشوائية */
  function spawnStreak() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const fromLeft = Math.random() < 0.5;
    streaks.push({
      x: fromLeft ? -0.05 : 1.05,
      y: 0.12 + Math.random() * 0.5,
      vx: (fromLeft ? 1 : -1) * (0.22 + Math.random() * 0.3),
      vy: 0.02 + Math.random() * 0.05,
      life: 1.6 + Math.random() * 1.2,
      len: 70 + Math.random() * 90,
      color,
    });
  }
  let streakTimer = 0;

  /* تفاعل اللمس: موجة ضوء + انجذاب الكرات */
  function onPointer(e) {
    const x = e.clientX / Math.max(1, w);
    const y = e.clientY / Math.max(1, h);
    pointer.tx = x; pointer.ty = y; pointer.active = true;
    if (e.type === "pointerdown") {
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, life: 1, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
      if (ripples.length > 6) ripples.shift();
    }
  }
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });

  let raf = 0;
  let last = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t += dt;

    /* أثناء جلسة اللعب (playview) نوقف الرسم — أداء كامل للعبة */
    if (document.querySelector(".playview")) return;

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4);

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    /* شبكة أفق النيون في الأسفل (منظور بسيط) */
    const horizon = h * 0.86;
    g.lineWidth = 1;
    const off = (t * 26) % 46;
    for (let i = 0; i < 12; i += 1) {
      const p = i / 11;
      const y = horizon + p * p * (h - horizon) - off * (0.2 + p * 0.5);
      if (y < horizon || y > h) continue;
      g.strokeStyle = `rgba(63,216,255,${0.05 + p * 0.10})`;
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    for (let i = -8; i <= 8; i += 1) {
      const cx = w / 2 + pointer.x * 40 - 40;
      g.strokeStyle = "rgba(168,107,255,.07)";
      g.beginPath(); g.moveTo(cx, horizon); g.lineTo(cx + i * w * 0.14, h); g.stroke();
    }
    /* خط الأفق المتوهج */
    const glow = g.createLinearGradient(0, horizon - 20, 0, horizon + 22);
    glow.addColorStop(0, "rgba(63,216,255,0)");
    glow.addColorStop(0.5, "rgba(63,216,255,.14)");
    glow.addColorStop(1, "rgba(63,216,255,0)");
    g.fillStyle = glow;
    g.fillRect(0, horizon - 20, w, 42);

    /* الكرات الضوئية الطائرة + الانجذاب نحو اللمس */
    for (const o of orbs) {
      o.x += o.vx * dt * (0.6 + o.z);
      o.y += o.vy * dt * (0.6 + o.z);
      if (o.x < -0.06) o.x = 1.06; if (o.x > 1.06) o.x = -0.06;
      if (o.y < -0.06) o.y = 1.06; if (o.y > 1.06) o.y = -0.06;
      let px = o.x * w, py = o.y * h;
      if (pointer.active) {
        const dx = pointer.x * w - px, dy = pointer.y * h - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < 260 * 260) {
          const d = Math.sqrt(d2) || 1;
          const pull = (1 - d / 260) * 26 * o.z;
          px += (dx / d) * pull;
          py += (dy / d) * pull;
        }
      }
      const pulse = 0.72 + 0.28 * Math.sin(t * 2 + o.ph);
      g.globalAlpha = 0.16 + 0.30 * o.z * pulse;
      g.fillStyle = o.color;
      g.shadowColor = o.color;
      g.shadowBlur = 14 * o.z;
      g.beginPath();
      g.arc(px, py, o.r * (0.8 + o.z * 0.6), 0, 6.2832);
      g.fill();
      g.shadowBlur = 0;
    }
    g.globalAlpha = 1;

    /* الشهبات الضوئية */
    streakTimer -= dt;
    if (streakTimer <= 0) { spawnStreak(); streakTimer = 1.4 + Math.random() * 2.4; }
    for (const s of streaks) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      const alpha = Math.max(0, Math.min(0.5, s.life * 0.4));
      g.globalAlpha = alpha;
      g.strokeStyle = s.color;
      g.shadowColor = s.color;
      g.shadowBlur = 10;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(s.x * w, s.y * h);
      g.lineTo(s.x * w - s.vx * s.len, s.y * h - s.vy * s.len);
      g.stroke();
      g.shadowBlur = 0;
    }
    streaks = streaks.filter((s) => s.life > 0 && s.x > -0.2 && s.x < 1.2);
    g.globalAlpha = 1;

    /* موجات اللمس */
    for (const r of ripples) {
      r.r += 340 * dt;
      r.life -= dt * 1.15;
      g.globalAlpha = Math.max(0, r.life * 0.55);
      g.strokeStyle = r.color;
      g.lineWidth = 2.4;
      g.shadowColor = r.color;
      g.shadowBlur = 16;
      g.beginPath();
      g.arc(r.x, r.y, r.r, 0, 6.2832);
      g.stroke();
      g.shadowBlur = 0;
    }
    ripples = ripples.filter((r) => r.life > 0);
    g.globalAlpha = 1;
  }
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      canvas.remove();
    },
  };
}
