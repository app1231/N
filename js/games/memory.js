/* ============================================================
   لعبة: الذاكرة — مطابقة الأزواج بعدد حركات سخي (بلا مؤقت)
   ------------------------------------------------------------
   - الوجوه 24 حيوانًا برسم كرتوني احترافي متمايز تمامًا — كل
     حيوان بقصّة ظل ولون مستقلين فلا يتشابه اثنان
   - توزيع عشوائي احترافي: لا تلتحم نسختا البطاقة نفسها أفقيًا
     أو رأسيًا أبدًا — انتشار عشوائي متوازن على كل اللوح
   - البطاقات مقلوبة من البداية: يظهر ظهر البطاقة فقط — يكشف
     اللاعب بطاقتين في كل محاولة
   - بطاقات كثيرة تملأ الشاشة: المرحلة 1: 24 بطاقة، ثم 30 و36 و42
     و48 (كل لوح تكمله يعود أكبر — والبطاقات تصغر تلقائيًا لتتسع)
   - لا مؤقت زمني: لكل لوح عدد حركات سخي يزداد قليلًا مع كل
     مرحلة أكبر — ونفاد الحركات يخسرك الجولة
   - كل لوح مكتمل = مرحلة (+3/+6/+9 نقاط عبر النظام الموحد)
   ============================================================ */
import { fitBox } from "./engine.js";
import { t } from "../i18n.js";
import { ANIMALS } from "./animals.js";

/** درجات اللوح: (أعمدة، صفوف) — بطاقات أصغر وأكثر تملأ الشاشة:
    المرحلة 1: 24 بطاقة (4×6) ثم 30 و36 و42 و48 */
const TIERS = [[4, 6], [5, 6], [6, 6], [6, 7], [6, 8]];
/** عدد الحركات: ~3 لكل زوج (سخي) ويزداد قليلًا مع كل مرحلة أكبر —
    اللوح الأكبر حركاته أكثر نسبيًا فلا تضيق مع اتساعه */
const movesFor = (pairs, stage) => Math.ceil(pairs * Math.min(3.6, 3.0 + (stage - 1) * 0.15));
/** إعلان المتابعة يمنح هذه الحركات الإضافية (مغرٍ للمشاهدة) */
const REVIVE_MOVES = 8;

export default {
  id: "memory",
  hudLabelKey: "play.stages",
  economy: { milestoneStart: 1, milestoneEvery: 1, milestoneReward: 3 },

  mount(host, ctx) {
    const board = document.createElement("div");
    board.className = "mem-grid";
    host.appendChild(board);

    let cards = [];
    let flipped = [];
    let locked = false;
    let matched = 0;      // أزواج اللوح الحالي
    let stages = 0;       // المراحل المكتملة (وحدات التقدم)
    let stage = 1;        // المرحلة الحالية
    let movesLeft = 0;
    let movesTotal = 0;   // إجمالي حركات اللوح (لشريط التقدم البصري)
    let state = "idle";   // idle | play | over
    let paused = false;   // إيقاف مؤقت خلف نوافذ المنصة
    let pending = 0;
    let flipTimer = 0;
    let unobserve = null;

    /* ---- العدادات البصرية: المرحلة + الحركات كشريط ملوّن ---- */
    function hud() {
      const frac = movesTotal > 0 ? Math.max(0, movesLeft) / movesTotal : 0;
      ctx.onHud({
        units: stages,
        chips: [
          { label: t("play.stages"), value: String(stage), icon: "flag" },
          { label: t("play.moves"), value: String(Math.max(0, movesLeft)), icon: "bolt", tone: frac <= 0.25 ? "bad" : "good", ratio: frac },
        ],
      });
    }

    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }

    /* توزيع عشوائي احترافي: بعد الخلط العادل نتأكد ألا يتقابل
       نسختا البطاقة نفسها أفقيتًا أو رأسيًا — فلا يرى اللاعب «كل
       صورة بجانب شبيهتها» بل انتشارًا عشوائيًا متوازنًا على اللوح.
       الإصلاح بتبديل عشوائي حتى يمر الفحص (أو إعادة خلط كاملة) */
    function spreadDeck(deck, cols) {
      /* مجموعة الورق نصوص فنية خالصة — التطابق مقارنة نصية مباشرة */
      const same = (a, b) => a === b;
      const bad = (i) => {
        const c = i % cols;
        if (c > 0 && same(deck[i - 1], deck[i])) return true;          // جار أفقي
        if (i >= cols && same(deck[i - cols], deck[i])) return true;   // جار رأسي
        return false;
      };
      for (let attempt = 0; attempt < 24; attempt += 1) {
        if (attempt > 0) shuffle(deck);
        for (let pass = 0; pass < 40; pass += 1) {
          let ok = true;
          for (let i = 1; i < deck.length; i += 1) {
            if (!bad(i)) continue;
            ok = false;
            const j = Math.floor(Math.random() * deck.length);
            [deck[i], deck[j]] = [deck[j], deck[i]];
          }
          if (ok) {
            let clean = true;
            for (let i = 1; i < deck.length; i += 1) if (bad(i)) { clean = false; break; }
            if (clean) return deck;
          }
        }
      }
      return deck; // نادر جدًا: يبقى توزيعًا عشوائيًا عادلًا على أي حال
    }

    /* لوح جديد: بطاقات مقلوبة من البداية — الظهر ظاهر فقط */
    function startStage(n) {
      stage = n;
      const [cols, rows] = TIERS[Math.min(n - 1, TIERS.length - 1)];
      const pairs = (cols * rows) / 2;
      movesLeft = movesFor(pairs, n);
      movesTotal = movesLeft;
      const deck = spreadDeck(shuffle([...ANIMALS.slice(0, pairs), ...ANIMALS.slice(0, pairs)]), cols);
      cards = deck.map((art) => ({ art, done: false, el: null }));
      flipped = [];
      locked = false;
      matched = 0;
      board.replaceChildren();
      board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      board.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
      if (unobserve) unobserve();
      unobserve = fitBox(host, board, cols / rows); // ملء الشاشة
      cards.forEach((card, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mem-card";
        btn.dataset.i = String(i);
        const back = document.createElement("span");
        back.className = "face back";
        back.textContent = "◆";
        const front = document.createElement("span");
        front.className = "face front";
        front.innerHTML = card.art; // رسم كرتوني ثابت (ليس نصًا من المستخدم)
        btn.append(back, front);
        card.el = btn;
        board.appendChild(btn);
      });
      state = "play";
      hud();
    }

    function finish() {
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = 0;
        ctx.onLose({
          units: stages,
          canRevive: true,
          reviveNote: t("memory.revive"),
        });
      }, 500);
    }

    function onTap(e) {
      const btn = e.target.closest(".mem-card");
      if (!btn || state !== "play" || locked || paused) return;
      const card = cards[Number(btn.dataset.i)];
      if (!card || card.done || btn.classList.contains("flip")) return;

      btn.classList.add("flip");
      ctx.sfx.tap();
      flipped.push(card);

      if (flipped.length < 2) return;
      /* كل محاولة كشف زوج = حركة واحدة تُخصم من رصيد الحركات */
      movesLeft -= 1;
      hud();
      const [a, b] = flipped;
      if (a.art === b.art) {
        a.done = true;
        b.done = true;
        a.el.classList.add("done");
        b.el.classList.add("done");
        matched += 1;
        flipped = [];
        ctx.sfx.merge();
        hud();
        if (matched * 2 === cards.length) {
          /* اكتمال اللوح = إتمام المرحلة (وحدة تقدم واحدة) → شاشة الفاصل */
          stages += 1;
          state = "stageclear";
          ctx.sfx.win();
          hud();
        }
      } else {
        locked = true;
        clearTimeout(flipTimer);
        flipTimer = setTimeout(() => {
          a.el.classList.remove("flip");
          b.el.classList.remove("flip");
          flipped = [];
          locked = false;
          /* نفاد الحركات قبل إكمال الأزواج = خسارة الجولة */
          if (movesLeft <= 0) {
            state = "over";
            ctx.sfx.miss();
            finish();
          }
        }, 650);
      }
    }
    board.addEventListener("pointerdown", onTap);

    return {
      start() { stages = 0; startStage(1); },
      stop() {
        if (unobserve) unobserve();
        clearTimeout(pending);
        clearTimeout(flipTimer);
        board.removeEventListener("pointerdown", onTap);
        board.remove();
      },
      /* إيقاف مؤقت خلف نوافذ المنصة */
      pause() { paused = true; },
      /* استئناف: بعد شاشة الفاصل يبدأ المرحلة (اللوح) التالية */
      resume() {
        paused = false;
        if (state === "stageclear") startStage(stage + 1);
      },
      /* متابعة اللعب بعد الإعلان: +8 حركات إضافية سخية لاستكمال اللوح
         (مكافأة مشاهدة الإعلان يجب أن تكون مغرية لا رمزية) */
      revive() {
        if (state !== "over") return;
        clearTimeout(pending);
        pending = 0;
        movesLeft += REVIVE_MOVES;
        movesTotal = Math.max(movesTotal, movesLeft);
        locked = false;
        flipped = [];
        state = "play";
        hud();
      },
    };
  },
};
