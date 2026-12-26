/* ============================================================
   لعبة: كسر الطوب — قطار كرات حسابي (كل كرة تُستهلك مع الرقم)
   ------------------------------------------------------------
   الآلية:
   - لديك قطار كرات (8 كرات في المرحلة الأولى) على القاعدة:
     اسحب لتحديد مسار الليزر المتقطع ثم أفلت لإطلاقها دفعة واحدة
   - الكرات تنطلق قطارًا واحدًا على المسار نفسه بلا تشتت: كل كرة
     تُنقص رقم الطوبة 1 وتُستهلك هي نفسها (تختفي مع الرقم) —
     والفائض عن رقم الطوبة يمرّ إلى الطوبة التالية: عملية حسابية
   - بعد استهلاك/عودة آخر كرة ينزل الطوب درجة كاملة نحوك
   - شبكة عالية تلاصق سقف الملعب وجدارَيه تمامًا (بلا فراغات
     جانبية أو علوية): 8×5 = 40 طوبة من المرحلة الأولى
   - عدد الكرات يتناسب مع المرحلة (8 ثم 10 ثم 12…) لا يبدأ كثيرًا
   - صعوبة تكيفية (خوارزمية تمنع الفوز السهل): إتمامك للمراحل يرفع
     قوة الطوب في المرحلة التالية تلقائيًا، وعودتك بعد الإعلان تخففها
   - الكرات المساعدة: المضاعفة ×2 (الكرة التي تلمسها تنشطر إلى
     كرتين لمرة واحدة فقط — لا مضاعفة تبقى طول الجولة)، والانفجار،
     والسرعة، والثلج (كرات إضافية للرصاصة التالية مرة واحدة)
     — إن لم تلمسها قبل أن ينزل معها الطوب فستخسرها
   - الخسارة: وصول الطوب إلى خط الخطر (الإنقاذ بإعلان يعيد الطوب
     3 درجات للأعلى) — الفوز: تفريغ كل الطوب قبلها
   ============================================================ */
import { mountCanvas, createLoop } from "./engine.js";
import { t } from "../i18n.js";

const W = 480;
const H = 720;

const COLS = 8;          // أعمدة شبكة الطوب
const ROWS = 5;          // صفوف شبكة الطوب (40 طوبة من المرحلة الأولى)
const CELL = 55;         // تباعد الصفوف رأسيًا (مركز-إلى-مركز)
const BRICK_R = 23;      // نصف قطر الطوبة المرقّمة
const WALL_L = 12;        // الجدار الأيسر (ترتد عنه الكرات)
const WALL_R = W - 12;
/* الشبكة تلاصق الإطار تمامًا: أول طوبة تلامس الجدار الأيسر وآخرها
   الأيمن وأعلى طوبة تلامس سقف الملعب — بلا أي فراغات جانبية/علوية */
const CELL_X = (WALL_R - WALL_L - 2 * BRICK_R) / (COLS - 1); // ~58.6
const GRID_X0 = WALL_L + BRICK_R;   // مركز العمود الأول على الجدار الأيسر
const GRID_Y0 = BRICK_R + 2;        // مركز الصف الأول عند السقف
const ROW_STEP = 26;     // درجة نزول الطوب بعد كل رصاصة

const LAUNCH_X = W / 2;
const LAUNCH_Y = 655;     // مركز القاعدة/المدفع
const DANGER_Y = 588;    // خط الخطر — مسافة واضحة (67 بكسل) فوق القاعدة

const BALL_R = 9;         // نصف قطر كرة الرصاصة (واضحة ومرئية — لا تتصاغر)
const BASE_SPEED = 470;   // سرعة الكرات (وحدة/ث)
const SPEED_CAP = 1.8;    // سقف مضاعف السرعة
const FIRE_EVERY = 0.05;  // ث بين كل كرة وأختها (قطار سلس)
const DESCEND_T = 0.34;   // مدة انزلاق الطوب درجة

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

/** إعدادات المرحلة n: الكرات 8+2(n−1) — تتناسب مع مستوى المرحلة لا
    أكثر — ومجموع قوة الطوب ~12 لكل كرة: كل كرة تُنقص طوبة واحدة
    وتُستهلك، فيلزم إحكام التصويب (~12 رصاصة للمرحلة) مضروبة بمهارة
    اللاعب التكيفية (ترتفع كلما فاز بسهولة) */
function stageConf(n, skill = 1) {
  const k = n - 1;
  const balls = Math.min(40, 8 + k * 2);
  const ratio = Math.min(1.18, 1 + k * 0.05);
  const maxVal = 4 + 8 * n;
  return {
    n,
    balls,                                          // كرات رصاصتك في كل إطلاق
    maxVal,                                         // أعلى رقم طوبة (12 ثم 20 ثم 28…)
    targetHP: Math.round(balls * 12 * ratio * skill), // مجموع أرقام الطوب (كل كرة = نقطة واحدة)
    helpers: Math.min(8, 2 + Math.floor(k / 2)),     // الكرات المساعدة تزداد تدريجيًا
  };
}

/* لون الطوبة حسب رقمها — الأكبر أخطر وأكثر توهجًا */
function tier(v) {
  if (v <= 9) return { h: 190, s: 95 };
  if (v <= 19) return { h: 150, s: 90 };
  if (v <= 39) return { h: 265, s: 90 };
  if (v <= 59) return { h: 320, s: 92 };
  if (v <= 79) return { h: 35, s: 95 };
  return { h: 5, s: 95 };
}

export default {
  id: "breakout",
  hudLabelKey: "play.stages",
  economy: { milestoneStart: 1, milestoneEvery: 1, milestoneReward: 3 },

  mount(host, ctx) {
    const stageView = mountCanvas(host, { worldW: W, worldH: H });
    const { canvas, g } = stageView;
    const loop = createLoop(step);

    let state = "idle";      // idle | aim | firing | descending | stageclear | over | reported
    let paused = false;      // إيقاف مؤقت خلف نوافذ المنصة
    let conf = stageConf(1);
    let stages = 0;          // المراحل المكتملة (وحدات التقدم)
    let skill = 1;          // المهارة التكيفية: ترتفع بسهولة فوزك وتخف عند عودتك
    let bricks = [];         // {c, r, v, hp, pulse}
    let helpers = [];        // {c, r, kind, mag, n, pulse}
    let descent = 0;         // إزاحة نزول الطوب الرأسية (وحدات)
    let descentAnim = null;  // {from, to, t}
    let volleyCount = 0;     // حجم الرصاصة الأساسي (كرات المرحلة)
    let volleyBonus = 0;     // كرات الثلج الإضافية: للرصاصة التالية فقط ثم تُستهلك
    let magazine = 0;        // الكرات المتبقية لإطلاقها في الرصاصة الحالية
    let fireTimer = 0;
    let balls = [];           // الكرات الطائرة {x, y, vx, vy, alive}
    let aimAngle = -Math.PI / 2;
    let aiming = false;
    let firstShot = true;    // إظهار تلميح التصويب قبل أول إطلاق
    let speedMult = 1;       // مضاعف سرعة الرصاصة (من كرة السرعة — من الإطلاق التالي)
    let loseT = 0;            // توقيت الخسارة
    let time = 0;
    let parts = [];           // شرارات
    let rings = [];           // حلقات انفجار
    let tags = [];            // نصوص طائرة
    const keys = { left: false, right: false };

    /* ---- HUD: المرحلة + الكرات + الطوب المتبقي (أيقونات وأشرطة) ---- */
    const bricksLeft = () => bricks.filter((b) => b.hp > 0).length;
    /* أثناء الإطلاق يظهر ما تبقى من رصاصتك الحالية، وإلا حجم الرصاصة القادمة */
    const ballsShown = () => (state === "firing" ? magazine : volleyCount + volleyBonus);

    function hud() {
      ctx.onHud({
        units: stages,
        chips: [
          { label: t("breakout.stage"), value: String(conf.n), icon: "flag" },
          { label: t("breakout.balls"), value: String(Math.max(0, ballsShown())), icon: "ball", tone: "gold" },
          { label: t("breakout.bricks"), value: String(bricksLeft()), icon: "target", tone: "good", ratio: bricksLeft() / (COLS * ROWS) },
        ],
      });
    }

    /* ---- توليد شبكة المرحلة ---- */
    function buildStage(n) {
      const count = COLS * ROWS;
      let values = Array.from({ length: count }, () =>
        2 + Math.floor(Math.pow(Math.random(), 1.7) * (conf.maxVal - 1)));
      // ضبط مجموع الأرقام بدقة نحو الهدف: صعوبة مضبوطة (~62% وتصاعد)
      let total = values.reduce((a, b) => a + b, 0);
      while (total > conf.targetHP) {
        const i = Math.floor(Math.random() * count);
        if (values[i] <= 3) continue;
        const cut = Math.min(values[i] - 2, total - conf.targetHP, 4);
        values[i] -= cut;
        total -= cut;
        if (values.every((v) => v <= 2)) break;
      }
      bricks = [];
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          bricks.push({ c, r, hp: values[r * COLS + c], pulse: 0 });
        }
      }
      // الكرات المساعدة: خلايا عشوائية من الشبكة (لا تحجب الطوب كله)
      helpers = [];
      const cells = [];
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) cells.push([c, r]);
      }
      for (let i = cells.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      const count2 = Math.min(conf.helpers, cells.length);
      for (let i = 0; i < count2; i += 1) {
        const [c, r] = cells[i];
        const h = { c, r, kind: pickHelper(), mag: 0, n: 0, pulse: 0 };
        if (h.kind === "snow") h.n = 3 + Math.floor(Math.random() * 8);   // 3..10 → +6..+20 كرة
        if (h.kind === "bomb") h.mag = Math.random() < 0.5 ? 5 : 10;       // قنبلة بمقدار 5 أو 10
        helpers.push(h);
      }
    }

    function pickHelper() {
      const roll = Math.random();
      if (roll < 0.3) return "multi";      // المضاعفة ×2
      if (roll < 0.55) return "bomb";      // الانفجار (10 أو 5)
      if (roll < 0.75) return "speed";    // السرعة ×2
      return "snow";                        // الثلج (2×ن كرات)
    }

    function startStage(n) {
      conf = stageConf(n, skill);
      buildStage(n);
      descent = 0;
      descentAnim = null;
      volleyCount = conf.balls;
      volleyBonus = 0;
      magazine = volleyCount;
      fireTimer = 0;
      balls = [];
      parts = [];
      rings = [];
      tags = [];
      speedMult = 1;
      loseT = 0;
      state = "aim";
      hud();
    }

    /* مواقع الشبكة (مع إزاحة النزول) — الأعمدة بمسافة CELL_X الملاصقة للجدارين */
    const cellX = (c) => GRID_X0 + c * CELL_X;
    const baseY = (r) => GRID_Y0 + r * CELL;
    const brickY = (r) => baseY(r) + descent;

    /* ---- الإطلاق: قطار الكرات ---- */
    function fire() {
      if (state !== "aim" || volleyCount <= 0) return;
      state = "firing";
      magazine = volleyCount + volleyBonus; // رصاصة جديدة: الأساس + كرات الثلج (مرة واحدة)
      volleyBonus = 0;                       // الإضافات تُستهلك مع رصاصتها ولا تتراكم
      firstShot = false;
      fireTimer = 0;
      hud();
      ctx.sfx.tap();
    }

    function spawnBall() {
      const sp = BASE_SPEED * Math.min(SPEED_CAP, speedMult);
      balls.push({
        x: LAUNCH_X + Math.cos(aimAngle) * 14,
        y: LAUNCH_Y + Math.sin(aimAngle) * 14,
        vx: Math.cos(aimAngle) * sp,
        vy: Math.sin(aimAngle) * sp,
      });
      magazine -= 1;
    }

    /* ---- أثر الكرات المساعدة عند إصابتها ----
       ball = الكرة التي لمست المساعد (إن وُجدت): المضاعفة ×2 تنشطر
       هي نفسها إلى كرتين لمرة واحدة، والبقية كما كانت */
    function hitHelper(h, ball) {
      if (!helpers.includes(h)) return; // قد تكون فُجّرت ضمن سلسلة سابقة
      helpers = helpers.filter((o) => o !== h);
      const x = cellX(h.c);
      const y = brickY(h.r);
      if (h.kind === "multi") {
        /* المضاعفة ×2 لمرة واحدة فقط: الكرة التي لمستها تنشطر إلى
           كرتين (الأصل تستمر + شقيقة بميل بسيط) — لا مضاعفة لرصاصاتك
           القادمة ولا تضاعف يبقى طول الجولة/المرحلة */
        if (ball && balls.length < 120) {
          const ang = Math.atan2(ball.vy, ball.vx) + (Math.random() < 0.5 ? 0.3 : -0.3);
          const sp = Math.hypot(ball.vx, ball.vy);
          balls.push({ x: ball.x, y: ball.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, age: ball.age });
        }
        tags.push({ x, y, text: "×2", color: "#39ff9e", t: 0 });
        rings.push({ x, y, r: 40, t: 0, color: "#39ff9e" });
        ctx.sfx.merge();
      } else if (h.kind === "speed") {
        // السرعة: تُطبّق على الإطلاق التالي (وليس نفس الطلقة)
        speedMult = Math.min(SPEED_CAP, speedMult * 2);
        tags.push({ x, y, text: "×2 ⚡", color: "#ffd23f", t: 0 });
        rings.push({ x, y, r: 40, t: 0, color: "#ffd23f" });
        ctx.sfx.merge();
      } else if (h.kind === "snow") {
        // الثلج: 2×ن كرة إضافية للرصاصة التالية فقط (مرة واحدة ثم تُستهلك)
        const add = h.n * 2;
        volleyBonus += add;
        tags.push({ x, y, text: "+" + add, color: "#3fd8ff", t: 0 });
        rings.push({ x, y, r: 44, t: 0, color: "#3fd8ff" });
        ctx.sfx.pop();
      } else if (h.kind === "bomb") {
        explodeAt(x, y, h.mag);
      }
      hud();
    }

    /* الانفجار: كل طوبة على مسافة قريبة تنقص بمقدار القنبلة (10 أو 5)،
       وما كان أقل من المقدار يتفتت — مع حلقة انفجار واضحة */
    function explodeAt(x, y, mag) {
      rings.push({ x, y, r: 26 + mag * 2.4, t: 0, color: "#ff4d6d" });
      tags.push({ x, y, text: "💥" + mag, color: "#ff4d6d", t: 0 });
      ctx.sfx.miss();
      for (const b of bricks) {
        if (b.hp <= 0) continue;
        const bx = cellX(b.c);
        const by = brickY(b.r);
        if (Math.hypot(bx - x, by - y) <= CELL_X * 1.15) {
          b.hp -= mag;
          b.pulse = 1;
          if (b.hp <= 0) destroyBrick(b);
        }
      }
      // سلسلة: قنبلة تصيب قنبلة أخرى تفجّرها أيضًا
      for (const h of [...helpers]) {
        if (h.kind === "bomb" && Math.hypot(cellX(h.c) - x, brickY(h.r) - y) <= CELL_X * 1.15) {
          hitHelper(h);
        }
      }
      hud();
      checkCleared();
    }

    function destroyBrick(b) {
      b.hp = 0;
      const x = cellX(b.c);
      const y = brickY(b.r);
      rings.push({ x, y, r: BRICK_R + 6, t: 0, color: "#ffffff" });
      for (let i = 0; i < 10; i += 1) {
        const ang = (TAU * i) / 10 + Math.random() * 0.5;
        parts.push({
          x, y,
          vx: Math.cos(ang) * (60 + Math.random() * 160),
          vy: Math.sin(ang) * (60 + Math.random() * 160),
          life: 0.5, h: tier(2).h,
        });
      }
      ctx.sfx.merge();
    }

    function checkCleared() {
      if (state === "stageclear" || state === "over" || state === "reported") return;
      if (bricksLeft() > 0) return;
      stages += 1;
      /* الصعوبة التكيفية: فوزك بهذه المرحلة يجعل الطوب التالي أقوى
         (بحد أقصى) — خوارزمية تمنع أن يفوز اللاعب بسهولة دائمًا */
      skill = Math.min(1.5, skill + 0.1);
      state = "stageclear";
      ctx.sfx.win();
      hud(); // وحدات المراحل تُحدّث فتفتح شاشة الفاصل بين المراحل
    }

    /* ---- نهاية الرصاصة: الطوب ينزل درجة واحدة ---- */
    function startDescent() {
      state = "descending";
      descentAnim = { from: descent, to: descent + ROW_STEP, t: 0 };
    }

    function finishDescent() {
      descent = descentAnim ? descentAnim.to : descent;
      descentAnim = null;
      // الكرات المساعدة الواصلة لخط الخطر تختفي بلا ضرر (هي هدايا لا قنابل)
      helpers = helpers.filter((h) => brickY(h.r) + BRICK_R < DANGER_Y);
      // أي طوبة تجاوزت خط الخطر = خسارة المرحلة
      if (bricks.some((b) => b.hp > 0 && brickY(b.r) + BRICK_R >= DANGER_Y)) {
        state = "over";
        loseT = 0;
        ctx.sfx.miss();
        return;
      }
      if (bricksLeft() === 0) { checkCleared(); return; }
      state = "aim";
      hud();
    }

    /* ---- الفيزياء: قطار كرات على مسار واحد — كل كرة تُستهلك مع الرقم ----
       الكرات ترتد عن الجدران والسقف فقط (تبقى في المسار)، وكل كرة
       تصيب طوبة تُنقصها 1 وتختفي؛ الفائض عن رقم الطوبة يمرّ للطوبة
       التي بعدها، وما نجح يصعد للسقف ويرتد ثم يعود للقاعدة */
    function stepBalls(dt) {
      for (const ball of balls) {
        ball.age = (ball.age || 0) + dt;
        if (ball.age > 30) { ball.alive = false; continue; } // صمام أمان لا علق فيه
        const dist = Math.hypot(ball.vx, ball.vy) * dt;
        const steps = Math.max(1, Math.ceil(dist / 6));
        for (let s = 0; s < steps && ball.alive !== false; s += 1) {
          ball.x += (ball.vx * dt) / steps;
          ball.y += (ball.vy * dt) / steps;
          // الجدران الجانبية: ارتداد
          if (ball.x < WALL_L + BALL_R) { ball.x = WALL_L + BALL_R; ball.vx = Math.abs(ball.vx); ctx.sfx.tap(); }
          else if (ball.x > WALL_R - BALL_R) { ball.x = WALL_R - BALL_R; ball.vx = -Math.abs(ball.vx); ctx.sfx.tap(); }
          // السقف: الكرة ترتد وتهجم على الطوب من جديد
          if (ball.y < BALL_R + 2) { ball.y = BALL_R + 2; ball.vy = Math.abs(ball.vy); ctx.sfx.tap(); }
          // العودة إلى المضرب: الكرة الناجية تُجمع عند خط القاعدة
          if (ball.y > LAUNCH_Y + 26) {
            ball.alive = false;
            rings.push({ x: ball.x, y: LAUNCH_Y + 12, r: 12, t: 0.14, color: "#3fd8ff" });
            break;
          }
          /* الطوب: كل كرة تُنقص الطوبة 1 وتُستهلك هي نفسها (تختفي مع
             الرقم) — إن كان عدد الكرات الذاهبة للطوبة أعلى من رقمها
             فالباقي ينتقل إلى الطوبة التالية: حسابٌ محض بلا تشتت */
          for (const b of bricks) {
            if (b.hp <= 0) continue;
            const bx = cellX(b.c);
            const by = brickY(b.r);
            const dx = ball.x - bx;
            const dy = ball.y - by;
            const rr = BALL_R + BRICK_R;
            if (dx * dx + dy * dy < rr * rr) {
              b.hp -= 1;
              b.pulse = 1;
              ball.alive = false; // استُهلكت مع الرقم
              /* شرارة ابتلاع صغيرة عند موضع الالتقاء */
              rings.push({ x: ball.x, y: ball.y, r: 10, t: 0.12, color: "#ffd23f" });
              parts.push({
                x: ball.x, y: ball.y,
                vx: (Math.random() - 0.5) * 140, vy: -50 - Math.random() * 90,
                life: 0.3, h: 45,
              });
              if (b.hp <= 0) { destroyBrick(b); checkCleared(); }
              else ctx.sfx.tap();
              break;
            }
          }
          if (ball.alive === false) break;
          /* الكرات المساعدة: إصابتها تفعّلها — المضاعفة ×2 لا تستهلك
             الكرة بل تنشطرها لمرة واحدة، والبقية (قنبلة/ثلج/سرعة)
             تستهلك الكرة كما قبل */
          for (const h of helpers) {
            const dx = ball.x - cellX(h.c);
            const dy = ball.y - brickY(h.r);
            const rr = BALL_R + BRICK_R * 0.92;
            if (dx * dx + dy * dy < rr * rr) {
              if (h.kind !== "multi") ball.alive = false;
              hitHelper(h, ball);
              break;
            }
          }
        }
      }
      balls = balls.filter((b) => b.alive !== false);
    }

    /* ---- حلقة اللعبة ---- */
    function step(dt) {
      time += dt;
      /* الخسارة: مهلة قصيرة لرؤية الوصول ثم نافذة الخسارة الموحدة */
      if (state === "over") {
        loseT += dt;
        if (loseT >= 0.75) {
          state = "reported";
          ctx.onLose({
            units: stages,
            canRevive: true,
            reviveNote: t("breakout.rescue"),
          });
        }
      }
      if (paused) { draw(); return; }

      if (state === "aim") {
        if (keys.left) aimAngle -= 1.6 * dt;
        if (keys.right) aimAngle += 1.6 * dt;
        aimAngle = clamp(aimAngle, -Math.PI + 0.26, -0.26);
      }

      if (state === "firing") {
        fireTimer += dt;
        while (fireTimer >= FIRE_EVERY && magazine > 0) {
          fireTimer -= FIRE_EVERY;
          spawnBall();
        }
        stepBalls(dt);
        // انتهاء الرصاصة: أُطلقت كل الكرات ولا كرة طائرة → نزول الطوب
        if (magazine <= 0 && balls.length === 0) startDescent();
      } else if (state === "descending" && descentAnim) {
        descentAnim.t += dt;
        const p = Math.min(1, descentAnim.t / DESCEND_T);
        descent = descentAnim.from + (descentAnim.to - descentAnim.from) * (1 - Math.pow(1 - p, 3));
        if (p >= 1) finishDescent();
      }

      // مؤثرات
      for (const q of parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.life -= dt; }
      parts = parts.filter((q) => q.life > 0);
      for (const r of rings) r.t += dt;
      rings = rings.filter((r) => r.t < 0.4);
      for (const tag of tags) { tag.t += dt; }
      tags = tags.filter((tt) => tt.t < 0.9);
      for (const b of bricks) if (b.pulse > 0) b.pulse = Math.max(0, b.pulse - dt * 4);

      draw();
    }

    /* ---- الرسم ---- */

    /** كرة ثلاثية الأبعاد لامعة: تدرج شعاعي + لمعة + توهج */
    function glossyBall(x, y, r, hue, sat, glow) {
      g.save();
      g.shadowColor = `hsl(${hue}, ${sat}%, 55%)`;
      g.shadowBlur = glow;
      const grad = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r);
      grad.addColorStop(0, `hsl(${hue}, ${sat}%, 82%)`);
      grad.addColorStop(0.45, `hsl(${hue}, ${sat}%, 58%)`);
      grad.addColorStop(1, `hsl(${hue}, ${sat}%, 26%)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      g.restore();
      // اللمعة البيضاء الصغيرة أعلى اليسار (مظهر 3D لامع)
      g.save();
      g.globalAlpha = 0.85;
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.2, r * 0.13, -0.6, 0, TAU);
      g.fill();
      g.restore();
    }

    function drawBrick(b) {
      const x = cellX(b.c);
      const y = brickY(b.r);
      const v = Math.max(1, b.hp);
      const { h, s } = tier(v);
      const r = BRICK_R * (1 + (b.pulse > 0 ? b.pulse * 0.08 : 0));
      glossyBall(x, y, r, h, s, 12);
      // الرقم داخل الطوبة: أبيض عريض بحد داكن للوضوح
      g.save();
      const fs = v >= 100 ? r * 0.56 : v >= 10 ? r * 0.66 : r * 0.86;
      g.font = `900 ${fs}px system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 3;
      g.strokeStyle = "rgba(10,10,22,.8)";
      g.strokeText(String(v), x, y + 1);
      g.fillStyle = "rgba(255,255,255,.97)";
      g.fillText(String(v), x, y + 1);
      g.restore();
    }

    function drawHelper(h) {
      const x = cellX(h.c);
      const y = brickY(h.r);
      if (h.kind === "multi") {
        glossyBall(x, y, BRICK_R * 0.62, 145, 95, 16);
        icon(x, y, "×2", "#04150c");
      } else if (h.kind === "speed") {
        glossyBall(x, y, BRICK_R * 0.62, 48, 100, 16);
        icon(x, y, "×2", "#2a1400");
      } else if (h.kind === "snow") {
        glossyBall(x, y, BRICK_R * 0.62, 210, 95, 16);
        icon(x, y, String(h.n), "#031018");
      } else {
        const hue = h.mag === 10 ? 350 : 25;
        glossyBall(x, y, BRICK_R * 0.62, hue, 95, 18);
        icon(x, y, String(h.mag), "#2a0008");
        // أشعة صغيرة حول قنبلة الانفجار
        g.save();
        g.strokeStyle = "rgba(255,255,255,.6)";
        g.lineWidth = 2;
        for (let i = 0; i < 6; i += 1) {
          const a = (TAU * i) / 6 + 0.4;
          g.beginPath();
          g.moveTo(x + Math.cos(a) * BRICK_R * 0.74, y + Math.sin(a) * BRICK_R * 0.74);
          g.lineTo(x + Math.cos(a) * BRICK_R * 1.0, y + Math.sin(a) * BRICK_R * 1.0);
          g.stroke();
        }
        g.restore();
      }
    }

    function icon(x, y, text, color) {
      g.save();
      g.font = "900 15px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = color;
      g.fillText(text, x, y + 1);
      g.restore();
    }

    /** الليزر المتقطع: مسار الكرات المتوقع مع ارتدادات عن الجدران والسقف */
    function drawAimLaser() {
      if (state !== "aim") return;
      let x = LAUNCH_X;
      let y = LAUNCH_Y - 16;
      let dx = Math.cos(aimAngle);
      let dy = Math.sin(aimAngle);
      let traveled = 0;
      let bounces = 0;
      g.save();
      g.strokeStyle = "rgba(63,216,255,.85)";
      g.shadowColor = "#3fd8ff";
      g.shadowBlur = 10;
      g.lineWidth = 2.4;
      g.setLineDash([12, 13]);
      g.lineDashOffset = -time * 60; // حركة لطيفة تجعل الليزر حيًا
      g.beginPath();
      g.moveTo(x, y);
      while (traveled < 760 && bounces < 3) {
        // مسافة حتى جدار/سقف (الكرة ترتد عنهما)
        let tWall = Infinity;
        let tTop = Infinity;
        if (dx > 0) tWall = (WALL_R - BALL_R - x) / dx;
        else if (dx < 0) tWall = (WALL_L + BALL_R - x) / dx;
        if (dy < 0) tTop = (BALL_R + 2 - y) / dy;
        const t = Math.max(0.001, Math.min(tWall, tTop));
        x += dx * t;
        y += dy * t;
        g.lineTo(x, y);
        traveled += t;
        if (t === tTop) dy = -dy; // ارتداد عن السقف: المسار يهاجم الطوب مجددًا
        else dx = -dx;            // ارتداد عن الجدار
        bounces += 1;
      }
      g.stroke();
      g.restore();
      // دائرة تصويب في نهاية المسار
      g.save();
      g.globalAlpha = 0.6 + 0.3 * Math.sin(time * 5);
      g.strokeStyle = "#3fd8ff";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 9, 0, TAU);
      g.stroke();
      g.restore();
    }

    function drawBase() {
      /* القاعدة/المدفع: لوح لامع متوهج */
      g.save();
      g.shadowColor = "#00e5ff";
      g.shadowBlur = 18;
      const grad = g.createLinearGradient(0, LAUNCH_Y - 14, 0, LAUNCH_Y + 18);
      grad.addColorStop(0, "#9ff6ff");
      grad.addColorStop(0.5, "#19b7d8");
      grad.addColorStop(1, "#0a5e78");
      g.fillStyle = grad;
      roundBar(LAUNCH_X - 62, LAUNCH_Y - 12, 124, 26, 13);
      g.restore();
      /* فتحة المدفع تتجه نحو زاوية التصويب */
      g.save();
      g.translate(LAUNCH_X, LAUNCH_Y - 4);
      g.rotate(aimAngle + Math.PI / 2);
      g.shadowColor = "#3fd8ff";
      g.shadowBlur = 14;
      g.fillStyle = "#0e6d84";
      roundBar(-11, -30, 22, 32, 10);
      g.restore();
      /* قطار الكرات على القاعدة: عينة من المخزن + العدد */
      const stock = Math.max(0, ballsShown());
      const show = Math.min(stock, 10);
      for (let i = 0; i < show; i += 1) {
        glossyBall(LAUNCH_X - (show - 1) * 7 + i * 14, LAUNCH_Y - 26, 7, 45, 100, 10);
      }
      g.save();
      g.font = "900 15px system-ui, sans-serif";
      g.textAlign = "center";
      g.fillStyle = "rgba(255,255,255,.95)";
      g.shadowColor = "rgba(0,0,0,.6)";
      g.shadowBlur = 6;
      g.fillText(String(stock), LAUNCH_X, LAUNCH_Y + 34);
      g.restore();
    }

    function roundBar(x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
      g.fill();
    }

    function draw() {
      const k = stageView.unit;
      g.setTransform(k, 0, 0, k, 0, 0);
      /* خلفية متدرجة داكنة بنجوم خفيفة */
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#070716");
      bg.addColorStop(1, "#0d0d24");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.16)";
      for (let i = 0; i < 26; i += 1) {
        const sx = (i * 97 + 31) % W;
        const sy = (i * 61 + 17) % H;
        g.fillRect(sx, sy, 1.6, 1.6);
      }

      /* الجدران الجانبية */
      g.save();
      g.strokeStyle = "rgba(63,216,255,.35)";
      g.shadowColor = "rgba(63,216,255,.5)";
      g.shadowBlur = 8;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(WALL_L, 0); g.lineTo(WALL_L, H);
      g.moveTo(WALL_R, 0); g.lineTo(WALL_R, H);
      g.stroke();
      g.restore();

      /* خط الخطر فوق القاعدة */
      g.save();
      g.strokeStyle = "rgba(255,77,109,.75)";
      g.shadowColor = "rgba(255,77,109,.8)";
      g.shadowBlur = 8;
      g.setLineDash([9, 8]);
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(WALL_L, DANGER_Y);
      g.lineTo(WALL_R, DANGER_Y);
      g.stroke();
      g.restore();

      drawAimLaser();

      /* الطوب المرقّم والكرات المساعدة */
      for (const b of bricks) if (b.hp > 0) drawBrick(b);
      for (const h of helpers) drawHelper(h);

      /* حلقات الانفجار */
      for (const r of rings) {
        const p = r.t / 0.4;
        g.save();
        g.globalAlpha = Math.max(0, 1 - p) * 0.9;
        g.strokeStyle = r.color;
        g.shadowColor = r.color;
        g.shadowBlur = 12;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(r.x, r.y, Math.max(4, r.r * (0.3 + 0.7 * p)), 0, TAU);
        g.stroke();
        g.restore();
      }

      /* الشرارات */
      for (const q of parts) {
        g.globalAlpha = Math.max(0, q.life * 2);
        g.fillStyle = `hsl(${q.h}, 95%, 65%)`;
        g.fillRect(q.x - 2, q.y - 2, 4, 4);
      }
      g.globalAlpha = 1;

      /* كرات الرصاصة: لامعة مع أثر خفيف */
      for (const ball of balls) {
        g.save();
        g.globalAlpha = 0.3;
        g.fillStyle = "#ffd23f";
        g.beginPath();
        g.arc(ball.x - ball.vx * 0.012, ball.y - ball.vy * 0.012, BALL_R * 0.7, 0, TAU);
        g.fill();
        g.restore();
        glossyBall(ball.x, ball.y, BALL_R, 45, 100, 12);
      }

      drawBase();

      /* النصوص الطائرة (الكرات المساعدة) */
      for (const tag of tags) {
        const p = tag.t / 0.9;
        g.save();
        g.globalAlpha = Math.max(0, 1 - p);
        g.font = "900 20px system-ui, sans-serif";
        g.textAlign = "center";
        g.fillStyle = tag.color;
        g.shadowColor = "rgba(0,0,0,.7)";
        g.shadowBlur = 6;
        g.fillText(tag.text, tag.x, tag.y - p * 34);
        g.restore();
      }

      /* تلميح التصويب قبل أول إطلاق */
      if (firstShot && state === "aim") {
        const a = 0.55 + 0.45 * Math.sin(time * 4);
        g.save();
        g.globalAlpha = clamp(a, 0.3, 1);
        g.font = "800 16px system-ui, sans-serif";
        g.textAlign = "center";
        g.fillStyle = "#3fd8ff";
        g.fillText(t("breakout.aimHint"), W / 2, H - 46);
        g.restore();
      }

      if (state === "over") {
        g.fillStyle = "rgba(5,5,14,.45)";
        g.fillRect(0, 0, W, H);
      }
    }

    /* ---- الإدخال: سحب للتصويب، إفلات للإطلاق ---- */
    function pointerPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
    }
    function updateAim(e) {
      const p = pointerPos(e);
      const dx = p.x - LAUNCH_X;
      const dy = p.y - LAUNCH_Y;
      let a = Math.atan2(dy, dx);
      if (a > 0) a = dx >= 0 ? -0.26 : -Math.PI + 0.26; // تحت القاعدة؟ حد أقصى مائل
      aimAngle = clamp(a, -Math.PI + 0.26, -0.26);
    }
    function onDown(e) {
      e.preventDefault();
      if (paused) return;
      if (state === "aim") { aiming = true; updateAim(e); }
    }
    function onMove(e) {
      if (aiming && state === "aim" && !paused) updateAim(e);
    }
    function onUp(e) {
      if (!aiming) return;
      aiming = false;
      if (state === "aim" && !paused) { updateAim(e); fire(); }
    }
    function onKey(e, down) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = down && !paused;
      if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = down && !paused;
      if (down && e.code === "Space" && state === "aim" && !paused) { e.preventDefault(); fire(); }
    }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", () => { aiming = false; });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    function onKeyDown(e) { onKey(e, true); }
    function onKeyUp(e) { onKey(e, false); }

    return {
      start() { stages = 0; skill = 1; startStage(1); loop.start(); },
      stop() {
        loop.stop();
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        stageView.destroy();
      },
      /* إيقاف مؤقت خلف نوافذ المنصة (شاشة الفاصل/الانسحاب) */
      pause() { paused = true; },
      /* استئناف اللعب: بعد شاشة الفاصل تبدأ المرحلة التالية */
      resume() {
        paused = false;
        if (state === "stageclear") startStage(stages + 1);
      },
      /* الإنقاذ بعد إعلان الخسارة: يعيد الطوب 3 درجات للأعلى ويكمل —
         ويخفف الصعوبة التكيفية قليلًا لمنح العائد فرصة */
      revive() {
        if (state !== "over" && state !== "reported") return;
        descent = Math.max(0, descent - ROW_STEP * 3);
        helpers = helpers.filter((h) => brickY(h.r) + BRICK_R < DANGER_Y);
        balls = [];
        loseT = 0;
        skill = Math.max(0.85, skill - 0.1);
        state = "aim";
        hud();
      },
    };
  },
};
