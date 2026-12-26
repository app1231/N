/* ============================================================
   لعبة: الطائر النيون — رحلة داخل نفق كرتوني 3D
   ------------------------------------------------------------
   - النفق تضاريس ثابتة في العالم: تمرّ أمام الطائر بسلاسة تامة
     بتموج ناعم بطيء — لا تعرّج حاد ولا اهتزاز ولا قفزات،
     الشكل نفسه يبقى ثابتًا وهو ينزلق فقط مثل تلال حقيقية
   - النفق أعرض وأعلى: فتحة الممر كبيرة جدًا من أول مرحلة (360px)
     وتبقى عريضة حتى آخر المراحل (حد أدنى 250px) — الطائر يظهر
     في منتصف الممر بعيدًا عن السقف فلا يلمسه مع أول ضغطات
   - حبوب القمح كبيرة جدًا (تُلتقط بمرور قريب بلا تصويب دقيق)
     ومتباعدة عن بعضها وعلى مستويات غير متساوية — بعضها قريب
     من الحواف والمرتفعات طُعمًا مغريًا
   - النفق غني بالتعارضات في كل الاتجاهات (لا ممل):
       * صخور أرضية بثلاثة أحجام: صغيرة ومتوسطة وصخور عملاقة
       * صخور علوية معلقة من السقف من أول مرحلة وبأحجام مختلفة
       * عوارض عائمة في منتصف الممر: المرور فوقها أو تحتها
       * من المرحلة الثانية توليفات نسج لطيفة (أرضي + علوي قريبان)
   - البيئات تدور مع المراحل وتزداد صعوبة:
       tunnel : نفق صخري — أرض خضراء عليها صخور بأحجام مختلفة
                وأشجار كرتونية + صخور علوية من السقف + صخور
                عائمة في المنتصف: كل اصطدام يفقد الطائر محاولة
       forest : غابة — أشجار من الأرض وأغصان متدلية + جذوع
                خشبية عائمة في المنتصف
       drain  : مجاري — صناديق خرسانية بارزة من الأرض والسقف
                وعوارض خرسانية معلقة في المنتصف
       city   : مدينة — شارع بسيارات بأحجام مختلفة وأعمدة
                تحمل لوحات إعلانية معلقة من الأعلى + جسور
                حديدية في المنتصف يصطدم بها الطائر
   - نظام المحاولات (الأرواح): 2 + رقم المرحلة مع ومضة حماية
     بعد كل اصطدام، وإعلان المتابعة يعيد الطائر للعب
   - المرحلة تكتمل بجمع 100 حبة إضافية (الحصاد التراكمي)
   ============================================================ */
import { mountCanvas, createLoop, neonCircle, roundPath } from "./engine.js";
import { t } from "../i18n.js";

const W = 420;
const H = 640;
const R = 9;                 // نصف قطر جسم الطائر (للتصادم)
const GRAVITY = 1224;
const FLAP = -380;           // رفرفة ألطف: صعود أقل لكل ضغطة (تحكم أعلى ورأس أمان أكبر تحت السقف)
const GRAIN_R = 15;          // نصف قطر حبة القمح الكبيرة جدًا (سهلة الالتقاط)
const SEG = 130;             // طول قطعة الممر بين نقطة وأخرى
const ENVS = ["tunnel", "forest", "drain", "city"];
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* إعدادات المرحلة n: السرعة تزيد، الممر يبقى عريضًا ومرتفعًا مع تضييق
   لطيف جدًا، تموج التضاريس يتعاظم بنعومة، والعوائق تقترب — صعوبة متصاعدة */
function stageConf(n) {
  const k = n - 1;
  return {
    n,
    env: ENVS[k % ENVS.length],
    target: 100 * n,
    lives: 2 + n,
    speed: Math.min(330, 150 + k * 14),     // سرعة التمرير الأفقي
    gap: Math.max(250, 360 - k * 10),       // ارتفاع فتحة الممر: أعرض وأعلى من أول مرحلة
    obGap: Math.max(230, 380 - k * 22),     // تباعد العوائق
  };
}

export default {
  id: "flappy",
  hudLabelKey: "play.stages",
  economy: { milestoneStart: 1, milestoneEvery: 1, milestoneReward: 3 },

  mount(host, ctx) {
    const stageView = mountCanvas(host, { worldW: W, worldH: H });
    const { canvas, g } = stageView;
    const loop = createLoop(step);

    let state = "idle";       // idle | ready | play | stageclear | over
    let paused = false;
    let conf = stageConf(1);
    let stages = 0;
    let grainCount = 0;
    let lives = conf.lives;

    /* نفق ثابت: لا حاجة لأي مخزن نقاط — كل إحداثي يُحسب مباشرة */

    /* ممر الانطلاق: منطقة عريضة مثبتة في إحداثي العالم عند بداية كل
       مرحلة وعند العودة بعد الاصطدام — سقفها أعلى بكثير فلا يمكن
       لمس السقف مع أول ضغطات مهما تتابعت، وتنعمد ناعمًا إلى الوضع الطبيعي */
    let runwayWX = 0;

    /* العوائق: صخور/أشجار/صناديق/أعمدة إعلانية + سيارات متحركة */
    let obstacles = [];
    let nextObX = 0;
    let carTimer = 2;

    /* حبوب القمح الكبيرة المتباعدة */
    let grains = [];
    let grainCursor = 0;

    let bx = 110, by = H / 2, vy = 0;
    let invuln = 0;
    let flashT = 0;
    let scrollX = 0;
    let wavePhase = 0;
    let time = 0;
    let squashT = 0;
    let wingPhase = 0;
    let wingT = 0;
    let pending = 0;
    const trail = [];
    let puffs = [];
    let sparks = [];

    /* نجوم/يراعات الخلفية */
    const stars = Array.from({ length: 44 }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: 0.25 + Math.random() * 0.75,
      ph: Math.random() * 6.28,
    }));

    /* ---------- نفق ثابت يمرّ بسلاسة ---------- */
    /* التضاريس دالة حتمية من إحداثي العالم wx: لكل نقطة شكل ثابت
       لا يتغير أبدًا — ومجموعة موجتين بطيئتين غير متزامنتين تعطي
       تلالًا ناعمة لا تعرّج حادًا ولا اهتزازًا */
    function ridge(wx, amp) {
      return (Math.sin(wx * 0.0085 + 1.7) * 0.62 + Math.sin(wx * 0.0142 + 4.2) * 0.38) * amp;
    }
    /* نعومة طفيفة على حافتي السقف والأرض — عضوية بلا حدة */
    function ripple(wx) {
      return Math.sin(wx * 0.031 + 2.4) * 3.6;
    }

    /* ارتفاع إضافي للسقف داخل ممر الانطلاق: ذروة عند نقطة البداية
       وينعدم بسلاسة تامة (مشتقة صفرية عند الطرفين) قبلها وبعدها —
       شكل مثبت في العالم يمرّ مع التمرير بلا أي قفزة */
    function runwayBoost(wx) {
      const d = wx - runwayWX;
      const B = 72;
      const ss = (e) => e * e * (3 - 2 * e);
      if (d < 0) { const e = clamp(-d / 260, 0, 1); return B * (1 - ss(e)); }
      const e = clamp(d / 820, 0, 1);
      return B * (1 - ss(e));
    }

    /** سقف وأرض الممر عند إحداثي x — حساب مباشر من إحداثي العالم:
        تضاريس ثابتة تمامًا تمرّ أمام الطائر بتموج ناعم متصل بلا
        أي عقد استيفاء — منحنى انسيابي من أول بكسل لآخره.
        الممر عريض ومرتفع: سقفه بعيد عن نقطة الانطلاق دائمًا */
    function corridorAt(x) {
      const gapHalf = conf.gap / 2;
      const wx = scrollX + x;                 // إحداثي العالم الثابت
      let mid, amp, lo, hi;
      if (conf.env === "city") {
        /* شوارع المدينة منخفضة بشبه استواء — السيارات على الطريق */
        mid = H - 120 - gapHalf;
        amp = 22;
        lo = H - 144 - gapHalf;
        hi = H - 96 - gapHalf;
      } else if (conf.env === "drain") {
        mid = H / 2 - 10;
        amp = 30 + conf.n * 2;
        lo = H / 2 - 70;
        hi = H / 2 + 50;
      } else {
        /* النفق والغابة: مركز الممر منخفض — سقف عالٍ بعيد يمنح
           الطائر رأس أمان كبير عند الانطلاق وأول الرفرفات */
        mid = H / 2 + 46;
        amp = 42 + conf.n * 7;
        lo = 110 + gapHalf;
        hi = H - 80 - gapHalf;
      }
      amp = Math.min(amp, 104, hi - mid, mid - lo);
      const c = clamp(mid + ridge(wx, amp), lo, hi);
      const boost = runwayBoost(wx);
      return {
        top: clamp(c - gapHalf + ripple(wx) - boost, 48, H - 130),
        bottom: clamp(c + gapHalf + ripple(wx * 1.21 + 40), 150, H - 48),
      };
    }

    /** منتصف الممر العمودي عند إحداثي x — نقطة الظهور الآمنة:
        أبعد ما يمكن عن السقف والأرض معًا */
    function corridorCenterAt(x) {
      const c = corridorAt(x);
      return clamp((c.top + c.bottom) / 2 + 10, c.top + R * 4, c.bottom - R * 4);
    }

    /* ---------- العوائق حسب البيئة ----------
       تعيد العرض الأفقي المستهلك (التوليفات تستهلك مساحة إضافية)
       حتى يحافظ جدول التوليد على فاصل عادل بعد كل عائق */
    function spawnObstacleAt(x) {
      const c = corridorAt(x);
      const open = c.bottom - c.top;
      let used = 0;
      if (conf.env === "tunnel") {
        /* النفق الصخري غني بالتعارضات: صخور أرضية بثلاثة أحجام
           (صغيرة/متوسطة/عملاقة) وأشجار كرتونية على الأرض الخضراء،
           صخور علوية معلقة من السقف من أول مرحلة، وعوارض صخرية
           عائمة في منتصف الممر — كل اصطدام يفقد الطائر محاولة */
        const roll = Math.random();
        if (roll < 0.26) {
          /* صخرة أرضية بحجم عشوائي من ثلاث فئات */
          const sz = Math.random();
          let w, hf;
          if (sz < 0.34) { w = 26 + Math.random() * 16; hf = 0.13 + Math.random() * 0.07; }       // صغيرة
          else if (sz < 0.78) { w = 44 + Math.random() * 26; hf = 0.20 + Math.random() * 0.12; }  // متوسطة
          else { w = 66 + Math.random() * 30; hf = 0.28 + Math.random() * 0.16; }                 // عملاقة
          obstacles.push({
            kind: "rock", x, w, side: "bottom",
            h: Math.max(22, open * hf),
            seed: Math.random() * 1000,
          });
        } else if (roll < 0.46) {
          /* شجرة كرتونية تقف على أرض النفق */
          obstacles.push({
            kind: "tree", x, w: 42 + Math.random() * 22, side: "bottom",
            h: Math.max(44, open * (0.26 + Math.random() * 0.2)),
            seed: Math.random() * 1000,
          });
        } else if (roll < 0.70) {
          /* صخرة علوية معلقة من السقف — من أول مرحلة وبحجمين */
          const sz = Math.random();
          let w, hf;
          if (sz < 0.4) { w = 26 + Math.random() * 14; hf = 0.14 + Math.random() * 0.08; }        // سنّ صغيرة
          else { w = 42 + Math.random() * 26; hf = 0.22 + Math.random() * 0.18; }                 // كتلة علوية
          obstacles.push({
            kind: "stal", x, w, side: "top",
            h: Math.max(26, open * hf),
            seed: Math.random() * 1000,
          });
        } else {
          /* عارضة صخرية عائمة في منتصف النفق: مرور فوقها أو تحتها */
          spawnFloat(x, open);
        }
        /* من المرحلة الثانية: توليفة نسج لطيفة — عائق أرضي + علوي قريبان
           بارتفاعات محدودة تبقي ممرًا حرًا واسعًا بينهما */
        if (conf.n >= 2 && Math.random() < Math.min(0.4, 0.12 + conf.n * 0.05)) {
          const x2 = x + 132 + Math.random() * 58;
          const c2 = corridorAt(x2);
          const open2 = c2.bottom - c2.top;
          const topSide = Math.random() < 0.5;
          obstacles.push({
            kind: topSide ? "stal" : "rock", x: x2, w: 34 + Math.random() * 18,
            side: topSide ? "top" : "bottom",
            h: Math.max(26, open2 * (0.16 + Math.random() * 0.1)),
            seed: Math.random() * 1000,
          });
          used = 190;
        }
      } else if (conf.env === "forest") {
        /* الغابة: شجرة من الأرض (جذع + تاج) أو غصن متدلي من الأعلى،
           وأحيانًا جذع خشبي عائم في منتصف الممر */
        if (Math.random() < 0.18) {
          spawnFloat(x, open);
        } else {
          const side = Math.random() < 0.62 ? "bottom" : "top";
          obstacles.push({
            kind: "tree", x, w: 42 + Math.random() * 22, side,
            h: Math.max(38, open * (0.3 + Math.random() * 0.24)),
            seed: Math.random() * 1000,
          });
        }
      } else if (conf.env === "drain") {
        /* المجاري: صناديق خرسانية بارزة من الأرض أو السقف
           وعارضة خرسانية معلقة في المنتصف أحيانًا */
        if (Math.random() < 0.15) {
          spawnFloat(x, open);
        } else {
          const side = Math.random() < 0.5 ? "top" : "bottom";
          obstacles.push({
            kind: "duct", x, w: 46 + Math.random() * 26, side,
            h: Math.max(36, open * (0.24 + Math.random() * 0.26)),
            seed: Math.random() * 1000,
          });
          if (conf.n >= 2 && Math.random() < 0.25) {
            obstacles.push({
              kind: "duct", x: x + 84 + Math.random() * 40, w: 46 + Math.random() * 26,
              side: side === "top" ? "bottom" : "top",
              h: Math.max(36, open * (0.22 + Math.random() * 0.26)),
              seed: Math.random() * 1000,
            });
            used = 130;
          }
        }
      } else {
        /* المدينة: عمود بلوحة إعلانية معلقة من الأعلى، أو جسر حديدي
           في منتصف الشارع يمرّ فوقه الطائر أو تحته */
        if (Math.random() < 0.15) {
          spawnFloat(x, open);
        } else {
          const boardW = 62 + Math.random() * 26;
          obstacles.push({
            kind: "bill", x, w: boardW, side: "top",
            h: Math.max(46, open * (0.3 + Math.random() * 0.24)),
            seed: Math.random() * 1000,
            hue: [190, 320, 45, 140, 260][Math.floor(Math.random() * 5)],
          });
        }
      }
      clearGrainsNear(x, 210 + used);   // لا حبة داخل عائق وُلّد بعدها
      return used;
    }

    /* عارضة عائمة في منتصف الممر: لوح ثابت في إحداثيات العالم يطفو
       طفوًا ناعمًا بطيئًا حول مركز الممر — المرور فوقه أو تحته دائمًا
       مضمون: سماكته وانحرافه مقيّدان بهوامش عادلة على الجانبين */
    function spawnFloat(x, open) {
      obstacles.push({
        kind: "float", x, w: 64 + Math.random() * 44,
        h: 26 + Math.random() * 16,               // سماكة العارضة
        off: (Math.random() * 2 - 1) * open * 0.14,  // انحراف عن مركز الممر
        bob: 3 + Math.random() * 3,               // سعة الطفو الناعم
        seed: Math.random() * 1000,
        hue: [190, 320, 45, 140, 260][Math.floor(Math.random() * 5)],
      });
    }

    /* المدينة: سيارات متنوعة الأحجم تسير في الشارع */
    const CAR_COLORS = ["#ff4d6d", "#3fd8ff", "#ffd23f", "#a86bff", "#39ff9e", "#ff9e4d"];
    function spawnCar() {
      const w = 48 + Math.random() * 46;
      obstacles.push({
        kind: "car", x: W + 90, w, h: 22 + w * 0.28,
        extra: 40 + Math.random() * 90,
        color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
        truck: Math.random() < 0.25,
      });
    }

    /* مستطيلات التصادم للعائق (تُحسب مع الممر الحالي) */
    function rectsOf(o) {
      if (o.kind === "car") {
        return [{ x: o.x + 3, y: o.y - o.h, w: o.w - 6, h: o.h }];
      }
      if (o.kind === "float") {
        /* العارضة العائمة: تطفو حول مركز الممر بطفو ناعم بطيء */
        const c = corridorAt(o.x + o.w / 2);
        const cy = (c.top + c.bottom) / 2 + o.off + Math.sin(time * 1.7 + o.seed) * o.bob;
        return [{ x: o.x + 2, y: cy - o.h / 2, w: o.w - 4, h: o.h }];
      }
      const c = corridorAt(o.x + o.w / 2);
      if (o.side === "top") {
        if (o.kind === "bill") {
          return [
            { x: o.x + o.w / 2 - 5, y: c.top, w: 10, h: Math.max(0, o.h - 26) },
            { x: o.x, y: c.top + Math.max(0, o.h - 26), w: o.w, h: 26 },
          ];
        }
        return [{ x: o.x, y: c.top, w: o.w, h: o.h }];
      }
      if (o.kind === "tree") {
        /* التاج جزء من الشجرة: التصادم يشمل أعلى التاج */
        return [{ x: o.x, y: c.bottom - o.h - 14, w: o.w, h: o.h + 14 }];
      }
      return [{ x: o.x, y: c.bottom - o.h, w: o.w, h: o.h }];
    }

    /* إزالة أي حبة كبيرة تقاطعت مع عائق وُلّد بعد توليدها —
       تُحذف بصمت وهي خارج الشاشة فلا تُرى داخل صخرة أو شجرة */
    function clearGrainsNear(x, span) {
      for (const o of obstacles) {
        if (o.x > x + span || o.x + o.w < x - span) continue;
        for (const gr of grains) {
          if (gr.taken || gr.x < o.x - GRAIN_R - 6 || gr.x > o.x + o.w + GRAIN_R + 6) continue;
          for (const r of rectsOf(o)) {
            if (gr.x > r.x - GRAIN_R - 6 && gr.x < r.x + r.w + GRAIN_R + 6 && gr.y > r.y - GRAIN_R - 6 && gr.y < r.y + r.h + GRAIN_R + 6) { gr.taken = true; break; }
          }
        }
      }
    }

    /* ---------- حبوب القمح الكبيرة المتباعدة ---------- */
    function spawnGrain(gx) {
      const c = corridorAt(gx);
      const lo = c.top + 34;
      const hi = c.bottom - 34;
      if (hi - lo < 40) return;
      let y;
      if (Math.random() < 0.3) {
        /* طُعم قريب من الحواف والمرتفعات */
        y = Math.random() < 0.5 ? lo + Math.random() * 16 : hi - Math.random() * 16;
      } else {
        y = lo + Math.random() * (hi - lo);
      }
      /* تجنّب حبة داخل عائق (هامش بحجم الحبة الكبيرة) */
      const pad = GRAIN_R + 6;
      for (let tryN = 0; tryN < 3; tryN += 1) {
        let blocked = false;
        for (const o of obstacles) {
          if (o.x > gx + 36 || o.x + o.w < gx - 36) continue;
          for (const r of rectsOf(o)) {
            if (gx > r.x - pad && gx < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) { blocked = true; break; }
          }
          if (blocked) break;
        }
        if (!blocked) { grains.push({ x: gx, y, taken: false }); return; }
        y = lo + Math.random() * (hi - lo);
      }
    }

    /* ---------- دورة المراحل ---------- */
    function startStage(n) {
      conf = stageConf(n);
      lives = conf.lives;
      obstacles = [];
      nextObX = W + 240;
      carTimer = 2.2;
      grains = [];
      grainCursor = W + 150;
      sparks = [];
      puffs = [];
      trail.length = 0;
      by = corridorCenterAt(bx);   // ظهور آمن في منتصف الممر — بعيد عن السقف
      runwayWX = scrollX + bx;     // ممر انطلاق عريض أمام الطائر
      vy = 0;
      invuln = 1.0;
      state = "play";
      hud();
    }

    function reset() {
      conf = stageConf(1);
      stages = 0;
      grainCount = 0;
      lives = conf.lives;
      scrollX = 0;               // تصفير العالم ليبدأ النفق من بدايته
      obstacles = [];
      nextObX = W + 240;
      carTimer = 2.2;
      grains = [];
      grainCursor = W + 150;
      sparks = [];
      puffs = [];
      trail.length = 0;
      bx = 110; by = H / 2 + 40; vy = 0; invuln = 0;
      runwayWX = scrollX + bx;     // أول انطلاقة في الجولة: ممر عريض مضمون
      state = "ready";
      hud();
    }

    function stageClear() {
      state = "stageclear";
      ctx.sfx.win();
      stages += 1;
      hud();
    }

    function finish() {
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = 0;
        ctx.onLose({ units: stages });
      }, 600);
    }

    function hit() {
      if (state !== "play" || invuln > 0) return;
      lives -= 1;
      ctx.sfx.miss();
      flashT = 0.45;
      burst(bx, by, "#ff4d6d");
      hud();
      if (lives <= 0) {
        state = "over";
        finish();
        return;
      }
      invuln = 1.7;
      runwayWX = scrollX + bx;     // فرصة تنفس: ممر عريض حول الطائر بعد الاصطدام
      by = corridorCenterAt(bx);   // العودة إلى منتصف الممر بعد الاصطدام
      vy = 0;
      obstacles = obstacles.filter((o) => o.x > bx + 180);
    }

    function burst(x, y, color) {
      for (let i = 0; i < 10; i += 1) {
        const ang = Math.PI * 2 * i / 10 + Math.random() * 0.5;
        sparks.push({ x, y, vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 120, life: 0.5, color });
      }
    }

    function flap() {
      vy = FLAP;
      squashT = 0.16;
      wingT = 0.42;
      ctx.sfx.flap();
      for (let i = 0; i < 6; i += 1) {
        puffs.push({
          x: bx - R * 0.6 + (Math.random() - 0.5) * 10,
          y: by + R * 0.9,
          vx: -30 - Math.random() * 60,
          vy: 90 + Math.random() * 120,
          r: 1.6 + Math.random() * 2.2,
          life: 0.4,
        });
      }
    }

    function tap() {
      if (state === "ready") { state = "play"; flap(); return; }
      if (state === "play" && !paused) flap();
    }

    /* تصادم دائرة مع مستطيل */
    function hitRect(rx, ry, rw, rh) {
      const cx = clamp(bx, rx, rx + rw);
      const cy = clamp(by, ry, ry + rh);
      const dx = bx - cx, dy = by - cy;
      return dx * dx + dy * dy < R * R;
    }

    /* ---------- الفيزياء والتصادم ---------- */
    function step(dt) {
      if (paused) return;
      time += dt;
      const bgSpeed = state === "play" ? conf.speed : 60;
      for (const s of stars) {
        s.x -= s.z * bgSpeed * dt * 0.4;
        if (s.x < -4) { s.x = W + 4; s.y = Math.random() * H; }
      }
      wavePhase += dt * 2.2;
      wingT = Math.max(0, wingT - dt);
      wingPhase += dt * (wingT > 0 ? 22 : 4.5);
      if (state === "ready") { by = corridorCenterAt(bx) + Math.sin(wavePhase) * 8; draw(); return; }
      if (state !== "play") { draw(); return; }

      trail.push({ x: bx, y: by });
      if (trail.length > 10) trail.shift();
      for (const p of puffs) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
      puffs = puffs.filter((p) => p.life > 0);
      if (squashT > 0) squashT -= dt;

      vy += GRAVITY * dt;
      by += vy * dt;

      /* النفق تضاريس ثابتة: تُرسم من إحداثي العالم مباشرة فتمرّ
         مع السرعة نفسها بسلاسة تامة — شكله لا يتغير أبدًا */
      scrollX += conf.speed * dt;

      /* العوائق: تتحرك مع العالم وتُولَّد أمامًا */
      nextObX -= conf.speed * dt;
      while (nextObX < W + SEG * 1.4) {
        const used = spawnObstacleAt(nextObX);
        nextObX += used + conf.obGap * (0.75 + Math.random() * 0.6);
      }
      /* سيارات المدينة: أسرع من العالم وتتولد بايقاع منتظم */
      if (conf.env === "city") {
        carTimer -= dt;
        if (carTimer <= 0) { spawnCar(); carTimer = Math.max(1.1, 2.2 - conf.n * 0.12) + Math.random() * 1.6; }
      }
      for (const o of obstacles) {
        if (o.kind === "car") {
          o.x -= (conf.speed + o.extra) * dt;
          const c = corridorAt(o.x + o.w / 2);
          o.y = c.bottom;
        } else {
          o.x -= conf.speed * dt;
        }
      }
      obstacles = obstacles.filter((o) => o.x + o.w > -110);

      /* الحبوب: تتقدم مع العالم — كبيرة ومتباعدة على مستويات غير متساوية */
      for (const gr of grains) gr.x -= conf.speed * dt;
      grainCursor -= conf.speed * dt;
      grains = grains.filter((gr) => gr.x > -30 && !gr.taken);
      while (grainCursor < W + 240) {
        spawnGrain(grainCursor);
        grainCursor += 96 + Math.random() * 54;
      }

      /* التقاط الحبوب */
      let picked = false;
      for (const gr of grains) {
        if (gr.taken) continue;
        if (Math.hypot(bx - gr.x, by - gr.y) < R + GRAIN_R) {
          gr.taken = true;
          grainCount += 1;
          ctx.sfx.pop();
          burst(gr.x, gr.y, "#ffd23f");
          picked = true;
        }
      }
      if (picked) hud();
      if (grainCount >= conf.target) { stageClear(); draw(); return; }

      if (invuln > 0) invuln -= dt;
      if (flashT > 0) flashT -= dt;
      for (const q of sparks) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; }
      sparks = sparks.filter((q) => q.life > 0);

      /* التصادم: حواف الممر المتعرّجة + العوائق + السيارات */
      if (invuln <= 0) {
        let collided = false;
        for (const sx of [bx - R * 0.8, bx, bx + R * 0.8]) {
          const c = corridorAt(sx);
          if (by - R < c.top + 2 || by + R > c.bottom - 2) { collided = true; break; }
        }
        if (!collided) {
          for (const o of obstacles) {
            if (o.x > bx + 130 || o.x + o.w < bx - 130) continue;
            for (const r of rectsOf(o)) {
              if (hitRect(r.x, r.y, r.w, r.h)) { collided = true; break; }
            }
            if (collided) break;
          }
        }
        if (collided) hit();
      }
      draw();
    }

    /* ================= الرسم ================= */
    function draw() {
      const k = stageView.unit;
      g.setTransform(k, 0, 0, k, 0, 0);
      drawBackground();
      /* جسم النفق: صلب فوق السقف وتحت الأرض */
      drawCeiling();
      drawFloor();
      /* العوائق ثم الحبوب ثم الطائر */
      for (const o of obstacles) drawObstacle(o);
      for (const gr of grains) drawGrain(gr);
      for (const q of sparks) {
        g.globalAlpha = Math.max(0, q.life * 2);
        g.fillStyle = q.color;
        g.fillRect(q.x - 2, q.y - 2, 4, 4);
        g.globalAlpha = 1;
      }
      for (let i = 0; i < trail.length; i += 1) {
        const p = (i + 1) / trail.length;
        g.globalAlpha = p * 0.25;
        g.fillStyle = "#ffd23f";
        g.beginPath();
        g.arc(trail[i].x, trail[i].y, R * 0.55 * p, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      for (const p of puffs) {
        g.globalAlpha = Math.max(0, p.life * 2.2);
        g.fillStyle = "#3fd8ff";
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      drawRuler();
      const blink = invuln > 0 && Math.floor(invuln * 10) % 2 === 0;
      if (!blink && state !== "over") drawBird();
      if (state === "ready") drawReady();
      if (flashT > 0) {
        g.fillStyle = `rgba(255,77,109,${Math.min(0.3, flashT * 0.5)})`;
        g.fillRect(0, 0, W, H);
      }
    }

    /* ---------- الخلفيات حسب البيئة ---------- */
    function drawBackground() {
      const env = conf.env;
      const bg = g.createLinearGradient(0, 0, 0, H);
      if (env === "tunnel") {
        bg.addColorStop(0, "#0a140a");
        bg.addColorStop(0.6, "#101f10");
        bg.addColorStop(1, "#0c1a0c");
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        /* جبال خضراء بعيدة (باراللاكس) */
        for (let layer = 0; layer < 2; layer += 1) {
          const par = 0.14 + layer * 0.12;
          g.fillStyle = layer === 0 ? "rgba(22,58,32,.75)" : "rgba(16,44,26,.9)";
          const step2 = 130 - layer * 30;
          const off = (scrollX * par) % step2;
          for (let x = -step2; x <= W + step2; x += step2) {
            const px = x - off;
            const peak = 150 + layer * 70 + Math.sin((x + scrollX * par) * 0.05 + layer * 3) * 40;
            g.beginPath();
            g.moveTo(px - step2 * 0.75, H);
            g.lineTo(px, H - peak);
            g.lineTo(px + step2 * 0.75, H);
            g.closePath();
            g.fill();
          }
        }
        /* توهجات بلورات في عمق النفق */
        for (const s of stars) {
          const a = 0.2 + 0.5 * Math.abs(Math.sin(time * 1.4 + s.ph));
          g.globalAlpha = a * 0.5;
          g.fillStyle = "#7ee8a8";
          g.beginPath();
          g.arc(s.x, s.y, 1.6 * s.z + 0.5, 0, TAU);
          g.fill();
        }
        g.globalAlpha = 1;
      } else if (env === "forest") {
        bg.addColorStop(0, "#07130c");
        bg.addColorStop(0.6, "#0c2314");
        bg.addColorStop(1, "#0e2b16");
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        /* صفوف أشجار بعيدة */
        for (let layer = 0; layer < 2; layer += 1) {
          const par = 0.08 + layer * 0.06;
          const off = (scrollX * par) % 90;
          g.fillStyle = layer === 0 ? "rgba(18,52,30,.5)" : "rgba(12,38,22,.65)";
          for (let i = -1; i * 90 - off < W + 90; i += 1) {
            const tx = i * 90 - off;
            const th = 70 + layer * 40;
            g.fillRect(tx + 36, H - th, 8, th);
            g.beginPath();
            g.arc(tx + 40, H - th + 6, 26 + layer * 4, 0, TAU);
            g.fill();
            g.beginPath();
            g.arc(tx + 22, H - th + 26, 18, 0, TAU);
            g.fill();
            g.beginPath();
            g.arc(tx + 58, H - th + 26, 18, 0, TAU);
            g.fill();
          }
        }
        /* يراعات تسبح وتومض */
        for (const s of stars) {
          const a = 0.25 + 0.6 * Math.abs(Math.sin(time * 1.5 + s.ph));
          g.globalAlpha = a;
          g.fillStyle = "#d9ffa8";
          g.shadowColor = "rgba(190,255,120,.8)";
          g.shadowBlur = 7;
          g.beginPath();
          g.arc(s.x, s.y, 1.7 * s.z + 0.6, 0, TAU);
          g.fill();
        }
        g.globalAlpha = 1;
        g.shadowBlur = 0;
      } else if (env === "drain") {
        bg.addColorStop(0, "#0b1210");
        bg.addColorStop(0.6, "#121a18");
        bg.addColorStop(1, "#0d1412");
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        /* أنابيب مزوّدة في العمق */
        for (const py of [110, 300, 490]) {
          g.fillStyle = "rgba(30,42,38,.9)";
          roundPath(g, -10, py, W + 20, 24, 10);
          g.fill();
          g.strokeStyle = "rgba(70,90,84,.5)";
          g.lineWidth = 2;
          roundPath(g, -10, py, W + 20, 24, 10);
          g.stroke();
          const off = (scrollX * 0.3) % 96;
          for (let x = -96; x < W + 96; x += 96) {
            const fx = x - off + 40;
            g.fillStyle = "rgba(90,110,104,.55)";
            g.fillRect(fx, py - 3, 10, 30);
          }
        }
      } else {
        /* المدينة: سماء ليلية وقمر ومبانين بنوافذ مضيئة */
        bg.addColorStop(0, "#0a0c1e");
        bg.addColorStop(0.7, "#141028");
        bg.addColorStop(1, "#1c1233");
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        for (const s of stars) {
          g.globalAlpha = 0.2 + s.z * 0.4;
          g.fillStyle = "#cfd6ff";
          g.fillRect(s.x, s.y, 1.6, 1.6);
        }
        g.globalAlpha = 1;
        neonCircle(g, 64, 74, 22, "rgba(240,240,220,.9)", 26);
        g.fillStyle = "rgba(200,205,190,.9)";
        g.beginPath(); g.arc(58, 68, 5, 0, TAU); g.fill();
        g.beginPath(); g.arc(72, 80, 4, 0, TAU); g.fill();
        for (let layer = 0; layer < 2; layer += 1) {
          const par = 0.16 + layer * 0.14;
          const step2 = 84 - layer * 16;
          const off = (scrollX * par) % step2;
          for (let x = -step2; x <= W + step2; x += step2) {
            const px = x - off;
            const seed = Math.floor((x + scrollX * par) / step2);
            const bw = step2 - 14;
            const bh = 120 + (Math.sin(seed * 12.9 + layer) * 0.5 + 0.5) * 130;
            g.fillStyle = layer === 0 ? "#1b2140" : "#232a4e";
            g.fillRect(px, H - bh, bw, bh);
            g.fillStyle = `rgba(255,214,120,${0.85 - layer * 0.2})`;
            for (let wy = H - bh + 14; wy < H - 16; wy += 22) {
              for (let wx = px + 8; wx < px + bw - 8; wx += 18) {
                if (Math.sin(seed * 3.1 + wy * 0.7 + wx * 1.3) > 0.15) g.fillRect(wx, wy, 6, 8);
              }
            }
          }
        }
      }
    }

    /* ---------- جسم النفق: السقف غير المستوي ---------- */
    function sampleCorridor(stepPx = 14) {
      const pts = [];
      for (let x = -12; x <= W + 12; x += stepPx) pts.push([x, corridorAt(x)]);
      return pts;
    }

    function drawCeiling() {
      const pts = sampleCorridor();
      const env = conf.env;
      /* الكتلة الصلبة فوق السقف */
      const grad = g.createLinearGradient(0, 0, 0, 260);
      if (env === "tunnel") { grad.addColorStop(0, "#3d4655"); grad.addColorStop(1, "#232a35"); }
      else if (env === "forest") { grad.addColorStop(0, "#173420"); grad.addColorStop(1, "#0e2415"); }
      else if (env === "drain") { grad.addColorStop(0, "#3a4442"); grad.addColorStop(1, "#242c2a"); }
      else { grad.addColorStop(0, "#20263c"); grad.addColorStop(1, "#121626"); }
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-12, -12);
      for (const [x, c] of pts) g.lineTo(x, c.top);
      g.lineTo(W + 12, -12);
      g.closePath();
      g.fill();

      const edge = (px) => corridorAt(px).top;
      if (env === "tunnel") {
        /* أسنان صخرية متدلية (مثبتة بإحداثيات العالم) */
        g.fillStyle = "#2c3441";
        for (let wx = Math.floor(scrollX / 30) * 30; wx < scrollX + W + 30; wx += 30) {
          const px = wx - scrollX;
          const d = 6 + Math.abs(Math.sin(wx * 0.021)) * 12;
          const ey = edge(px);
          g.beginPath();
          g.moveTo(px, ey - 2);
          g.lineTo(px + 15, ey + d);
          g.lineTo(px + 30, ey - 2);
          g.closePath();
          g.fill();
        }
        g.fillStyle = "rgba(255,255,255,.10)";
        for (let wx = Math.floor(scrollX / 46) * 46; wx < scrollX + W + 46; wx += 46) {
          const px = wx - scrollX;
          g.fillRect(px, edge(px) + 8, 3, 3);
        }
      } else if (env === "forest") {
        /* عناقيد أوراق على السقف */
        for (let wx = Math.floor(scrollX / 34) * 34; wx < scrollX + W + 34; wx += 34) {
          const px = wx - scrollX;
          const ey = edge(px) + 4;
          const r = 12 + Math.abs(Math.sin(wx * 0.031)) * 9;
          g.fillStyle = "rgba(31,107,56,.95)";
          g.beginPath(); g.arc(px, ey, r, 0, TAU); g.fill();
          g.fillStyle = "rgba(63,199,106,.8)";
          g.beginPath(); g.arc(px + 9, ey + 6, r * 0.55, 0, TAU); g.fill();
        }
      } else if (env === "drain") {
        /* حافة خرسانية بمسامير */
        g.fillStyle = "#46504e";
        for (const [x, c] of pts) g.fillRect(x, c.top, 15, 6);
        g.fillStyle = "rgba(140,160,155,.5)";
        for (let wx = Math.floor(scrollX / 40) * 40; wx < scrollX + W + 40; wx += 40) {
          const px = wx - scrollX;
          g.beginPath(); g.arc(px, edge(px) + 12, 2.2, 0, TAU); g.fill();
        }
        /* طحالب معلقة */
        g.fillStyle = "rgba(57,140,90,.5)";
        for (let wx = Math.floor(scrollX / 60) * 60; wx < scrollX + W + 60; wx += 60) {
          const px = wx - scrollX;
          const ey = edge(px);
          g.beginPath();
          g.ellipse(px, ey + 10, 5, 12 + Math.abs(Math.sin(wx)) * 8, 0, 0, TAU);
          g.fill();
        }
      } else {
        /* جسر الخرسانة: شرائط تحذير + مصابيح معلقة */
        g.fillStyle = "#ffd23f";
        for (let wx = Math.floor(scrollX / 44) * 44; wx < scrollX + W + 44; wx += 44) {
          const px = wx - scrollX;
          const ey = edge(px);
          g.save();
          g.translate(px, ey + 4);
          g.rotate(0.6);
          g.fillRect(0, 0, 14, 5);
          g.restore();
        }
        for (let wx = Math.floor(scrollX / 150) * 150; wx < scrollX + W + 150; wx += 150) {
          const px = wx - scrollX;
          const ey = edge(px);
          g.strokeStyle = "#39404f";
          g.lineWidth = 3;
          g.beginPath(); g.moveTo(px, ey); g.lineTo(px, ey + 12); g.stroke();
          neonCircle(g, px, ey + 16, 5, "rgba(255,226,150,.95)", 14);
        }
      }
    }

    /* ---------- جسم النفق: الأرض الخضراء غير المستوية ---------- */
    function drawFloor() {
      const pts = sampleCorridor();
      const env = conf.env;
      const grad = g.createLinearGradient(0, H - 240, 0, H);
      if (env === "tunnel") { grad.addColorStop(0, "#2e6e34"); grad.addColorStop(0.35, "#1f5426"); grad.addColorStop(1, "#153a1a"); }
      else if (env === "forest") { grad.addColorStop(0, "#2e7a3a"); grad.addColorStop(0.4, "#1d5c2a"); grad.addColorStop(1, "#123f1c"); }
      else if (env === "drain") { grad.addColorStop(0, "#5a6560"); grad.addColorStop(0.4, "#3e4844"); grad.addColorStop(1, "#2a3430"); }
      else { grad.addColorStop(0, "#34344a"); grad.addColorStop(0.5, "#262636"); grad.addColorStop(1, "#1a1a28"); }
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-12, H + 12);
      for (const [x, c] of pts) g.lineTo(x, c.bottom);
      g.lineTo(W + 12, H + 12);
      g.closePath();
      g.fill();

      const edge = (px) => corridorAt(px).bottom;
      if (env === "tunnel" || env === "forest") {
        /* شريط عشب مضيء على حافة الأرض */
        g.strokeStyle = env === "tunnel" ? "rgba(120,230,130,.8)" : "rgba(130,240,150,.85)";
        g.lineWidth = 5;
        g.beginPath();
        for (let i = 0; i < pts.length; i += 1) {
          const [x, c] = pts[i];
          if (i === 0) g.moveTo(x, c.bottom + 1); else g.lineTo(x, c.bottom + 1);
        }
        g.stroke();
        /* شعيرات عشب تنبت للأعلى داخل الممر */
        g.strokeStyle = "rgba(150,255,170,.7)";
        g.lineWidth = 1.6;
        for (let wx = Math.floor(scrollX / 18) * 18; wx < scrollX + W + 18; wx += 18) {
          const px = wx - scrollX;
          const ey = edge(px);
          const h = 5 + Math.abs(Math.sin(wx * 0.07)) * 7;
          g.beginPath();
          g.moveTo(px, ey);
          g.quadraticCurveTo(px + 2, ey - h * 0.6, px + 4 + Math.sin(wx) * 2, ey - h);
          g.stroke();
        }
        /* زهور صغيرة أحيانًا */
        g.fillStyle = "#ff8fb8";
        for (let wx = Math.floor(scrollX / 150) * 150; wx < scrollX + W + 150; wx += 150) {
          const px = wx - scrollX;
          const ey = edge(px);
          g.beginPath(); g.arc(px + 8, ey - 9, 2.6, 0, TAU); g.fill();
          g.fillStyle = "#ffe37a";
          g.beginPath(); g.arc(px + 8, ey - 9, 1.2, 0, TAU); g.fill();
          g.fillStyle = "#ff8fb8";
        }
      } else if (env === "drain") {
        /* شريط ماء رقيق يجري على حافة الأرض بموجات */
        g.strokeStyle = "rgba(63,180,200,.4)";
        g.lineWidth = 12;
        g.beginPath();
        for (let i = 0; i < pts.length; i += 1) {
          const [x, c] = pts[i];
          if (i === 0) g.moveTo(x, c.bottom + 10); else g.lineTo(x, c.bottom + 10);
        }
        g.stroke();
        g.strokeStyle = "rgba(140,240,255,.55)";
        g.lineWidth = 2;
        g.beginPath();
        for (let x = -12; x <= W + 12; x += 8) {
          const y = edge(x) + 8 + Math.sin((x + scrollX) * 0.08 + time * 3) * 2;
          if (x === -12) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      } else {
        /* شارع: حافة رصيف + خطوط بيضاء متقطعة */
        g.fillStyle = "#c8c8d4";
        for (const [x, c] of pts) g.fillRect(x, c.bottom, 15, 4);
        g.fillStyle = "rgba(255,255,255,.5)";
        for (let wx = Math.floor(scrollX / 40) * 40; wx < scrollX + W + 40; wx += 40) {
          const px = wx - scrollX;
          g.fillRect(px, edge(px) + 14, 20, 4);
        }
      }
    }

    /* ---------- رسم العوائق ---------- */
    function drawObstacle(o) {
      if (o.kind === "car") { drawCar(o); return; }
      const rs = rectsOf(o);
      const r = rs[rs.length - 1];
      if (o.kind === "rock") { drawRock(o, r); return; }
      if (o.kind === "float") { drawFloat(o, r); return; }
      if (o.kind === "stal") {
        /* صخرة مسننة: قاعدة عريضة ورأس مدبب */
        const dir = o.side === "top" ? 1 : -1;
        const baseY = o.side === "top" ? r.y : r.y + r.h;
        const tipY = o.side === "top" ? r.y + r.h : r.y;
        const grad = g.createLinearGradient(o.x, 0, o.x + o.w, 0);
        grad.addColorStop(0, "#4a5566");
        grad.addColorStop(0.5, "#5c6a7c");
        grad.addColorStop(1, "#333a45");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(o.x, baseY);
        g.lineTo(o.x + o.w * 0.32, baseY + dir * 6);
        g.lineTo(o.x + o.w * 0.42, tipY);
        g.lineTo(o.x + o.w * 0.6, tipY + dir * -4);
        g.lineTo(o.x + o.w * 0.72, tipY);
        g.lineTo(o.x + o.w * 0.8, baseY + dir * 6);
        g.lineTo(o.x + o.w, baseY);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(15,20,26,.65)";
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = "#3fc76a";
        g.beginPath();
        g.arc(o.x + o.w * 0.3, baseY + dir * 4, 3, 0, TAU);
        g.fill();
      } else if (o.kind === "tree") {
        /* شجرة كرتونية: جذع بني وتاج أخضر مركّب */
        const trunkW = Math.max(12, o.w * 0.32);
        const cxT = o.x + o.w / 2;
        const c2 = corridorAt(cxT);
        g.fillStyle = "#6a4423";
        if (o.side === "bottom") {
          /* الجذع من التاج حتى أسفل الشاشة داخل الأرض */
          g.fillRect(cxT - trunkW / 2, c2.bottom - o.h + 10, trunkW, o.h + 160);
          drawCanopy(cxT, c2.bottom - o.h + 6, o.w * 0.62, o.seed);
        } else {
          /* غصن متدلي من السقف حتى التاج المعلق */
          g.fillRect(cxT - trunkW / 2, -10, trunkW, c2.top + o.h);
          drawCanopy(cxT, c2.top + o.h - 6, o.w * 0.62, o.seed, true);
        }
      } else if (o.kind === "duct") {
        /* صندوق مجاري خرساني ببراغٍ وفتحة داكنة */
        const grad = g.createLinearGradient(o.x, 0, o.x + o.w, 0);
        grad.addColorStop(0, "#4e5856");
        grad.addColorStop(0.5, "#5e6a68");
        grad.addColorStop(1, "#3a4442");
        g.fillStyle = grad;
        roundPath(g, r.x, r.y, r.w, r.h, 7);
        g.fill();
        g.strokeStyle = "rgba(16,22,20,.7)";
        g.lineWidth = 2.2;
        roundPath(g, r.x, r.y, r.w, r.h, 7);
        g.stroke();
        /* فتحة داكنة عند الطرف الحر */
        const holeH = Math.min(14, r.h * 0.3);
        g.fillStyle = "rgba(10,14,13,.85)";
        if (o.side === "top") roundPath(g, r.x + 6, r.y + r.h - holeH, r.w - 12, holeH, 4);
        else roundPath(g, r.x + 6, r.y, r.w - 12, holeH, 4);
        g.fill();
        /* براغٍ */
        g.fillStyle = "rgba(160,180,175,.7)";
        for (const [px, py] of [[r.x + 8, r.y + 8], [r.x + r.w - 8, r.y + 8], [r.x + 8, r.y + r.h - 8], [r.x + r.w - 8, r.y + r.h - 8]]) {
          g.beginPath(); g.arc(px, py, 2, 0, TAU); g.fill();
        }
        /* طحالب خضراء على الحافة */
        g.fillStyle = "rgba(57,160,100,.6)";
        if (o.side === "top") g.fillRect(r.x, r.y + r.h - 4, r.w, 4);
        else g.fillRect(r.x, r.y, r.w, 4);
      } else if (o.kind === "bill") {
        /* عمود بلوحة إعلانية معلقة من الأعلى */
        const pole = rs[0];
        g.fillStyle = "#3a4050";
        g.fillRect(pole.x, pole.y, pole.w, pole.h);
        const face = rs[1];
        const grad = g.createLinearGradient(face.x, face.y, face.x, face.y + face.h);
        grad.addColorStop(0, `hsl(${o.hue},80%,62%)`);
        grad.addColorStop(1, `hsl(${o.hue},75%,44%)`);
        g.fillStyle = grad;
        roundPath(g, face.x, face.y, face.w, face.h, 6);
        g.fill();
        g.strokeStyle = "rgba(12,16,28,.8)";
        g.lineWidth = 2.4;
        roundPath(g, face.x, face.y, face.w, face.h, 6);
        g.stroke();
        /* أسطر النص على اللوحة */
        g.fillStyle = "rgba(255,255,255,.85)";
        g.fillRect(face.x + 10, face.y + 7, face.w - 20, 4);
        g.fillRect(face.x + 14, face.y + 15, face.w * 0.5, 3.4);
        /* إضاءة اللوحة */
        g.fillStyle = "rgba(255,240,190,.9)";
        g.beginPath(); g.arc(face.x + 8, face.y - 4, 3, 0, TAU); g.fill();
        g.beginPath(); g.arc(face.x + face.w - 8, face.y - 4, 3, 0, TAU); g.fill();
      }
    }

    /* تاج الشجرة: عناقيد دوائر خضراء (للأشجار والأغصان) */
    function drawCanopy(cx, cy, rw, seed, hang = false) {
      g.save();
      g.shadowColor = "rgba(70,200,110,.35)";
      g.shadowBlur = 10;
      const leaf = (lx, ly, rr, fill) => {
        g.fillStyle = fill;
        g.beginPath(); g.arc(lx, ly, rr, 0, TAU); g.fill();
      };
      leaf(cx - rw * 0.4, cy, rw * 0.36, "#1f6b38");
      leaf(cx + rw * 0.4, cy, rw * 0.36, "#1f6b38");
      leaf(cx - rw * 0.18, cy + (hang ? -8 : -8) + Math.sin(seed) * 3, rw * 0.34, "#2e9e50");
      leaf(cx + rw * 0.18, cy + (hang ? -8 : -8) + Math.cos(seed) * 3, rw * 0.34, "#2e9e50");
      leaf(cx, cy + (hang ? -12 : -12), rw * 0.36, "#3fc76a");
      leaf(cx - rw * 0.05, cy + (hang ? -20 : -20), rw * 0.2, "#8ff2a8");
      g.restore();
    }

    /* صخرة كرتونية مجسّمة قائمة على أرض النفق — التصادم بها يُفقد محاولة */
    function drawRock(o, r) {
      const rad = Math.min(16, r.w * 0.3, r.h * 0.5);
      const grad = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
      grad.addColorStop(0, "#9aa6b8");
      grad.addColorStop(0.45, "#77839a");
      grad.addColorStop(1, "#4d566a");
      g.fillStyle = grad;
      roundPath(g, r.x, r.y, r.w, r.h, rad);
      g.fill();
      g.strokeStyle = "rgba(20,26,36,.75)";
      g.lineWidth = 2.4;
      roundPath(g, r.x, r.y, r.w, r.h, rad);
      g.stroke();
      /* وجه مضاء أعلى الصخرة */
      g.fillStyle = "rgba(255,255,255,.16)";
      g.beginPath();
      g.ellipse(r.x + r.w * (0.34 + Math.sin(o.seed) * 0.08), r.y + r.h * 0.3, r.w * 0.26, r.h * 0.17, -0.35, 0, TAU);
      g.fill();
      /* شقوق صخرية */
      g.strokeStyle = "rgba(24,30,40,.5)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(r.x + r.w * 0.62, r.y + 4);
      g.lineTo(r.x + r.w * 0.52, r.y + r.h * 0.42);
      g.lineTo(r.x + r.w * 0.66, r.y + r.h * 0.66);
      g.moveTo(r.x + r.w * 0.3, r.y + r.h * 0.55);
      g.lineTo(r.x + r.w * 0.24, r.y + r.h * 0.85);
      g.stroke();
      /* طحلب أخضر عند القاعدة */
      g.fillStyle = "rgba(46,158,80,.85)";
      g.beginPath();
      g.ellipse(r.x + r.w * 0.3, r.y + r.h - 4, r.w * 0.16, 5, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(r.x + r.w * 0.68, r.y + r.h - 3, r.w * 0.12, 4, 0, 0, TAU);
      g.fill();
      /* حصى صغيرة حول القاعدة */
      g.fillStyle = "#5d6879";
      g.beginPath(); g.arc(r.x - 4, r.y + r.h - 2, 3.2, 0, TAU); g.fill();
      g.beginPath(); g.arc(r.x + r.w + 4, r.y + r.h - 2, 2.8, 0, TAU); g.fill();
    }

    /* عارضة عائمة في منتصف الممر — شكلها يتبع البيئة:
       نفق: صخرة معلقة ببلورات نيون | غابة: جذع خشبي بأوراق
       مجاري: عارضة خرسانية | مدينة: جسر حديدي بخطوط تحذير
       المرور فوقها أو تحتها — الاصطدام بها يفقد محاولة */
    function drawFloat(o, r) {
      const env = conf.env;
      const rad = Math.min(12, r.h * 0.42);
      /* هالة توهج خفيفة حول العارضة */
      g.save();
      g.shadowColor = env === "tunnel" ? "rgba(63,216,255,.45)"
        : env === "forest" ? "rgba(120,255,150,.35)"
        : env === "drain" ? "rgba(120,220,200,.3)"
        : "rgba(255,210,63,.4)";
      g.shadowBlur = 12;
      if (env === "forest") {
        /* جذع خشبي أفقي بطبقة لحاء وخطوط خشب */
        const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
        grad.addColorStop(0, "#8a5a2e");
        grad.addColorStop(0.5, "#6a4423");
        grad.addColorStop(1, "#4a2f16");
        g.fillStyle = grad;
        roundPath(g, r.x, r.y, r.w, r.h, rad);
        g.fill();
      } else if (env === "drain") {
        const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
        grad.addColorStop(0, "#5e6a68");
        grad.addColorStop(0.5, "#4e5856");
        grad.addColorStop(1, "#3a4442");
        g.fillStyle = grad;
        roundPath(g, r.x, r.y, r.w, r.h, rad);
        g.fill();
      } else if (env === "city") {
        /* جسر حديدي بلوحة تحذير صفراء */
        const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
        grad.addColorStop(0, "#5a6378");
        grad.addColorStop(0.5, "#454e60");
        grad.addColorStop(1, "#2e3542");
        g.fillStyle = grad;
        roundPath(g, r.x, r.y, r.w, r.h, 4);
        g.fill();
      } else {
        /* صخرة معلقة عائمة */
        const grad = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
        grad.addColorStop(0, "#9aa6b8");
        grad.addColorStop(0.45, "#77839a");
        grad.addColorStop(1, "#4d566a");
        g.fillStyle = grad;
        roundPath(g, r.x, r.y, r.w, r.h, rad);
        g.fill();
      }
      g.restore();
      /* حدود داكنة تعطي عمق 3D كرتوني */
      g.strokeStyle = "rgba(14,18,26,.75)";
      g.lineWidth = 2.4;
      roundPath(g, r.x, r.y, r.w, r.h, env === "city" ? 4 : rad);
      g.stroke();
      /* وجه مضاء علوي */
      g.fillStyle = "rgba(255,255,255,.18)";
      roundPath(g, r.x + 5, r.y + 3, r.w - 10, Math.max(3, r.h * 0.24), 3);
      g.fill();
      if (env === "tunnel") {
        /* بلورات نيون متوهجة أسفل الصخرة العائمة + طحلب علوي */
        g.fillStyle = "rgba(46,158,80,.85)";
        g.beginPath();
        g.ellipse(r.x + r.w * 0.32, r.y + 2.5, r.w * 0.14, 3.4, 0, 0, TAU);
        g.fill();
        g.beginPath();
        g.ellipse(r.x + r.w * 0.7, r.y + 2, r.w * 0.1, 2.8, 0, 0, TAU);
        g.fill();
        for (const fx of [0.24, 0.5, 0.76]) {
          const cx2 = r.x + r.w * fx;
          const cy2 = r.y + r.h;
          neonCircle(g, cx2, cy2 + 4, 3.2, "#3fd8ff", 12);
          g.fillStyle = "#8feaff";
          g.beginPath();
          g.moveTo(cx2 - 3, cy2);
          g.lineTo(cx2, cy2 + 8);
          g.lineTo(cx2 + 3, cy2);
          g.closePath();
          g.fill();
        }
      } else if (env === "forest") {
        /* خطوط خشب + عناقيد أوراق فوق الجذع وتحته */
        g.strokeStyle = "rgba(50,30,10,.5)";
        g.lineWidth = 1.4;
        for (const fy of [r.y + r.h * 0.35, r.y + r.h * 0.62]) {
          g.beginPath();
          g.moveTo(r.x + 7, fy);
          g.lineTo(r.x + r.w - 7, fy + (fy === r.y + r.h * 0.35 ? 2 : -2));
          g.stroke();
        }
        g.fillStyle = "#2e9e50";
        for (const lx of [0.2, 0.52, 0.84]) {
          g.beginPath(); g.arc(r.x + r.w * lx, r.y - 2, 6.5, 0, TAU); g.fill();
          g.beginPath(); g.arc(r.x + r.w * lx, r.y + r.h + 2, 5.5, 0, TAU); g.fill();
        }
        g.fillStyle = "#3fc76a";
        g.beginPath(); g.arc(r.x + r.w * 0.36, r.y - 4, 5.5, 0, TAU); g.fill();
      } else if (env === "drain") {
        /* مسامير + طحالب معلقة تحتها */
        g.fillStyle = "rgba(160,180,175,.7)";
        for (const [px, py] of [[r.x + 8, r.y + r.h / 2], [r.x + r.w - 8, r.y + r.h / 2]]) {
          g.beginPath(); g.arc(px, py, 2, 0, TAU); g.fill();
        }
        g.fillStyle = "rgba(57,160,100,.6)";
        g.fillRect(r.x, r.y, r.w, 3.4);
        g.fillRect(r.x, r.y + r.h - 3.4, r.w, 3.4);
      } else {
        /* شريط تحذير أصفر/أسود + مسامير + مصباح وامض */
        const cy2 = r.y + r.h / 2;
        g.save();
        g.beginPath();
        roundPath(g, r.x + 3, cy2 - 3.5, r.w - 6, 7, 2);
        g.clip();
        g.fillStyle = "#ffd23f";
        g.fillRect(r.x + 3, cy2 - 3.5, r.w - 6, 7);
        g.fillStyle = "#1c1f28";
        for (let sx = r.x - 4; sx < r.x + r.w + 4; sx += 12) {
          g.save();
          g.translate(sx, cy2);
          g.rotate(0.6);
          g.fillRect(-2.4, -8, 4.8, 16);
          g.restore();
        }
        g.restore();
        g.fillStyle = "rgba(200,215,235,.75)";
        for (const px of [r.x + 7, r.x + r.w - 7]) {
          g.beginPath(); g.arc(px, r.y + 5, 2, 0, TAU); g.fill();
          g.beginPath(); g.arc(px, r.y + r.h - 5, 2, 0, TAU); g.fill();
        }
        const blink = 0.5 + 0.5 * Math.sin(time * 6 + o.seed);
        neonCircle(g, r.x + r.w / 2, r.y - 6, 3.4, `rgba(255,120,90,${0.45 + blink * 0.5})`, 12);
      }
    }

    /* سيارة كرتونية بأحجام مختلفة تسير في الشارع */
    function drawCar(o) {
      const x = o.x, y = o.y - o.h;
      const body = o.color;
      g.save();
      if (o.truck) {
        /* شاحنة صغيرة: صندوق مرتفع */
        g.fillStyle = body;
        roundPath(g, x, y, o.w, o.h * 0.78, 5);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.25)";
        roundPath(g, x + 4, y + 3, o.w - 8, 6, 3);
        g.fill();
        g.strokeStyle = "rgba(10,14,20,.7)";
        g.lineWidth = 2;
        roundPath(g, x, y, o.w, o.h * 0.78, 5);
        g.stroke();
      } else {
        /* سيارة: جسم + سقف منحني */
        g.fillStyle = body;
        roundPath(g, x, y + o.h * 0.3, o.w, o.h * 0.7, 7);
        g.fill();
        g.beginPath();
        g.moveTo(x + o.w * 0.2, y + o.h * 0.34);
        g.quadraticCurveTo(x + o.w * 0.32, y - 2, x + o.w * 0.52, y - 2);
        g.quadraticCurveTo(x + o.w * 0.72, y - 2, x + o.w * 0.8, y + o.h * 0.34);
        g.closePath();
        g.fill();
        /* نوافذ */
        g.fillStyle = "rgba(190,235,255,.85)";
        roundPath(g, x + o.w * 0.3, y + 2, o.w * 0.4, o.h * 0.3, 4);
        g.fill();
        g.strokeStyle = "rgba(10,14,20,.7)";
        g.lineWidth = 2;
        roundPath(g, x, y + o.h * 0.3, o.w, o.h * 0.7, 7);
        g.stroke();
      }
      /* العجلات */
      const wy = o.y - 5;
      for (const wx of [x + o.w * 0.24, x + o.w * 0.76]) {
        g.fillStyle = "#15151d";
        g.beginPath(); g.arc(wx, wy, 6.5, 0, TAU); g.fill();
        g.fillStyle = "#8a92a2";
        g.beginPath(); g.arc(wx, wy, 2.8, 0, TAU); g.fill();
      }
      /* مصباح خلفي/أمامي */
      g.fillStyle = "#ffe9a8";
      g.fillRect(x + 2, y + o.h * 0.42, 4, 3);
      g.fillStyle = "#ff6d6d";
      g.fillRect(x + o.w - 6, y + o.h * 0.42, 4, 3);
      g.restore();
    }

    /* ---------- حبة القمح الكبيرة ---------- */
    function drawGrain(gr) {
      if (gr.taken) return;
      g.save();
      g.translate(gr.x, gr.y + Math.sin(time * 3 + gr.x * 0.05) * 2.4);
      g.rotate(-0.5 + Math.sin(time * 2 + gr.x * 0.03) * 0.12);
      g.shadowColor = "#ffd23f";
      g.shadowBlur = 20;
      const grad = g.createLinearGradient(0, -17, 0, 17);
      grad.addColorStop(0, "#fff3c2");
      grad.addColorStop(0.5, "#ffd23f");
      grad.addColorStop(1, "#e8941f");
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(0, 0, 10, 17.5, 0, 0, TAU);
      g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = "rgba(122,79,0,.6)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, -14.5);
      g.lineTo(0, 14.5);
      g.stroke();
      /* نقاط سنابل الحبة */
      g.strokeStyle = "rgba(160,110,10,.5)";
      for (const yy of [-8, -2.5, 3, 8]) {
        g.beginPath();
        g.moveTo(-5.2, yy);
        g.lineTo(5.2, yy - 2.2);
        g.stroke();
      }
      g.restore();
    }

    /* ---------- مسطرة التقدم ---------- */
    function drawRuler() {
      const pad = 16, bw = W - pad * 2, y = 22;
      const p = clamp((grainCount - 100 * (conf.n - 1)) / 100, 0, 1);
      g.save();
      g.fillStyle = "rgba(255,255,255,.12)";
      roundPath(g, pad, y, bw, 6, 3);
      g.fill();
      if (p > 0) {
        const grad = g.createLinearGradient(pad, 0, pad + bw, 0);
        grad.addColorStop(0, "#3fd8ff");
        grad.addColorStop(1, "#39ff9e");
        g.fillStyle = grad;
        g.shadowColor = "rgba(57,255,158,.7)";
        g.shadowBlur = 8;
        roundPath(g, pad, y, Math.max(3, bw * p), 6, 3);
        g.fill();
        g.shadowBlur = 0;
      }
      g.fillStyle = "rgba(255,255,255,.35)";
      for (const q of [0.25, 0.5, 0.75]) g.fillRect(pad + bw * q - 1, y - 3, 2, 12);
      neonCircle(g, pad + bw * p, y + 3, 5.5, "#ffd23f", 10);
      g.fillStyle = "rgba(233,244,255,.6)";
      g.font = "700 10px system-ui, sans-serif";
      g.textAlign = "left";
      g.fillText("0", pad, y + 24);
      g.textAlign = "right";
      g.fillText("100", W - pad, y + 24);
      g.restore();
    }

    /* ---------- الطائر الكرتوني ---------- */
    function paintBird() {
      const flap2 = Math.sin(wingPhase);
      const wingAng = -0.35 + flap2 * 0.95;
      const active = wingT > 0;
      g.shadowColor = active ? "rgba(255,210,63,.65)" : "rgba(255,210,63,.4)";
      g.shadowBlur = active ? 16 : 10;
      /* الذيل */
      g.fillStyle = "#e8a020";
      g.beginPath();
      g.moveTo(-8, -3);
      g.lineTo(-17, -7);
      g.lineTo(-13, 0);
      g.lineTo(-17, 6);
      g.lineTo(-8, 3);
      g.closePath();
      g.fill();
      /* الجسم */
      const body = g.createLinearGradient(0, -R, 0, R);
      body.addColorStop(0, "#ffe37a");
      body.addColorStop(0.55, "#ffd23f");
      body.addColorStop(1, "#e8941f");
      g.fillStyle = body;
      g.beginPath();
      g.ellipse(0, 0, R + 3, R - 1, 0, 0, TAU);
      g.fill();
      /* البطن */
      g.fillStyle = "rgba(255,246,214,.9)";
      g.beginPath();
      g.ellipse(1, 3.4, R - 2.5, R * 0.42, 0, 0, TAU);
      g.fill();
      /* الرأس */
      const head = g.createRadialGradient(8, -6, 1, 9, -4, 9);
      head.addColorStop(0, "#fff3b8");
      head.addColorStop(1, "#ffd23f");
      g.fillStyle = head;
      g.beginPath();
      g.arc(8, -4, 7.2, 0, TAU);
      g.fill();
      /* المنقار */
      g.fillStyle = "#ff9e4d";
      g.strokeStyle = "#b25a12";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(13.5, -6);
      g.lineTo(21.5, -3.6);
      g.lineTo(13.5, -1.2);
      g.closePath();
      g.fill();
      g.stroke();
      /* العين */
      g.shadowBlur = 0;
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(9.6, -5.6, 3, 0, TAU); g.fill();
      g.fillStyle = "#0d0d1c";
      g.beginPath(); g.arc(10.6, -5.6, 1.6, 0, TAU); g.fill();
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(11.1, -6.2, 0.6, 0, TAU); g.fill();
      /* الجناح */
      g.save();
      g.translate(-2, -1.5);
      g.rotate(wingAng);
      const wing = g.createLinearGradient(0, -6, -14, 6);
      wing.addColorStop(0, "#ffe9a8");
      wing.addColorStop(0.5, "#ff9e4d");
      wing.addColorStop(1, "#e2671b");
      g.fillStyle = wing;
      g.beginPath();
      g.moveTo(2, -2);
      g.quadraticCurveTo(-10, -10, -16, -2);
      g.quadraticCurveTo(-10, 4, -15, 8);
      g.quadraticCurveTo(-4, 9, 2, 3);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(90,30,0,.45)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-1, 0); g.lineTo(-9, -3);
      g.moveTo(-1, 2); g.lineTo(-9, 1);
      g.stroke();
      g.restore();
    }

    function drawBird() {
      const sq = squashT > 0 ? squashT / 0.16 : 0;
      g.save();
      g.translate(bx, by);
      g.rotate(clamp(vy * 0.0012, -0.45, 0.85));
      g.scale(0.86 * (1 + sq * 0.14), 0.76 * (1 - sq * 0.2));
      paintBird();
      g.restore();
      if (wingT > 0.28) {
        g.save();
        g.globalAlpha = (wingT - 0.28) * 2.4;
        g.strokeStyle = "#fff3b8";
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(bx - 4, by + 8, 13 + (0.42 - wingT) * 34, 0.3, Math.PI - 0.3);
        g.stroke();
        g.restore();
      }
    }

    /* رسالة الانطلاق القصيرة: أيقونة طائر + عبارة واحدة فقط */
    function drawReady() {
      const a = 0.55 + 0.45 * Math.sin(wavePhase * 3);
      const c = corridorAt(W / 2);
      const y = clamp((c.top + c.bottom) / 2 + 120, 200, H - 180);
      g.save();
      g.textAlign = "center";
      g.globalAlpha = clamp(a, 0.25, 1);
      g.fillStyle = "#3fd8ff";
      g.shadowColor = "#3fd8ff";
      g.shadowBlur = 14 * stageView.unit;
      g.font = "900 26px system-ui, sans-serif";
      g.fillText(t("flappy.tapStart"), W / 2, y);
      g.restore();
      g.globalAlpha = 1;
    }

    /* ---------- العدادات ---------- */
    const grainProgress = () => clamp((grainCount - 100 * (conf.n - 1)) / 100, 0, 1);
    function hud() {
      ctx.onHud({
        units: stages,
        chips: [
          { label: t("play.stages"), value: String(conf.n), icon: "flag" },
          { label: t("flappy.lives"), value: String(Math.max(0, lives)), icon: "heart", tone: lives <= 1 ? "bad" : "good", ratio: Math.max(0, lives) / conf.lives },
          { label: t("flappy.grains"), value: grainCount + "/" + conf.target, icon: "grain", tone: "gold", ratio: grainProgress(), near: grainProgress() >= 0.75 },
        ],
      });
    }

    /* ---------- الإدخال ---------- */
    function onDown(e) { e.preventDefault(); if (!paused) tap(); }
    function onKey(e) {
      if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); if (!paused) tap(); }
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
      pause() { paused = true; },
      resume() {
        paused = false;
        if (state === "stageclear") startStage(conf.n + 1);
      },
      /* متابعة اللعب بعد إعلان الخسارة: محاولتان جديدتان + ومضة حماية */
      revive() {
        if (state !== "over") return;
        clearTimeout(pending);
        lives = 2;
        runwayWX = scrollX + bx;     // ممر انطلاق جديد بعد الإحياء
        by = corridorCenterAt(bx);   // عودة آمنة إلى منتصف الممر
        vy = 0;
        invuln = 1.7;
        obstacles = obstacles.filter((o) => o.x > bx + 160);
        state = "play";
        hud();
      },
    };
  },
};
