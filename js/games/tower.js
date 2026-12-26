/* ============================================================
   لعبة: برج النيون — تكديس الكتل بلمسة واحدة
   ------------------------------------------------------------
   جولة واحدة مفتوحة بلا نهاية: الكتلة المتحركة تُسرّع تدريجيًا
   كل 5 كتل. المراحل: الأولى عند 40 كتلة، ثم مرحلة جديدة كل
   10 كتل (50 ثم 60 ثم 70…) — مكافأة كل مرحلة 3 × رقمها.
   إتمام المرحلة لا يوقف اللعب ولا يؤثر على الجولة: احتفال
   خلف البرج (ألعاب نارية + لافتة تهنئة) ويستمر البناء، مع
   تنبيه أعلى الشاشة يوضح أن الانسحاب يضمن نقاط المراحل
   المكتملة. تفقد الجولة فقط إذا سقطت كتلة كاملة خارج البرج.
   ============================================================ */
import { mountCanvas, createLoop, roundPath } from "./engine.js";
import { t } from "../i18n.js";

const W = 400;        // عرض عالم اللعبة
const BH = 30;        // ارتفاع الكتلة
const BASE_W = 190;   // عرض القاعدة
const START_SPEED = 210;  // سرعة الحركة عند البداية
const SPEED_STEP = 8;      // زيادة السرعة كل 5 كتل
const FIRST_STAGE = 40;    // المرحلة الأولى عند 40 كتلة (أصعب)

const speedOf = (blocks) => START_SPEED + Math.floor(blocks / 5) * SPEED_STEP;

export default {
  id: "tower",
  /* مراحل البرج: المرحلة الأولى عند 40 كتلة ثم كل 10 كتل (50، 60، 70…)
     والمكافأة المتصاعدة 3 × رقم المرحلة (+3 ثم +6 ثم +9…) */
  economy: { milestoneStart: 40, milestoneEvery: 10, milestoneReward: 3 },
  /* إتمام المرحلة صامت: لا شاشة فاصل ولا إيقاف — احتفال داخل اللعبة */
  quietStages: true,

  mount(host, ctx) {
    // ارتفاع عالم اللعبة لا يقل عن 400 وحدة حتى تبقى الكتلة المتحركة ظاهرة على الشاشات القصيرة
    const stageView = mountCanvas(host, { worldW: W, minWorldH: 400 });
    const { canvas, g, view } = stageView;
    const loop = createLoop(step);

    let state = "idle"; // idle | play | over
    let paused = false;  // إيقاف مؤقت خلف نوافذ المنصة (شاشة الفاصل/الانسحاب)
    let baseW = BASE_W;  // عرض القاعدة الحالية — يكبر مع كل إحياء بعد الإعلان
    let revives = 0;     // عدد الإحياءات في هذه الجولة (كل إحياء = مساحة أوسع)
    let stack = [];
    let mover = null;
    let debris = [];
    let parts = [];
    let score = 0;
    let perfects = 0;
    let combo = 0;
    let camY = 0;
    let camT = 0;
    let shake = 0;
    let flash = 0;
    let pending = 0;
    /* احتفال إتمام المرحلة: لافتة نصية + ألعاب نارية خلف البرج */
    let celebT = 0;
    let celebTitle = "";
    let celebSub = "";
    let fireQueue = [];   // قائمة انتظار الألعاب النارية {t, x, y, hue}

    const yOf = (i) => view.height - 70 - i * BH;
    const color = (i, l) => `hsl(${(i * 11 + 200) % 360},85%,${l}%)`;

    function hud() {
      ctx.onHud({
        units: score,
        chips: [{ label: t("play.perfect"), value: perfects, icon: "star", tone: "gold" }],
      });
    }

    function newMover() {
      const top = stack[stack.length - 1];
      mover = { x: -top.w, w: top.w, dir: 1 };
      if (stack.length % 2) { mover.x = W; mover.dir = -1; }
    }

    function burst(x, y, n) {
      for (let k = 0; k < n; k += 1) {
        parts.push({ x, y, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 260, life: 0.6 });
      }
    }

    /* لعبة نارية: حلقة شظايا ملونة تتوسع من نقطة الانفجار */
    function firework(x, y, hue) {
      for (let k = 0; k < 26; k += 1) {
        const a = (Math.PI * 2 * k) / 26 + Math.random() * 0.2;
        const sp = 90 + Math.random() * 130;
        parts.push({
          x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 0.9 + Math.random() * 0.3,
          color: `hsl(${hue + Math.random() * 30 - 15}, 95%, ${62 + Math.random() * 12}%)`,
          size: 3.5 + Math.random() * 2,
        });
      }
      ctx.sfx.pop();
    }

    /* إتمام مرحلة (كتلة رقمها عند حد المرحلة): احتفال خلف البرج
       بلا أي إيقاف للعب — لافتة تهنئة + ألعاب نارية متتابعة */
    function celebrateStage(stageNum) {
      celebT = 2.8;
      celebTitle = t("tower.stageUp", { n: stageNum });
      celebSub = t("tower.stageUpSub", { b: 3 * stageNum });
      const topY = Math.max(60, yOf(stack.length) - camY);
      fireQueue = [
        { t: 0.05, x: W * (0.2 + Math.random() * 0.6), y: topY - 30, hue: 45 },
        { t: 0.5,  x: W * (0.15 + Math.random() * 0.25), y: topY - 70, hue: 190 },
        { t: 0.9,  x: W * (0.6 + Math.random() * 0.25), y: topY - 80, hue: 320 },
        { t: 1.4,  x: W * (0.3 + Math.random() * 0.4), y: topY - 50, hue: 140 },
      ];
    }

    function reset() {
      baseW = BASE_W;
      revives = 0;
      stack = [{ x: (W - baseW) / 2, w: baseW }];
      debris = [];
      parts = [];
      score = 0; perfects = 0; combo = 0; camY = 0; camT = 0; shake = 0; flash = 0;
      celebT = 0; celebTitle = ""; celebSub = ""; fireQueue = [];
      state = "play";
      newMover();
      hud();
    }

    function finish() {
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = 0;
        ctx.onLose({ units: score });
      }, 650);
    }

    function drop() {
      if (state !== "play" || paused) return;
      const top = stack[stack.length - 1];
      const m = mover;
      const left = Math.max(top.x, m.x);
      const right = Math.min(top.x + top.w, m.x + m.w);
      const overlap = right - left;

      // لا تقطاعات متداخلة: الكتلة سقطت خارج البرج
      if (overlap <= 0) {
        debris.push({ x: m.x, y: yOf(stack.length), w: m.w, vy: 0, i: stack.length });
        shake = 8;
        state = "over";
        ctx.sfx.miss();
        finish();
        return;
      }

      let block;
      if (Math.abs(m.x - top.x) < 7) {
        // إسقاط مثالي: الكتلة تبقى كاملة وتتوسّع قليلًا مع التتالي
        combo += 1;
        perfects += 1;
        block = { x: top.x, w: Math.min(top.w + (combo > 2 ? 5 : 0), 240) };
        if (block.x + block.w > W) block.x = W - block.w;
        burst(block.x + block.w / 2, yOf(stack.length), 14);
        ctx.sfx.perfect(combo);
        flash = 1;
      } else {
        // إسقاط جزئي: يبقى الجزء المتداخل فقط ويسقط الباقي
        combo = 0;
        block = { x: left, w: overlap };
        debris.push({ x: m.x < top.x ? m.x : right, w: m.w - overlap, y: yOf(stack.length), vy: 0, i: stack.length });
        ctx.sfx.tap();
      }

      stack.push(block);
      score += 1;
      hud();
      /* إتمام المرحلة عند حدودها (40 ثم كل 10): احتفال ويستمر اللعب */
      if (score >= FIRST_STAGE && (score - FIRST_STAGE) % 10 === 0) {
        celebrateStage(1 + (score - FIRST_STAGE) / 10);
      }
      camT = Math.max(0, (stack.length - 8) * BH);
      newMover();
    }

    function step(dt) {
      if (state === "play" && !paused) {
        const speed = speedOf(score);
        mover.x += mover.dir * speed * dt;
        if (mover.x < -30) { mover.x = -30; mover.dir = 1; }
        if (mover.x + mover.w > W + 30) { mover.x = W + 30 - mover.w; mover.dir = -1; }
      }
      camY += (camT - camY) * Math.min(1, dt * 6);
      for (const d of debris) { d.vy += 1500 * dt; d.y += d.vy * dt; }
      debris = debris.filter((d) => d.y < yOf(0) + camY + view.height);
      /* الألعاب النارية المتتابعة ثم لافتة الاحتفال تظهر وتخفت */
      for (const f of fireQueue) f.t -= dt;
      for (const f of fireQueue.filter((f) => f.t <= 0)) firework(f.x, f.y, f.hue);
      fireQueue = fireQueue.filter((f) => f.t > 0);
      if (celebT > 0) celebT -= dt;
      for (const q of parts) {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vy += 700 * dt;
        q.life -= dt;
      }
      parts = parts.filter((q) => q.life > 0);
      shake = shake > 0 ? Math.max(0, shake - dt * 30) : 0;
      flash = flash > 0 ? Math.max(0, flash - dt * 1.6) : 0;
      draw();
    }

    /* كتلة كرتونية مجسّمة (3D): وجه علوي فاتح + جسم متدرج + حافة داكنة + إطار */
    function block(x, y, w, i) {
      const hue = (i * 11 + 200) % 360;
      const h = BH - 2;
      const grad = g.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, `hsl(${hue},85%,68%)`);
      grad.addColorStop(0.55, `hsl(${hue},85%,55%)`);
      grad.addColorStop(1, `hsl(${hue},80%,42%)`);
      g.fillStyle = grad;
      roundPath(g, x, y, w, h, 7);
      g.fill();
      /* الوجه العلوي المضيء */
      g.fillStyle = `hsla(${hue},90%,80%,.55)`;
      roundPath(g, x + 3, y + 2.5, Math.max(4, w - 6), 7, 5);
      g.fill();
      /* الحافة السفلية الداكنة (إحساس السماكة) */
      g.fillStyle = `hsla(${hue},75%,26%,.85)`;
      roundPath(g, x, y + h - 6, w, 6, 4);
      g.fill();
      /* إطار كرتوني */
      g.strokeStyle = `hsla(${hue},70%,24%,.9)`;
      g.lineWidth = 1.6;
      roundPath(g, x, y, w, h, 7);
      g.stroke();
    }

    function draw() {
      const k = stageView.unit;
      g.setTransform(k, 0, 0, k, 0, 0);
      const hue = (200 + stack.length * 11) % 360;
      const bg = g.createLinearGradient(0, 0, 0, view.height);
      bg.addColorStop(0, `hsl(${hue},60%,14%)`);
      bg.addColorStop(1, `hsl(${(hue + 50) % 360},65%,28%)`);
      g.fillStyle = bg;
      g.fillRect(0, 0, W, view.height);

      const sx = shake ? (Math.random() - 0.5) * shake : 0;
      const sy = shake ? (Math.random() - 0.5) * shake : 0;
      g.save();
      g.translate(sx, sy + camY);
      stack.forEach((b, i) => block(b.x, yOf(i), b.w, i));
      if (state === "play") {
        g.save();
        g.shadowColor = color(stack.length, 60);
        g.shadowBlur = 16 * k;
        block(mover.x, yOf(stack.length), mover.w, stack.length);
        g.restore();
      }
      for (const d of debris) block(d.x, d.y, d.w, d.i);
      for (const q of parts) {
        if (q.color) {
          g.fillStyle = q.color;
          g.globalAlpha = Math.max(0, Math.min(1, q.life * 1.4));
          const s = q.size || 4;
          g.fillRect(q.x - s / 2, q.y - s / 2, s, s);
        } else {
          g.fillStyle = `rgba(255,255,255,${Math.max(0, q.life * 1.6)})`;
          g.fillRect(q.x, q.y, 5, 5);
        }
      }
      g.globalAlpha = 1;
      g.restore();

      /* لافتة الاحتفال بإتمام المرحلة: تهنئة + نقاط فوق أعلى البرج */
      if (celebT > 0) {
        const total = 2.8;
        const fadeIn = Math.min(1, (total - celebT) / 0.3);
        const fadeOut = Math.min(1, celebT / 0.5);
        const a = Math.min(fadeIn, fadeOut);
        g.save();
        g.globalAlpha = a;
        g.textAlign = "center";
        g.shadowColor = "rgba(255,210,63,.8)";
        g.shadowBlur = 16 * k;
        g.fillStyle = "#ffd23f";
        g.font = "900 30px system-ui, sans-serif";
        g.fillText(celebTitle, W / 2, 112);
        g.shadowBlur = 0;
        g.fillStyle = "rgba(233,244,255,.92)";
        g.font = "800 15px system-ui, sans-serif";
        g.fillText(celebSub, W / 2, 136);
        g.restore();
      }

      // عدّاد الكتل
      g.save();
      g.textAlign = "center";
      g.fillStyle = "rgba(255,255,255,.92)";
      g.font = "800 46px system-ui, sans-serif";
      g.shadowColor = "rgba(0,0,0,.6)";
      g.shadowBlur = 8 * k;
      g.fillText(String(score), W / 2, 58);
      if (flash > 0) {
        g.fillStyle = `rgba(255,210,63,${flash})`;
        g.font = "800 20px system-ui, sans-serif";
        g.fillText(t("play.perfect") + " ✨", W / 2, 86);
      }
      g.restore();
    }

    function onDown(e) {
      e.preventDefault();
      if (!paused) drop();
    }
    function onKey(e) {
      if (e.code === "Space") { e.preventDefault(); if (!paused) drop(); }
    }
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);

    return {
      start() { reset(); loop.start(); },
      stop() {
        loop.stop();
        clearTimeout(pending);
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("keydown", onKey);
        stageView.destroy();
      },
      /* إيقاف مؤقت: تتجمد الكتلة المتحركة خلف نافذة الفاصل بين المراحل */
      pause() { paused = true; },
      resume() { paused = false; },
      /* إحياء بعد الإعلان: محاولة جديدة على برج بقاعدة أوسع (مساحة أكبر)
         — نفس نقاط الجولة، والبرج يبدأ من قاعدة أعرض بكثير */
      revive() {
        if (state !== "over") return;
        clearTimeout(pending);
        revives += 1;
        baseW = Math.min(W - 24, Math.round(BASE_W * (1 + 0.45 * revives)));
        stack = [{ x: (W - baseW) / 2, w: baseW }];
        debris = [];
        parts = [];
        shake = 0;
        camY = 0; camT = 0;
        flash = 1;
        burst(W / 2, yOf(0) - BH, 26);
        newMover();
        state = "play";
        hud();
      },
    };
  },
};
