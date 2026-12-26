/* ============================================================
   الإعدادات + نافذتا النقاط والتعبئة
   ------------------------------------------------------------
   - الإعدادات (أيقونة ⚙️): الصوت + اللغة فقط — تنظيف نظيف مرتّب
     (حُذفت: اسم اللاعب، الإحصاءات، قسم الحساب والتخزين، زر إعادة الاتصال)
   - تغيير اللغة متاح في مكانين فقط: هذه الصفحة، وشاشة الدخول السريع
     عند الانضمام لأول مرة
   - نافذة الرصيد   : الرصيد وكيفية كسب النقاط + زر إعلان التعبئة
   - نافذة التعبئة  : تظهر عندما لا يكفي الرصيد للدخول — لا لعب قبل مشاهدة الإعلان
   ============================================================ */
import { el, toast, openModal, adButton } from "../ui.js";
import { t } from "../i18n.js";
import { setLang, getLang } from "../i18n.js";
import { iconNode } from "../games/art.js";
import { ECONOMY } from "../config.js";
import { isSoundOn, setSoundOn, sfx } from "../sound.js";
import { points, addPoints, subscribe } from "../store.js";
import { PLACEMENTS, showRewarded } from "../ads.js";
import { refresh } from "../router.js";

/** تنبيه عند عدم الحصول على مكافأة الإعلان */
export function toastAdResult(result) {
  if (result.ok) return;
  toast(t(result.reason === "dismissed" ? "ad.dismissed" : "ad.unavailable"));
}

/** إعلان التعبئة: مشاهدة كاملة = إضافة نقاط إلى الرصيد. تعيد true عند إضافة النقاط */
export async function watchRefillAd() {
  const result = await showRewarded(PLACEMENTS.REFILL);
  if (result.ok) {
    addPoints(ECONOMY.adRefillPoints, { ad: true });
    toast(t("game.refilled", { n: ECONOMY.adRefillPoints }));
  } else {
    toastAdResult(result);
  }
  return result.ok;
}

/** أزرار اختيار (مفعّل/متوقف — عربي/English) */
function segment(options, isActive, onPick) {
  const wrap = el("div", { class: "switch", role: "group" });
  const pairs = options.map(({ value, label }) => {
    const btn = el("button", { type: "button" }, label);
    btn.addEventListener("click", () => {
      if (isActive(value)) return;
      sfx.tap();
      onPick(value);
      sync();
    });
    wrap.appendChild(btn);
    return { btn, value };
  });
  const sync = () => {
    for (const { btn, value } of pairs) btn.classList.toggle("on", isActive(value));
  };
  sync();
  return wrap;
}

/* ---------- نافذة نقاطك (من الشريط العلوي) — زر إغلاق X فقط ---------- */
export function openPointsSheet() {
  const balance = el("div", { class: "balance" });
  const refill = adButton(t("game.refill", { n: ECONOMY.adRefillPoints }));

  const render = () => { balance.textContent = t("game.balance", { n: points() }); };
  const unsubscribe = subscribe(render);
  const closeBtn = el("button", {
    class: "icon-btn sheet-close", type: "button", "aria-label": t("common.close"),
    onClick: () => { sfx.tap(); modal.close(); },
  }, iconNode("x", "x-ico"));
  const modal = openModal(
    el("div", { class: "sheet" },
      closeBtn,
      iconNode("bigCoin", "sheet-game-ico"),
      el("h2", {}, t("settings.pointsTitle")),
      balance,
      el("p", { class: "muted" }, t("points.how")),
      refill,
    ),
    { onClose: unsubscribe },
  );
  render();

  refill.addEventListener("click", async () => {
    refill.disabled = true;
    await watchRefillAd();
    refill.disabled = false;
    render();
  });
}

/* ---------- الإعدادات: نافذة ملء الشاشة (الصوت واللغة) ---------- */
export function openSettings() {
  const sound = segment(
    [{ value: true, label: t("common.on") }, { value: false, label: t("common.off") }],
    (value) => isSoundOn() === value,
    (value) => setSoundOn(value),
  );
  const lang = segment(
    [{ value: "ar", label: "العربية" }, { value: "en", label: "English" }],
    (value) => getLang() === value,
    (value) => {
      setLang(value);
      modal.close();
      refresh(); // إعادة بناء الصفحة الحالية باللغة الجديدة
    },
  );

  /* نافذة الإعدادات تملأ الشاشة كاملة: رأس بشعار المنصة + زر X للإغلاق + صفوف كبيرة */
  const closeBtn = el("button", {
    class: "icon-btn fs-close", type: "button", "aria-label": t("common.close"),
    onClick: () => { sfx.tap(); modal.close(); },
  }, iconNode("x", "x-ico"));
  const modal = openModal(
    el("div", { class: "sheet fs" },
      el("div", { class: "fs-head" },
        iconNode("joystick", "fs-ico"),
        el("span", { class: "fs-name" }, t("app.name")),
        el("h2", {}, t("settings.title")),
        closeBtn,
      ),
      el("div", { class: "setting-row" }, el("span", {}, t("settings.sound")), sound),
      el("div", { class: "setting-row" }, el("span", {}, t("settings.lang")), lang),
    ),
    { fullscreen: true, dismissible: false },
  );
}
