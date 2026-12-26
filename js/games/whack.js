/* ============================================================
   لعبة: اضرب الخلد v9 — فترات ظهور عشوائية احترافية
   ------------------------------------------------------------
   قاعدة العدل: ما تراه هو ما تحصل عليه — الحيوان يظهر من لحظة
   ظهوره بشكله الحقيقي ولا يتحول أبدًا تحت إصبع اللاعب:
   - الخِلد يبقى خِلدًا حتى لو لمسته فور ظهوره
   - القطة والأرنب (القنابل) تظهران بشكلهما الحقيقي بلون المرحلة
     من أول لحظة — لا تنكر ولا تحول بعد الظهور
   دليل الهوية (أعلى اللوح دائمًا): صور حيوانات المرحلة نفسها —
   الخِلد علامة صح ✓ والقطة والأرنب علامة خطأ ✗
   عدّاد الانطلاق: 3-2-1 قبل كل مرحلة لمشاهدة دليل الصور
   إيقاع ظهور احترافي: فاصل عشوائي مختلف قبل كل ظهور — اللاعب
   يبقى مركّزًا ولا يستطيع توقّع لحظة ظهور الخِلد أبدًا، وسرعة
   صعود الخِلد ونزوله ثابتة كما هي — ما يتغير هو الفاصل بين
   المحاولات فقط، فتطول المرحلة ويصبح الإيقاع مريحًا ومشوّقًا
   ============================================================ */
import { createLoop, fitBox } from "./engine.js";
import { t } from "../i18n.js";

const STAGE_POINTS = 3;   // أساس مكافأة المرحلة (تُضرب في رقم المرحلة: +3 ثم +6 ثم +9…)
const REVIVE_POPS = 10;   // ظهورات إضافية من إعلان المتابعة
const LIFE_MIN = 720;     // أدنى زمن بقاء للخِلد (ms) — سرعة صعوده ونزوله كما هي
const GAP_MIN = 620;      // أدنى فاصل أساسي بين الظهورات (ms) — والفعلي عشوائي حوله
const DECOY_MAX = 0.55;   // أعلى نسبة للحيوانات المموّهة
const PITY_MAX = 6;       // بحد أقصى 6 ظهورات بلا قنبلة ثم تُفرض قنبلة
const COUNT_STEP = 1050; // زمن كل رقم من عدّاد الانطلاق (ms)
const FAIL_MS = 850;     // مهلة ظهور بانر الفشل قبل نافذة الخسارة

/* علامتا صح/خطأ لدليل الصور — SVG متجهة (لا تعتمد على خط) */
const MARK_OK = `
  <svg class="mark-svg" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 12.6 l5 5 L20 6.4" fill="none" stroke="#39ff9e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
const MARK_NO = `
  <svg class="mark-svg" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="#ff4d6d" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`;

/* ألوان الخِلد: لون جديد لكل مرحلة (تدور دوريًا) */
const MOLE_COLORS = ["#ffd23f", "#3fd8ff", "#ff4d9d", "#39ff9e", "#a86bff", "#ff9e4d"];

/* إعدادات المرحلة n — المرحلة الأولى مريحة الإيقاع (45 ظهورًا وهدف
   30 لمسة) وما بعدها يتصاعد تدريجيًا عبر تقليص زمن البقاء قليلًا
   وتقليص الفاصل الأساسي وزيادة نسبة التشتيت — والفاصل الفعلي قبل
   كل ظهور يُسحب عشوائيًا حول الأساس فلا يتكرر إيقاع ثابت أبدًا */
function stageConf(n) {
  const k = n - 1;
  return {
    n,
    total: 45 + k * 15,                                  // إجمالي الظهورات
    target: 30 + k * 10,                                 // شرط الفوز: لمسات (~67%)
    missLimit: 8 + k * 3,                                // حد الإفلات
    bombLimit: 3 + k * 2,                                // حد القنابل/المموهات
    life: Math.max(LIFE_MIN, 950 - k * 75),              // زمن بقاء الخِلد
    gap: Math.max(GAP_MIN, 1150 - k * 55),               // الفاصل الأساسي (والفعلي عشوائي حوله)
    decoyChance: Math.min(DECOY_MAX, 0.30 + k * 0.05),  // نسبة المموّه (أعلى — الخداع يبدأ مبكرًا)
    color: MOLE_COLORS[k % MOLE_COLORS.length],
  };
}

/* درجات فاتحة/غامقة من لون المرحلة لتلوين الحيوان */
function shades(hex) {
  const v = parseInt(hex.slice(1), 16);
  const mix = (c, to, a) => Math.round(c + (to - c) * a);
  const r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  return {
    soft: "rgb(" + mix(r, 255, .45) + "," + mix(g, 255, .45) + "," + mix(b, 255, .45) + ")",
    deep: "rgb(" + mix(r, 0, .45) + "," + mix(g, 0, .45) + "," + mix(b, 0, .45) + ")",
  };
}

/* رسوم الحيوانات — نفس لون المرحلة (متغيرات CSS) بأشكال مختلفة تمامًا:
   الخِلد: أذنان صغيرتان + خطم عريض + كفّان / القطة: أذنان مثلثتان +
   عينان قطراوتان / الأرنب: أذنان طويلتان + أسنان أمامية */
const CRITTERS = {
  mole: `
    <svg class="crt" viewBox="0 0 100 100" aria-hidden="true">
      <circle class="cA" cx="31" cy="28" r="7.5"/>
      <circle class="cA" cx="69" cy="28" r="7.5"/>
      <circle class="cB" cx="31" cy="27" r="4"/>
      <circle class="cB" cx="69" cy="27" r="4"/>
      <ellipse class="cA" cx="50" cy="56" rx="34" ry="32"/>
      <ellipse class="cB" cx="50" cy="63" rx="16" ry="11"/>
      <ellipse class="cNose" cx="50" cy="57" rx="5.2" ry="4.2"/>
      <circle class="cEye" cx="36" cy="46" r="4.6"/>
      <circle class="cEye" cx="64" cy="46" r="4.6"/>
      <circle class="cGlint" cx="37.6" cy="44.4" r="1.5"/>
      <circle class="cGlint" cx="65.6" cy="44.4" r="1.5"/>
      <g class="cWhisk">
        <line x1="33" y1="60" x2="15" y2="55"/>
        <line x1="33" y1="66" x2="15" y2="70"/>
        <line x1="67" y1="60" x2="85" y2="55"/>
        <line x1="67" y1="66" x2="85" y2="70"/>
      </g>
      <ellipse class="cA" cx="28" cy="89" rx="10" ry="7"/>
      <ellipse class="cA" cx="72" cy="89" rx="10" ry="7"/>
      <g class="cWhisk">
        <line x1="24" y1="85" x2="22" y2="81"/>
        <line x1="28" y1="84" x2="28" y2="79"/>
        <line x1="32" y1="85" x2="34" y2="81"/>
        <line x1="68" y1="85" x2="66" y2="81"/>
        <line x1="72" y1="84" x2="72" y2="79"/>
        <line x1="76" y1="85" x2="78" y2="81"/>
      </g>
    </svg>`,
  cat: `
    <svg class="crt" viewBox="0 0 100 100" aria-hidden="true">
      <path class="cA" d="M24 42 L15 10 L46 27 Z"/>
      <path class="cA" d="M76 42 L85 10 L54 27 Z"/>
      <path class="cB" d="M25 36 L20 16 L39 28 Z"/>
      <path class="cB" d="M75 36 L80 16 L61 28 Z"/>
      <ellipse class="cA" cx="50" cy="57" rx="33" ry="31"/>
      <ellipse class="cEye" cx="37" cy="50" rx="5.6" ry="3.4"/>
      <ellipse class="cEye" cx="63" cy="50" rx="5.6" ry="3.4"/>
      <circle class="cGlint" cx="38.6" cy="49" r="1.4"/>
      <circle class="cGlint" cx="64.6" cy="49" r="1.4"/>
      <path class="cNose" d="M50 61 l6 4.5 -6 4.5 -6 -4.5 Z"/>
      <g class="cWhisk">
        <path d="M50 71 q-5 6 -11 4"/>
        <path d="M50 71 q5 6 11 4"/>
        <line x1="31" y1="58" x2="9" y2="52"/>
        <line x1="31" y1="63" x2="9" y2="66"/>
        <line x1="69" y1="58" x2="91" y2="52"/>
        <line x1="69" y1="63" x2="91" y2="66"/>
      </g>
    </svg>`,
  rabbit: `
    <svg class="crt" viewBox="0 0 100 100" aria-hidden="true">
      <rect class="cA" x="30" y="2" width="14" height="46" rx="7" transform="rotate(-10 37 25)"/>
      <rect class="cA" x="56" y="2" width="14" height="46" rx="7" transform="rotate(10 63 25)"/>
      <rect class="cB" x="33.5" y="7" width="7" height="34" rx="3.5" transform="rotate(-10 37 25)"/>
      <rect class="cB" x="59.5" y="7" width="7" height="34" rx="3.5" transform="rotate(10 63 25)"/>
      <ellipse class="cA" cx="50" cy="64" rx="29" ry="26"/>
      <circle class="cEye" cx="40" cy="58" r="4.2"/>
      <circle class="cEye" cx="60" cy="58" r="4.2"/>
      <circle class="cGlint" cx="41.4" cy="56.6" r="1.3"/>
      <circle class="cGlint" cx="61.4" cy="56.6" r="1.3"/>
      <path class="cNose" d="M46 68 h8 l-4 4.5 Z"/>
      <rect class="cTooth" x="45.7" y="73" width="4.1" height="8" rx="1.4"/>
      <rect class="cTooth" x="50.2" y="73" width="4.1" height="8" rx="1.4"/>
      <g class="cWhisk">
        <line x1="33" y1="68" x2="19" y2="65"/>
        <line x1="67" y1="68" x2="81" y2="65"/>
        <line x1="34" y1="73" x2="21" y2="73"/>
        <line x1="66" y1="73" x2="79" y2="73"/>
      </g>
    </svg>`,
};

export default {
  id: "whack",
  hudLabelKey: "play.stages",
  economy: { milestoneStart: 1, milestoneEvery: 1, milestoneReward: STAGE_POINTS },

  mount(host, ctx) {
    /* غلاف عمودي: دليل الصور أعلى + لوح الجراف تحته */
    const wrap = document.createElement("div");
    wrap.className = "whack-wrap";
    host.appendChild(wrap);

    /* دليل الهوية: صور حيوانات المرحلة (بلونها) أسفل كل صورة
       علامتها — الخِلد ✓ اضربه، القطة والأرنب ✗ لا تلمسهما —
       ويبقى ظاهرًا طوال اللعب فلا يحتاج اللاعب قراءة أي شيء */
    const guide = document.createElement("div");
    guide.className = "whack-guide";
    const addGuide = (kind, mark) => {
      const card = document.createElement("div");
      card.className = "gcard " + (mark === MARK_OK ? "good" : "bad");
      const art = document.createElement("span");
      art.className = "g-art";
      art.innerHTML = CRITTERS[kind];
      const markEl = document.createElement("span");
      markEl.className = "mark";
      markEl.innerHTML = mark;
      card.append(art, markEl);
      guide.appendChild(card);
    };
    addGuide("mole", MARK_OK);
    addGuide("cat", MARK_NO);
    addGuide("rabbit", MARK_NO);
    wrap.appendChild(guide);

    const board = document.createElement("div");
    board.className = "whack-grid";
    wrap.appendChild(board);
    const unfit = fitBox(host, wrap, 0.8);
    const loop = createLoop(step);

    /* بانر المرحلة (رقمها / اكتمالها / فشلها) فوق اللوح */
    const banner = document.createElement("div");
    banner.className = "stage-banner";
    board.appendChild(banner);

    /* طبقة وميض القنبلة: تغمر اللوح كله عند لمس الخطأ */
    const bombFlash = document.createElement("div");
    bombFlash.className = "bomb-flash";
    board.appendChild(bombFlash);

    /* عدّاد الانطلاق 3-2-1: يظهر فوق اللوح مع الهدف — يمنح اللاعب
       ثوانٍ كافية لمشاهدة دليل الصور قبل انطلاق المرحلة */
    const countEl = document.createElement("div");
    countEl.className = "count-wrap";
    board.appendChild(countEl);
    let countTimer = 0;
    function runCountdown(done) {
      clearTimeout(countTimer);
      let n = 3;
      const tick = () => {
        if (n > 0) {
          showCount(n, false);
          n -= 1;
          countTimer = setTimeout(tick, COUNT_STEP);
        } else {
          showCount(0, true);
          countTimer = setTimeout(() => {
            countEl.replaceChildren();
            done();
          }, 620);
        }
      };
      tick();
    }
    function showCount(n, go) {
      const num = document.createElement("b");
      num.className = "count-num" + (go ? " go" : "");
      num.textContent = go ? t("whack.go") : String(n);
      const info = document.createElement("span");
      info.className = "count-info";
      info.textContent = t("whack.bannerTarget", { h: conf.target, p: conf.total });
      countEl.replaceChildren(num, info);
      ctx.sfx.pop();
    }

    const holes = [];
    for (let i = 0; i < 9; i += 1) {
      const cell = document.createElement("div");
      cell.className = "hole";
      const pit = document.createElement("div");
      pit.className = "pit";
      const critter = document.createElement("div");
      critter.className = "critter";
      const lip = document.createElement("div");
      lip.className = "pit-lip";
      const fx = document.createElement("div");
      fx.className = "fx";
      cell.append(pit, critter, lip, fx);
      const hole = { cell, critter, fx, showing: false, kind: "mole", trueKind: "mole", hideTimer: 0, morphTimer: 0 };
      cell.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(hole); });
      holes.push(hole);
      board.appendChild(cell);
    }

    let state = "idle";      // idle | ready | play | cleared | over
    let paused = false;       // إيقاف مؤقت خلف نوافذ المنصة
    let conf = stageConf(1); // إعدادات المرحلة الجارية
    let stages = 0;          // المراحل المكتملة (وحدات التقدم)
    let hits = 0;            // لمسات الخِلد
    let misses = 0;          // الإفلات
    let bombs = 0;           // القنابل (الحيوانات المموهة)
    let left = 0;            // الظهورات المتبقية
    let acc = 0;
    let nextGap = 900;       // الفاصل العشوائي الحالي حتى الظهور التالي
    let sinceDecoy = 0;      // ظهورات متتالية بلا مموّه (لمؤقت الرحمة)
    let loseReason = "";      // misses | bombs | pops
    let stageReviveUsed = false; // فرصة الإعلان استُهلكت في المرحلة الحالية؟
    let pending = 0;
    let bannerTimer = 0;

    /* ---- العدادات البصرية: أيقونات وأشرطة ملوّنة (بلا نصوص) ---- */
    function hud() {
      ctx.onHud({
        units: stages,
        chips: [
          { label: t("whack.stage"), value: String(conf.n), icon: "flag" },
          { label: t("whack.hitsLabel"), value: hits + "/" + conf.target, icon: "target", tone: "good", ratio: hits / conf.target, near: hits / conf.target >= 0.75 },
          { label: t("whack.left"), value: String(Math.max(0, left)), icon: "bolt", ratio: Math.max(0, left) / conf.total },
          { label: t("whack.missLabel"), value: Math.min(misses, conf.missLimit) + "/" + conf.missLimit, icon: "heart", tone: misses / conf.missLimit >= 0.75 ? "bad" : "warn", ratio: Math.min(misses, conf.missLimit) / conf.missLimit },
          { label: t("whack.bombLabel"), value: Math.min(bombs, conf.bombLimit) + "/" + conf.bombLimit, icon: "bomb", tone: bombs / conf.bombLimit >= 0.7 ? "bad" : "warn", ratio: Math.min(bombs, conf.bombLimit) / conf.bombLimit },
        ],
      });
    }

    function applyStageColor() {
      const s = shades(conf.color);
      /* المتغيرات على الغلاف حتى يرثها دليل الصور أعلى اللوح أيضًا */
      wrap.style.setProperty("--mole", conf.color);
      wrap.style.setProperty("--mole-soft", s.soft);
      wrap.style.setProperty("--mole-deep", s.deep);
    }

    /* ---- بانر المرحلة ---- */
    function showBanner(title, sub, mood) {
      const h3 = document.createElement("h3");
      h3.textContent = title;
      const p = document.createElement("p");
      p.textContent = sub;
      banner.replaceChildren(h3, p);
      banner.className = "stage-banner show" + (mood ? " " + mood : "");
    }
    function hideBanner() { banner.className = "stage-banner"; }

    /* ---- إدارة المراحل ---- */
    function startStage(n) {
      conf = stageConf(n);
      hits = 0;
      misses = 0;
      bombs = 0;
      left = conf.total;
      stageReviveUsed = false; // فرصة إعلان جديدة للمرحلة الجديدة
      loseReason = "";
      acc = 0;
      nextGap = randomGap(); // أول ظهور بفاصل عشوائي أيضًا
      applyStageColor();
      hideBanner();
      hud();
      state = "ready";
      /* عدّاد 3-2-1 مع بقاء دليل الصور ظاهرًا أعلى اللوح — وقت
         كافٍ لمشاهدة الخِلد ✓ والمموّهين ✗ قبل انطلاق المرحلة */
      runCountdown(() => {
        hideBanner();
        state = "play";
      });
    }

    /* إتمام المرحلة بنجاح: يُحدّث الوحدات فيطلق «شاشة الفاصل بين المراحل»
       من الواجهة الموحدة (انسحاب/متابعة) — استئناف اللعب يبدأ المرحلة التالية */
    function stageWon() {
      state = "cleared";
      holes.forEach(drop);
      stages += 1;
      hud();
      ctx.sfx.win();
      showBanner(
        t("whack.stageDone", { n: conf.n }),
        t("whack.stageDoneSub", { b: STAGE_POINTS * conf.n }),
        "win",
      );
    }

    function lose(reason) {
      state = "over";
      loseReason = reason;
      holes.forEach(drop);
      showBanner(t("whack.stageFail"), t("whack.fail_" + reason), "fail");
      pending = setTimeout(() => {
        pending = 0;
        ctx.onLose({
          units: stages,
          canRevive: true,
          stageReviveUsed, // فرصة واحدة لكل مرحلة: تختفي زر المتابعة إن استُهلكت
          reviveNote: t("whack.reviveNote"),
        });
      }, FAIL_MS);
    }

    /* شروط نهاية المرحلة — الفوز أولًا ثم حدود الخسارة */
    function checkEnd() {
      if (state !== "play") return;
      if (hits >= conf.target) { stageWon(); return; }
      if (misses >= conf.missLimit) { lose("misses"); return; }
      if (bombs >= conf.bombLimit) { lose("bombs"); return; }
      if (left <= 0 && !holes.some((h) => h.showing)) { lose("pops"); return; }
    }

    /* ---- الظهور — بخوارزمية الخداع ---- */
    function pop() {
      if (state !== "play" || left <= 0) return;
      const idle = holes.filter((h) => !h.showing);
      if (!idle.length) return;
      const hole = idle[Math.floor(Math.random() * idle.length)];
      left -= 1; // كل ظهور يُخصم مهما كانت نتيجته

      /* مؤقت الرحمة: لا يمر أكثر من 6 ظهورات بلا مموّه — القنبلة
         تفرض نفسها دوريًا حتى يتعلم اللاعب التمييز */
      const pity = sinceDecoy >= PITY_MAX;
      const decoy = pity || Math.random() < conf.decoyChance;
      sinceDecoy = decoy ? 0 : sinceDecoy + 1;

      const trueKind = decoy ? (Math.random() < 0.5 ? "cat" : "rabbit") : "mole";
      hole.trueKind = trueKind;

      /* ما تراه هو ما تحصل عليه: الحيوان يظهر بشكله الحقيقي من أول
         لحظة — الخِلد يبقى خِلدًا والقنابل (قطة/أرنب) تظهر كما هي
         بلا أي تنكر ولا تحول تحت إصبع اللاعب */
      hole.kind = trueKind;
      hole.critter.innerHTML = CRITTERS[hole.kind];
      hole.showing = true;
      hole.cell.classList.add("up");
      clearTimeout(hole.hideTimer);
      hole.hideTimer = setTimeout(() => onRetreat(hole), conf.life);
      clearTimeout(hole.morphTimer);
      hole.morphTimer = 0;
      ctx.sfx.pop();
      hud();
    }

    /* عودة الحيوان إلى الجحر دون لمس */
    function onRetreat(hole) {
      hole.hideTimer = 0;
      clearTimeout(hole.morphTimer);
      hole.morphTimer = 0;
      hole.showing = false;
      hole.cell.classList.remove("up");
      if (state !== "play") return;
      if (hole.kind === "mole") {
        misses += 1;
        floatTag(hole, t("whack.missTag"), "warn");
        flash(hole, "hit-warn");
        ctx.sfx.tap();
      }
      hud();
      checkEnd();
    }

    function drop(hole) {
      clearTimeout(hole.hideTimer);
      hole.hideTimer = 0;
      clearTimeout(hole.morphTimer);
      hole.morphTimer = 0;
      if (!hole.showing) return;
      hole.showing = false;
      hole.cell.classList.remove("up");
    }

    /* ---- اللمس ---- */
    function tap(hole) {
      if (state !== "play" || paused || !hole.showing) return;
      drop(hole);
      if (hole.kind === "mole") {
        hits += 1;
        ctx.sfx.merge();
        floatTag(hole, "+1", "good");
        burst(hole, "good");
        flash(hole, "hit");
      } else {
        /* القنبلة: انفجار لا يُخطئ — وميض أحمر يغمر اللوح واهتزاز
           قوي وحلقة صدمة تتوسع من الجحر: «لمست الخطأ!» */
        bombs += 1; // الحيوان المموه بلون الخِلد = قنبلة
        ctx.sfx.miss();
        floatTag(hole, t("whack.bombTag"), "bad bomb-tag");
        burst(hole, "bad", 14);
        flash(hole, "hit-bad");
        shockwave(hole);
        bombFlash.classList.remove("boom");
        void bombFlash.offsetWidth; // إعادة تشغيل الحركة
        bombFlash.classList.add("boom");
        board.classList.add("quake");
        setTimeout(() => board.classList.remove("quake"), 500);
      }
      hud();
      checkEnd();
    }

    /* ---- المؤثرات الفورية ---- */
    function flash(hole, cls) {
      hole.cell.classList.add(cls);
      setTimeout(() => hole.cell.classList.remove(cls), 340);
    }

    function floatTag(hole, text, cls) {
      const tag = document.createElement("span");
      tag.className = "float-tag " + cls;
      tag.textContent = text;
      hole.fx.appendChild(tag);
      setTimeout(() => tag.remove(), 760);
    }

    function burst(hole, cls, n = 8) {
      for (let i = 0; i < n; i += 1) {
        const spark = document.createElement("i");
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.6;
        const dist = 26 + Math.random() * 34;
        spark.className = "spark " + cls;
        spark.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(1) + "px");
        spark.style.setProperty("--dy", (Math.sin(ang) * dist + 16).toFixed(1) + "px");
        hole.fx.appendChild(spark);
        setTimeout(() => spark.remove(), 560);
      }
    }

    /* حلقة صدمة تتوسع من جحر القنبلة */
    function shockwave(hole) {
      const ring = document.createElement("i");
      ring.className = "ring blast";
      hole.fx.appendChild(ring);
      setTimeout(() => ring.remove(), 560);
    }

    /* ---- حلقة اللعب: فاصل عشوائي مختلف قبل كل ظهور ----
       لا إيقاع ثابت أبدًا: اللاعب يبقى مركّزًا ولا يعرف لحظة
       ظهور الخِلد — فترات الظهور مختلفة ومتدرجة عشوائيًا،
       وسرعة صعود الخِلد ونزوله بقاء كما هي (conf.life)
       ومن المرحلة 2: ظهور مزدوج أحيانًا (خِلد ومموّه معًا) */
    function randomGap() {
      /* من 0.75× الأساس إلى 1.6× — تشتّت طبيعي غير قابل للتوقع */
      return Math.round(conf.gap * (0.75 + Math.random() * 0.85));
    }
    function step(dt) {
      if (state !== "play" || paused) return;
      acc += dt * 1000;
      if (acc >= nextGap) {
        acc = 0;
        nextGap = randomGap();
        pop();
        if (conf.n >= 2 && Math.random() < 0.15) pop();
      }
    }

    return {
      start() {
        stages = 0;
        startStage(1);
        loop.start();
      },
      stop() {
        loop.stop();
        unfit();
        clearTimeout(pending);
        clearTimeout(bannerTimer);
        clearTimeout(countTimer);
        holes.forEach((h) => { clearTimeout(h.hideTimer); clearTimeout(h.morphTimer); h.hideTimer = 0; h.morphTimer = 0; });
        wrap.remove();
      },
      /* إيقاف مؤقت خلف نوافذ المنصة (الظهورات تتجمد) */
      pause() { paused = true; },
      /* استئناف اللعب: بعد شاشة الفاصل يبدأ المرحلة التالية مباشرة */
      resume() {
        paused = false;
        if (state === "cleared") startStage(conf.n + 1);
      },
      /* متابعة المرحلة بعد إعلان الخسارة: +10 ظهورات إضافية
         (وتراجع العداد المتجاوز حدّه إلى ما تحته) لاستكمال المرحلة */
      revive() {
        if (state !== "over") return;
        clearTimeout(pending);
        pending = 0;
        stageReviveUsed = true; // الفرصة الوحيدة في هذه المرحلة
        left += REVIVE_POPS;
        if (loseReason === "misses") misses = conf.missLimit - 1;
        if (loseReason === "bombs") bombs = conf.bombLimit - 1;
        hideBanner();
        hud();
        state = "play";
      },
    };
  },
};
