/* ============================================================
   صفحة اللعبة — بطاقة 3D مختصرة جدًا لكل الألعاب
   ------------------------------------------------------------
   - شاشة البدء: بطاقة لعبة 3D واحدة فقط: رسم اللعبة المجسّم
     + سطر واحد قصير جدًا (اللمسة الوحيدة الضرورية) + ثمن الدخول
     بلا أي شروحات طويلة
   - زر الإلغاء أيقونة X فقط (بلا نصوص)
   - الجلسة ملء الشاشة، والنظام الموحد للمراحل/الانسحاب/النهاية
     في جميع الألعاب — وكل الشاشات بطابع لعبة 3D كرتوني
   - الانسحاب بالنقاط متاح فقط بين المراحل — الخروج أو الخسارة
     أثناء الجولة لا يمنح أي نقاط
   - الخسارة: إعلان متابعة واحد يستعيد نقاط الجولة كاملة ويعيد
     اللاعب للعبة
   ============================================================ */
import { el, toast, openModal, adButton } from "../ui.js";
import { t } from "../i18n.js";
import { ECONOMY } from "../config.js";
import { subscribe, canAfford, payEntry, entryCost,
  withdrawRun, loseRun, grantDouble, recordAd, runBank, nextMilestone,
  milestonesReached, stageReward } from "../store.js";
import { PLACEMENTS, showRewarded } from "../ads.js";
import { refresh } from "../router.js";
import { createTopbar } from "../components/topbar.js";
import { watchRefillAd, toastAdResult } from "../components/settings.js";
import { sfx } from "../sound.js";
import { iconNode, artNode, ICONS } from "../games/art.js";
import { getGame, loadGame } from "../games/index.js";

/* أدوات شاشات الألعاب: شعار مجسّم، لوحة نتيجة، قصاصات احتفال، أزرار سميكة */
let session = null;
export function getSession() { return session; }

function gsEmblem(name, { small = false, glow = "rgba(255,210,63,.38)" } = {}) {
  return el("div", { class: "gs-emblem" + (small ? " small" : ""), style: { "--gs-glow": glow } }, iconNode(name));
}

function gsScore(label, value) {
  return el("div", { class: "gs-score" },
    iconNode("coin", "coin-ico"),
    el("b", {}, String(value)),
    el("span", { class: "gs-score-label" }, label),
  );
}

function confetti() {
  const wrap = el("div", { class: "gs-confetti" });
  const colors = ["#ffd23f", "#3fd8ff", "#ff4d9d", "#39ff9e", "#a86bff"];
  for (let i = 0; i < 16; i += 1) {
    const piece = el("i");
    piece.style.left = (Math.random() * 100).toFixed(1) + "%";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = (2.2 + Math.random() * 1.7).toFixed(2) + "s";
    piece.style.animationDelay = (Math.random() * 1.8).toFixed(2) + "s";
    wrap.appendChild(piece);
  }
  return wrap;
}

/* زر إعلان بطابع الألعاب السميك: أيقونة فيديو + تسمية */
function gsAdButton(label) {
  return el("button", { class: "gs-btn ad", type: "button" }, iconNode("video"), el("span", {}, label));
}

export async function mountGame(gameId) {
  const meta = getGame(gameId);
  if (!meta) { location.hash = "#/"; return { el: el("div"), destroy() {} }; }

  let def;
  try {
    def = await loadGame(gameId);
  } catch (err) {
    console.error(err);
    return mountLoadError(meta);
  }

  const topbar = createTopbar({ backTo: "#/", title: t(gameId + ".name"), icon: iconNode(meta.svg || "joystick", "tb-game-ico") });

  /* اقتصاد اللعبة: الافتراضي العام أو اقتصاد خاص بلعبة (كسر الطوب واضرب الخلد والطائر) */
  const cfg = def.economy || ECONOMY;

  /* بطاقة البدء 3D المختصرة: رسم اللعبة + سطر واحد قصير جدًا + ثمن الدخول
     بلا أي شروحات طويلة — كل التفاصيل اكتشفها اللاعب باللعب */
  const how = el("section", { class: "tip-card" },
    el("div", { class: "tip-art" }, artNode(gameId)),
    el("p", { class: "tip-line" }, t(gameId + ".tip")),
    el("div", { class: "tip-cost" }, iconNode("coin", "tip-coin"), t("play.costShort", { n: ECONOMY.entryCost })),
  );

  /* شريط الإجراءات المثبّت: البدء (أو زر الإعلان المباشر) + الإلغاء
     لا سطر تحذير أحمر: زر الإعلان يشرح نفسه — والضغط عليه يشغّل الإعلان
     مباشرة ويمنح النقاط ثم يبدأ الجولة (شاشة واحدة) */
  const playBtn = el("button", { class: "btn primary block", type: "button" },
    t("play.start", { n: entryCost() }));
  playBtn.addEventListener("click", () => { sfx.tap(); startSession(); });
  const refillBtn = adButton(t("game.refill", { n: ECONOMY.adRefillPoints }));
  refillBtn.addEventListener("click", async () => {
    sfx.tap();
    refillBtn.disabled = true;
    const ok = await watchRefillAd();
    refillBtn.disabled = false;
    if (ok) startSession(); // إعلان مكتمل = نقاط مضافة → ابدأ الجولة فورًا
  });
  /* زر الإلغاء: أيقونة X فقط (بلا نص) */
  const cancelBtn = el("button", {
    class: "icon-btn x-cancel", type: "button", "aria-label": t("common.cancel"),
  }, iconNode("x", "x-ico"));
  cancelBtn.addEventListener("click", () => { sfx.tap(); location.hash = "#/"; });
  const action = el("div", { class: "pb-action" }, playBtn, cancelBtn);
  const playbar = el("div", { class: "playbar" }, action);

  const view = el("main", { class: "view game-view" },
    topbar.el, how, playbar,
  );

  /* ---- تحديث العرض ---- */
  function updatePlaybar() {
    const affordable = canAfford();
    action.replaceChildren(affordable ? playBtn : refillBtn, cancelBtn);
  }

  /* ---- جلسة اللعب ---- */
  function startSession() {
    if (session) return;
    if (!canAfford()) return; // زر الإعلان الأخضر يعيد المحاولة بعد المكافأة

    /* الشريط المحفّز أعلى الشاشة: الوحدات + رصيد الجولة + المرحلة القادمة */
    const unitsVal = el("b", {}, "0");
    const bankVal = el("b", {}, "0");
    const nextVal = el("span", { class: "ib-next" },
      t("play.nextBonus", { n: nextMilestone(0, cfg), b: stageReward(1, cfg) }));
    const bankBarFill = el("i");
    const bankBar = el("div", { class: "ib-bar" }, bankBarFill);
    const chipRow = el("div", { class: "chip-row" });
    const host = el("div", { class: "play-host" });
    const s = { host, ended: false, continued: false, inBreak: false, controller: null, modal: null,
      breakModal: null, ctx: null, view: null, units: 0, bonus: 0, cfg };

    let shownBank = -1;
    function renderIncentive() {
      const bank = runBank(s.units, s.cfg, s.bonus);
      const reached = milestonesReached(s.units, s.cfg);
      unitsVal.textContent = String(s.units);
      bankVal.textContent = String(bank);
      if (bank !== shownBank) {
        shownBank = bank;
        const host = bankVal.parentElement;
        host.classList.remove("gain");
        void host.offsetWidth;
        host.classList.add("gain");
      }
      nextVal.textContent = t("play.nextBonus", {
        n: nextMilestone(s.units, s.cfg),
        b: stageReward(reached + 1, s.cfg),
      });
      const span = s.cfg.milestoneEvery;
      const within = ((s.units % span) + span) % span;
      bankBarFill.style.width = (s.units === 0 ? 0 : Math.min(100, (within === 0 ? span : within) / span * 100)) + "%";
    }
    s.renderIncentive = renderIncentive; // متاح لنوافذ النهاية لتحديث الرصيد بعد المضاعفة

    /* زر «انسحاب» (أثناء اللعب): يفتح نافذة تأكيد قصيرة — واللعبة
       تتجمد خلف النافذة حتى الحسم. (الانسحاب بالنقاط يبقى متاحًا
       فقط بين المراحل من شاشة الفاصل) */
    const quitBtn = el("button", { class: "btn small quit", type: "button" }, t("play.withdraw"));
    quitBtn.addEventListener("click", () => { sfx.tap(); confirmWithdraw(s); });
    /* نافذة تأكيد الانسحاب: عنوان + زرا البقاء والانسحاب فقط — بلا نص طويل */
    function confirmWithdraw(s) {
      if (s.ended || s.inBreak || s.quitModal) return;
      pauseGame(s);
      /* زر «متابعة اللعب» بأيقونة تشغيل كرتونية — بلا كلمة رسمية */
      const stayBtn = el("button", { class: "gs-btn", type: "button" },
        iconNode("play"),
        el("span", {}, t("play.stay")));
      const quitYes = el("button", { class: "gs-btn gold", type: "button" },
        iconNode("coin"),
        el("span", {}, t("withdraw.confirm")));
      s.quitModal = openModal(
        el("div", { class: "gs withdraw-confirm" },
          gsEmblem("pouch", { glow: "rgba(255,210,63,.4)" }),
          el("h2", { class: "gs-title" }, t("withdraw.title")),
          stayBtn,
          quitYes,
        ),
        { dismissible: false, centered: true, onClose: () => { s.quitModal = null; } },
      );
      stayBtn.addEventListener("click", () => {
        try { s.quitModal.close(); } catch (err) { /* سبق إغلاقها */ }
        resumeGame(s);
      });
      quitYes.addEventListener("click", () => {
        try { s.quitModal.close(); } catch (err) { /* سبق إغلاقها */ }
        quitRun(s);
      });
    }
    function quitRun(s) {
      if (s.ended) return;
      s.ended = true;
      clearTimeout(s.cashTimer);
      cashBtn.classList.remove("show");
      loseRun(gameId, s.units, s.cfg, s.bonus);
      if (s.breakModal) { try { s.breakModal.close(); } catch (err) { /* سبق إغلاقها */ } }
      if (s.quitModal) { try { s.quitModal.close(); } catch (err) { /* سبق إغلاقها */ } }
      s.inBreak = false;
      showEndScreen(s, { won: false });
    }

    /* نافذة «انسحب الآن» الذهبية (للألعاب الصامتة كالبرج): تظهر فور
       إتمام كل مرحلة لبضع ثوانٍ دون أي إيقاف للعب — وهي اللحظة
       الوحيدة لسحب نقاط الجولة أثناء شاشة اللعب */
    const cashLabel = el("span", { class: "cash-label" });
    const cashBtn = el("button", { class: "btn money cashout", type: "button" },
      iconNode("coin", "cash-ico"), cashLabel);
    cashBtn.addEventListener("click", () => {
      sfx.tap();
      clearTimeout(s.cashTimer);
      cashBtn.classList.remove("show");
      if (s.ended || s.inBreak) return;
      s.ended = true;
      handleWithdraw(s);
    });
    function showCashWindow() {
      if (s.ended || s.inBreak) return;
      cashLabel.textContent = t("play.cashNow", { n: runBank(s.units, s.cfg, s.bonus) });
      cashBtn.classList.remove("show");
      void cashBtn.offsetWidth;
      cashBtn.classList.add("show");
      clearTimeout(s.cashTimer);
      s.cashTimer = setTimeout(() => cashBtn.classList.remove("show"), 7000);
    }

    /* تنبيه الانسحاب أعلى الشاشة (حيث تُعرّفه اللعبة): يوضح ما يأخذه اللاعب */
    const hint = def.withdrawHintKey
      ? el("p", { class: "ib-hint" }, t(def.withdrawHintKey))
      : null;

    s.view = el("div", { class: "playview" },
      el("div", { class: "hud" },
        el("div", { class: "hud-row" },
          el("div", { class: "hud-units" }, iconNode("flag", "ib-ico"), unitsVal, el("span", { class: "ib-label" }, t(def.hudLabelKey || "play.blocks"))),
          el("div", { class: "hud-bank" }, el("span", { class: "ib-label" }, t("play.score")), iconNode("coin", "ib-ico"), bankVal),
          quitBtn,
        ),
        bankBar,
        cashBtn,
        nextVal,
        hint,
        chipRow,
      ),
      host,
    );
    document.body.appendChild(s.view);
    session = s;

    let chipNodes = [];
    s.ctx = {
      sfx,
      /** يبلغ الواجهة بعدد وحدات التقدم الحالي (مراحل، كتل، أنابيب…) */
      onHud(data) {
        if (typeof data.units === "number") {
          const before = milestonesReached(s.units, s.cfg);
          s.units = data.units;
          const now = milestonesReached(s.units, s.cfg);
          renderIncentive();
          if (now > before) {
            /* البرج (وأي لعبة هادئة): إتمام المرحلة لا يوقف اللعب —
               إشعار أعلى الشاشة فقط (pointer-events: none فلا يحجب شيئًا)
               + نافذة «انسحب الآن» الذهبية لبضع ثوانٍ، والبقية تفتح شاشة الفاصل */
            if (def.quietStages) { toast(t("tower.stageUp", { n: now }) + " 🎉", { top: true }); showCashWindow(); }
            else interStage(s, now);
          }
        }
        /* عدادات اللعبة: أيقونات وأشرطة ملوّنة متوهجة بدل النصوص —
           يقرؤها اللاعب بنظرة واحدة دون أن يرفع عينه عن اللعب */
        const chips = data.chips || [];
        if (chips.length !== chipNodes.length) {
          chipRow.replaceChildren();
          chipNodes = chips.map(() => {
            const root = el("span", { class: "chip vchip" });
            const ico = el("span", { class: "ico v-ico" });
            const bar = el("span", { class: "vbar" }, el("i"));
            const value = el("b", {});
            root.append(ico, bar, value);
            chipRow.appendChild(root);
            return { root, ico, bar, fill: bar.firstChild, value, lastIcon: null };
          });
        }
        chips.forEach((chip, i) => {
          const node = chipNodes[i];
          const iconName = chip.icon || "flag";
          if (node.lastIcon !== iconName) {
            node.lastIcon = iconName;
            node.ico.innerHTML = ICONS[iconName] || ICONS.flag || "";
          }
          node.root.title = chip.label || "";
          const text = String(chip.value);
          if (node.value.textContent !== text) {
            node.value.textContent = text;
            node.root.classList.remove("tick");
            void node.root.offsetWidth;
            node.root.classList.add("tick");
          }
          if (typeof chip.ratio === "number") {
            node.bar.classList.add("on");
            node.fill.style.width = (Math.max(0, Math.min(1, chip.ratio)) * 100).toFixed(1) + "%";
          } else {
            node.bar.classList.remove("on");
          }
          if (chip.tone) node.root.dataset.tone = chip.tone;
          else node.root.removeAttribute("data-tone");
          node.root.classList.toggle("near", !!chip.near);
        });
      },
      onLose(result) {
        if (session !== s || s.ended) return;
        s.ended = true;
        clearTimeout(s.cashTimer);
        cashBtn.classList.remove("show");
        handleLose(s, result.units ?? s.units, result);
      },
    };

    try {
      s.controller = def.mount(host, s.ctx);
    } catch (err) {
      console.error(err);
      endSession();
      toast(t("game.loadError"));
      return;
    }

    // ثمن الدخول يُخصم لحظة بدء اللعب فعليًا ولا يُعاد عند الخسارة
    payEntry();
    updatePlaybar();
    renderIncentive();

    // الدخول للعب مباشرة — التعليمات كلها كانت في الشاشة السابقة
    s.controller.start();
  }

  /* ---- إيقاف/استئناف اللعبة خلف النوافذ ---- */
  function pauseGame(s) {
    try { if (s.controller && s.controller.pause) s.controller.pause(); } catch (err) { console.error(err); }
  }
  function resumeGame(s) {
    try { if (s.controller && s.controller.resume) s.controller.resume(); } catch (err) { console.error(err); }
  }

  /* ---- شاشة الفاصل بين المراحل (بعد إتمام كل مرحلة بنجاح) ----
     تخيّر اللاعب بين «انسحاب» و«متابعة للمرحلة التالية» — بطابع لعبة
     كامل: كأس مجسّم + قصاصات احتفال + لوحة نتيجة + أزرار سميكة */
  function interStage(s, stageNum) {
    if (s.ended || s.inBreak) return;
    s.inBreak = true;
    pauseGame(s);

    const bank = runBank(s.units, s.cfg, s.bonus);
    const nextReward = stageReward(stageNum + 1, s.cfg);

    const continueBtn = el("button", { class: "gs-btn", type: "button" },
      iconNode("play"),
      el("span", {}, t("stagebreak.continue")));
    continueBtn.addEventListener("click", () => {
      s.breakModal.close();
      s.inBreak = false;
      resumeGame(s); // اللعبة تكمل المرحلة التالية (استئنافها يبدأها)
    });
    /* زر الانسحاب يعرض المبلغ نفسه («خذ ن نقطة») ويفتح مباشرة شاشة
       النتيجة الموحدة — دمج تأكيد الانسحاب مع النتيجة في شاشة واحدة */
    const withdrawBtn = el("button", { class: "gs-btn gold", type: "button" },
      el("span", {}, t("exit.take", { n: bank })));
    withdrawBtn.addEventListener("click", () => {
      s.breakModal.close();
      s.ended = true;
      handleWithdraw(s);
    });

    s.breakModal = openModal(
      el("div", { class: "gs stage-break" },
        confetti(),
        gsEmblem("trophy", { glow: "rgba(255,210,63,.42)" }),
        el("h2", { class: "gs-title win" }, t("stagebreak.title", { n: stageNum })),
        gsScore(t("play.score"), bank),
        el("p", { class: "gs-teaser" }, t("stagebreak.next", { b: nextReward })),
        continueBtn,
        withdrawBtn,
      ),
      { dismissible: false, centered: true, onClose: () => { s.inBreak = false; } },
    );
  }

  /* ---- الانسحاب: يأخذ رصيد الجولة + يفتح شاشة النتيجة الموحدة ----
     (يُستدعى فقط من شاشة الفاصل بين المراحل أو نافذة «انسحب الآن») */
  function handleWithdraw(s) {
    const bank = withdrawRun(gameId, s.units, s.cfg, s.bonus);
    showEndScreen(s, { won: bank > 0, banked: bank });
  }

  /* ---- شاشة النتيجة الموحدة (عند الانسحاب أو الخسارة) ----
     الحالة ب (ربح > 0): كأس مجسّم + قصاصات + زر إعلان مضاعفة + جولة جديدة.
     الحالة أ (ربح = 0): قلب متشقق بلا أي زر إعلان — بلا أي ذكر للنقاط
     الضائعة (لا نص محبط) — زرا جولة جديدة والرئيسية فقط */
  function showEndScreen(s, { won, banked = 0 }) {
    const note = el("p", { class: "gs-note" });
    /* زر الرئيسية: أيقونة منزل كرتونية 3D — بلا كلمة رسمية */
    const homeBtn = el("button", { class: "gs-btn home-ico", type: "button", "aria-label": t("end.home") },
      iconNode("home", "home-ico-svg"));
    homeBtn.addEventListener("click", () => { s.modal.close(); endSession(); location.hash = "#/"; });
    /* زر جولة جديدة: أيقونة سهم دائري كرتونية */
    const againBtn = el("button", { class: "gs-btn", type: "button" },
      iconNode("replay"),
      el("span", {}, t("end.again")));
    againBtn.addEventListener("click", () => { s.modal.close(); endSession(); startSession(); });

    const card = el("div", { class: "gs end-sheet" });
    const add = (...nodes) => card.append(...nodes.filter(Boolean));
    if (won) {
      /* الحالة ب: ربح نقاطًا — كأس + قصاصات + زر مكافأة مضاعفة النتيجة */
      const doubleBtn = gsAdButton(t("end.double"));
      doubleBtn.addEventListener("click", async () => {
        doubleBtn.disabled = true;
        const result = await showRewarded(PLACEMENTS.DOUBLE);
        doubleBtn.disabled = false;
        if (!result.ok) { toastAdResult(result); return; }
        recordAd();
        grantDouble(banked, { gameId });
        note.textContent = t("end.doubled", { n: banked });
        doubleBtn.remove();
      });
      add(
        confetti(),
        gsEmblem("trophy", { glow: "rgba(255,210,63,.42)" }),
        el("h2", { class: "gs-title win" }, t("end.winTitle", { n: banked })),
        gsScore(t("play.score"), banked),
        note,
        doubleBtn,
        againBtn,
        homeBtn,
      );
    } else {
      /* الحالة أ: خسارة (أو انسحاب بصفر) — بلا أي زر إعلان ولا ذكر للضائع */
      add(
        gsEmblem("heartCracked", { glow: "rgba(255,77,109,.3)" }),
        el("h2", { class: "gs-title lose" }, t("end.loseTitle")),
        note,
        againBtn,
        homeBtn,
      );
    }
    s.modal = openModal(card, { dismissible: false, centered: true });
  }

  /* ---- الخسارة: عرض إعلان متابعة واحد إن توفر، ثم شاشة النهاية ----
     إعلان المتابعة يستعيد نقاط الجولة كاملة ويعيد اللاعب للعبة
     (في كسر الطوب: +5 كرات وإرجاع الجدار عند خسارة المستوى 0؛
     في اضرب الخلد: +10 ظهورات لكل مرحلة) */
  function handleLose(s, units, result = {}) {
    const lost = loseRun(gameId, units, s.cfg, s.bonus);
    // إن كانت شاشة الفاصل مفتوحة أثناء الخسارة تُغلق أولًا
    if (s.breakModal) { try { s.breakModal.close(); } catch (err) { /* سبق إغلاقها */ } }
    s.inBreak = false;

    /* هل استُهلك إعلان المتابعة؟ مرة واحدة في الجولة للألعاب العامة؛ وبعض
       الألعاب (اضرب الخلد) تبلّغ عن stageReviveUsed لكل مرحلة فتُصبح الفرصة
       مرة واحدة لكل مرحلة بدل مرة واحدة في الجولة */
    const reviveSpent = result.canRevive === false
      || (result.stageReviveUsed === undefined ? s.continued : result.stageReviveUsed === true);

    if (reviveSpent) {
      showEndScreen(s, { won: false });
      return;
    }

    const continueBtn = gsAdButton(t("lose.continue"));
    continueBtn.addEventListener("click", async () => {
      continueBtn.disabled = true;
      const adResult = await showRewarded(PLACEMENTS.CONTINUE);
      continueBtn.disabled = false;
      if (!adResult.ok) { toastAdResult(adResult); return; }
      recordAd();
      s.continued = true;
      s.modal.close();
      s.ended = false;
      // استعادة نقاط الجولة كاملة (الوحدات كما كانت) — revive() يعيد اللعب
      toast(t("lose.revived", { n: lost }));
      s.controller.revive();
    });
    const endBtn = el("button", { class: "gs-btn ghost", type: "button" },
      el("span", {}, t("lose.end")));
    endBtn.addEventListener("click", () => {
      s.modal.close();
      showEndScreen(s, { won: false });
    });

    s.modal = openModal(
      el("div", { class: "gs" },
        gsEmblem("heartLife", { glow: "rgba(57,255,158,.35)" }),
        el("h2", { class: "gs-title" }, t("lose.title")),
        result.reviveNote ? el("p", { class: "gs-note" }, result.reviveNote) : null,
        continueBtn,
        endBtn,
      ),
      { dismissible: false, centered: true },
    );
  }

  function endSession() {
    const s = session;
    if (!s) return;
    session = null;
    clearTimeout(s.cashTimer);
    if (s.modal) s.modal.close();
    if (s.breakModal) { try { s.breakModal.close(); } catch (err) { /* سبق إغلاقها */ } }
    if (s.quitModal) { try { s.quitModal.close(); } catch (err) { /* سبق إغلاقها */ } }
    try { s.controller.stop(); } catch (err) { console.error(err); }
    s.view.remove();
    updatePlaybar();
  }

  const unsubscribe = subscribe(() => { if (!session) updatePlaybar(); });

  updatePlaybar();

  return {
    el: view,
    destroy() { unsubscribe(); endSession(); topbar.destroy(); },
  };
}

/** صفحة بديلة عندما يتعذّر تحميل ملف اللعبة (انقطاع الاتصال مثلًا) */
function mountLoadError(meta) {
  const topbar = createTopbar({ backTo: "#/", title: t(meta.id + ".name"), icon: iconNode(meta.svg || "joystick", "tb-game-ico") });
  const retry = el("button", { class: "btn primary block", type: "button", onClick: () => refresh() },
    t("common.retry"));
  const view = el("main", { class: "view" }, topbar.el,
    el("div", { class: "sheet load-error" },
      iconNode(meta.svg || "joystick", "sheet-game-ico"),
      el("h2", {}, t(meta.id + ".name")),
      el("p", { class: "muted" }, t("game.loadError")),
      retry,
    ));
  return { el: view, destroy: () => topbar.destroy() };
}
