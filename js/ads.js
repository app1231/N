/* ============================================================
   إعلانات المكافأة — ثلاث حالات فقط:
     double_result  : مضاعفة نتيجة الفوز
     continue_game  : متابعة اللعب مرة واحدة بعد فقدان الأرواح
     refill_points  : الحصول على نقاط عندما لا يكفي الرصيد للعب
   ------------------------------------------------------------
   وضعان:
   - demo  : إعلان تجريبي داخل المنصة (الافتراضي) لتجربة المسار كاملًا
   - admob : إعلان AdMob الحقيقي عبر H5 Games Ads (Ad Placement API)
             يُفعَّل من js/config.js → ADMOB.enabled = true
   مرجع الواجهة (Google): https://developers.google.com/ad-placement/apis
   ============================================================ */
import { ADMOB } from "./config.js";
import { t } from "./i18n.js";
import { isSoundOn, muteForAd } from "./sound.js";
import { el } from "./ui.js";
import { iconNode } from "./games/art.js";

export const PLACEMENTS = {
  DOUBLE: "double_result",
  CONTINUE: "continue_game",
  REFILL: "refill_points",
};

let admobLoaded = false;

export function adsMode() {
  return ADMOB.enabled && ADMOB.client ? "admob" : "demo";
}

/** تحميل سكربت AdMob عند التفعيل — يُستدعى مرة واحدة عند بدء المنصة */
export function initAds() {
  if (admobLoaded || adsMode() !== "admob") return;
  admobLoaded = true;
  // التهيئة الأولية التي توصي بها Google قبل تحميل السكربت: النداءات تُنتظر في طابور
  window.adsbygoogle = window.adsbygoogle || [];
  window.adBreak = window.adConfig = (o) => window.adsbygoogle.push(o);
  // تحميل الإعلانات مسبقًا لتكون متاحة عند طلبها
  window.adConfig({ preloadAdBreaks: "on", sound: isSoundOn() ? "on" : "off" });
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ADMOB.client);
  if (ADMOB.test) script.dataset.adbreakTest = "on"; // وضع الاختبار — أوقفه قبل النشر
  if (ADMOB.rewardedSlot) script.dataset.admobRewardedSlot = ADMOB.rewardedSlot;
  if (ADMOB.interstitialSlot) script.dataset.admobInterstitialSlot = ADMOB.interstitialSlot;
  document.head.appendChild(script);
}

/**
 * عرض إعلان مكافأة. يجب استدعاؤها من داخل نقرة المستخدم مباشرة.
 * تعيد Promise<{ ok: boolean, reason: "rewarded" | "dismissed" | "unavailable" | "error" }>
 */
export function showRewarded(placement) {
  return adsMode() === "admob" ? admobShow(placement) : demoShow(placement);
}

/* ---------- AdMob الحقيقي ---------- */
const NO_AD_TIMEOUT_MS = 10000; // لا نداء من الحزمة إطلاقًا (السكربت محظور أو لم يُحمَّل)
const AD_MAX_MS = 240000;       // سقف أقصى بعد بدء الإعلان حتى لا يعلق الزر أبدًا

function admobShow(name) {
  return new Promise((resolve) => {
    if (typeof adBreak !== "function") {
      resolve({ ok: false, reason: "unavailable" });
      return;
    }
    let done = false;
    let viewed = false;     // adViewed: اكتملت المشاهدة
    let dismissed = false;  // adDismissed: أُغلق قبل الاكتمال
    let timer = 0;
    let adStatus = "";      // حالة الإعلان التي تُبلّغ عنها الحزمة (للتشخيص)
    const finish = (result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      muteForAd(false);
      resolve(Object.assign(result, { status: adStatus }));
    };
    // النتيجة تُحسم من الوقائع مهما كان ترتيب النداءات؛ adBreakDone يُستدعى دائمًا حتى بلا إعلان
    const settle = () => finish(viewed ? { ok: true, reason: "rewarded" } : { ok: false, reason: dismissed ? "dismissed" : "unavailable" });

    try {
      if (typeof adConfig === "function") adConfig({ sound: isSoundOn() ? "on" : "off" });
      adBreak({
        type: "reward",
        name,
        // تُستدعى فورًا إذا توفّر إعلان؛ استدعاء showAdFn هنا يبقى داخل نقرة المستخدم
        beforeReward: (showAdFn) => { showAdFn(); },
        // قبل الإعلان: كتم أصوات اللعبة (يُستدعى فقط إذا وُجد إعلان مناسب)
        beforeAd: () => {
          clearTimeout(timer);
          muteForAd(true);
          timer = setTimeout(() => finish({ ok: false, reason: "dismissed" }), AD_MAX_MS);
        },
        afterAd: () => { muteForAd(false); settle(); },
        adDismissed: () => { dismissed = true; settle(); },
        adViewed: () => { viewed = true; settle(); },
        // النداء الأخير دائمًا: breakStatus يؤكد النتيجة (viewed / dismissed / لا إعلان ...)
        adBreakDone: (info) => {
          const status = info && info.breakStatus;
          if (status) {
            adStatus = String(status);
            if (status === "viewed") viewed = true;
            else if (status === "dismissed") dismissed = true;
          }
          muteForAd(false);
          settle();
        },
      });
      // إن لم يبدأ أي إعلان ولم تُبلّغ الحزمة بشيء خلال المهلة فالخدمة غير متاحة
      timer = setTimeout(() => finish({ ok: false, reason: "unavailable" }), NO_AD_TIMEOUT_MS);
    } catch (e) {
      finish({ ok: false, reason: "error" });
    }
  });
}

/* ---------- إعلان تجريبي ---------- */
function demoShow(placement) {
  return new Promise((resolve) => {
    const SECONDS = 3;
    let left = SECONDS;
    let done = false;
    let timer = 0;

    const countdown = el("div", { class: "demo-count" });
    const claim = el("button", { class: "btn ad", disabled: true });
    const finish = (result) => {
      if (done) return;
      done = true;
      clearInterval(timer);
      backdrop.remove();
      resolve(result);
    };
    const render = () => {
      if (left > 0) {
        countdown.textContent = t("ad.demo.wait", { n: left });
        claim.textContent = t("ad.demo.wait", { n: left });
      } else {
        countdown.textContent = "▶";
        claim.disabled = false;
        claim.textContent = t("ad.demo.claim");
      }
    };
    claim.addEventListener("click", () => finish({ ok: true, reason: "rewarded" }));
    /* إغلاق بدون مكافأة: أيقونة X فقط (بلا نص) */
    const skip = el("button", { class: "icon-btn demo-skip", type: "button", "aria-label": t("ad.demo.skip") }, iconNode("x", "x-ico"));
    skip.addEventListener("click", () => finish({ ok: false, reason: "dismissed" }));

    const card = el("div", { class: "demo-ad", role: "dialog", "aria-modal": "true" },
      skip,
      el("div", { class: "demo-badge", text: "AdMob · " + placement }),
      el("h3", {}, t("ad.demo.title")),
      el("div", { class: "demo-box" }, countdown),
      el("div", { class: "row" }, claim),
    );
    const backdrop = el("div", { class: "modal-backdrop" }, card);
    document.getElementById("modalRoot").appendChild(backdrop);
    render();
    timer = setInterval(() => { left -= 1; render(); if (left <= 0) clearInterval(timer); }, 1000);
  });
}
