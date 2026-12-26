/* ============================================================
   الشريط العلوي — يظهر في كل الصفحات (حسب التصميم)
   ------------------------------------------------------------
   - الصفحة الرئيسية: رصيد العملة (يمين) + الشعار (الوسط) + الإعدادات (يسار)
   - صفحة اللعبة    : زر الرجوع + اسم اللعبة + رصيد العملة
   رصيد النقاط يتحدّث تلقائيًا عند أي تغيير، والضغط عليه يفتح نافذة الرصيد.
   ============================================================ */
import { el } from "../ui.js";
import { t } from "../i18n.js";
import { sfx } from "../sound.js";
import { points, subscribe } from "../store.js";
import { openSettings, openPointsSheet } from "./settings.js";
import { iconNode } from "../games/art.js";

const CHEVRON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

/** قرص رصيد النقاط: الرقم + عملة ذهبية، يفتح نافذة الرصيد عند الضغط (العملة يسار الرقم كالتصميم) */
function pointsPill(pointsVal) {
  return el(
    "button",
    {
      class: "pill points-pill",
      type: "button",
      "aria-label": t("settings.pointsTitle"),
      onClick: () => { sfx.tap(); openPointsSheet(); },
    },
    pointsVal,
    iconNode("coin", "pill-ico"),
  );
}

export function createTopbar({ backTo = null, title = "", icon = null } = {}) {
  const pointsVal = el("b", {}, String(points()));

  let lead;
  let center;
  let end;
  if (backTo) {
    /* صفحة اللعبة: رجوع + أيقونة اللعبة (SVG نيون) + الاسم + الرصيد */
    lead = el("button", {
      class: "icon-btn back",
      type: "button",
      "aria-label": t("common.back"),
      onClick: () => { sfx.tap(); location.hash = backTo; },
    });
    lead.innerHTML = CHEVRON; // سهم ثابت (ليس نصًا من المستخدم)
    center = el("div", { class: "tb-title" }, icon instanceof Node ? icon : null, title);
    end = pointsPill(pointsVal);
  } else {
    /* الرئيسية (كالتصميم): الإعدادات يمينًا + الشعار وسطًا + رصيد العملة يسارًا */
    lead = el("button", {
      class: "icon-btn",
      type: "button",
      "aria-label": t("topbar.settings"),
      onClick: () => { sfx.tap(); openSettings(); },
    }, iconNode("gear", "gear-ico"));
    center = el("div", { class: "brand" },
      el("span", { class: "brand-ico", "aria-hidden": "true" }, iconNode("joystick")),
      el("span", { class: "brand-name" }, t("app.name")),
    );
    end = pointsPill(pointsVal);
  }

  const bar = el("header", { class: "topbar" }, lead, center, el("div", { class: "tb-end" }, end));
  const unsubscribe = subscribe((profile) => { pointsVal.textContent = String(profile.points); });
  return { el: bar, destroy: unsubscribe };
}
