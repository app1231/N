/* ============================================================
   شاشة الانضمام — لأول دخول فقط
   ------------------------------------------------------------
   بلا أي نصوص شرحية: أيقونة اللعبة التفاعلية + اسمها بالإنكليزية
   + زر السهم + بطاقة اللغة فقط.
   - السهم يعمل في الخلفية كتسجيل صامت: يُنشئ الحساب عند النقر
     بصمت تام (اللاعب لا يرى أي آلية) ثم يفتح الصفحة الرئيسية —
     مؤشر الدوران على السهم نفسه يكفي بلا أي نص.
   ============================================================ */
import { el } from "../ui.js";
import { t, setLang, getLang } from "../i18n.js";
import { markJoined } from "../store.js";
import { sfx } from "../sound.js";
import { signIn } from "../account.js";
import { refresh } from "../router.js";
import { iconNode } from "../games/art.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function mountJoin() {
  let busy = false;

  /* الأيقونة التفاعلية: تنبض عند اللمس */
  const badge = el("button", {
    class: "logo-badge big join-badge",
    type: "button",
    "aria-hidden": "true",
    tabIndex: -1,
  }, iconNode("joystick"));
  badge.addEventListener("pointerdown", () => {
    badge.classList.remove("poke");
    void badge.offsetWidth;
    badge.classList.add("poke");
    sfx.pop();
  });

  /* زر السهم: دائرة كبيرة متوهجة — تسجيل صامت عند النقر (دون أي نص) */
  const arrow = el("button", {
    class: "join-arrow",
    type: "button",
    "aria-label": t("join.enter"),
  }, iconNode("forward", "arrow-ico"));

  arrow.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    sfx.tap();
    arrow.classList.add("busy");   // مؤشر دوران على السهم فقط — بلا نص
    // تسجيل صامت في الخلفية (بمهلة قصوى) ثم الانتقال للرئيسية فورًا
    await Promise.race([signIn().catch(() => {}), sleep(4000)]);
    markJoined();
    location.hash = "#/";
  });

  /* بطاقة اللغة: متاحة هنا وفي الإعدادات فقط */
  const lang = el("div", { class: "switch lang-switch join-lang", role: "group", "aria-label": t("settings.lang") });
  for (const value of ["ar", "en"]) {
    const label = value === "ar" ? "العربية" : "English";
    const btn = el("button", { type: "button", class: getLang() === value ? "on" : "" }, label);
    btn.addEventListener("click", () => {
      if (getLang() === value) return;
      sfx.tap();
      setLang(value);
      refresh();
    });
    lang.appendChild(btn);
  }

  const view = el("main", { class: "view join-view" },
    el("div", { class: "join-hero" },
      badge,
      el("h1", { class: "join-title" }, "Flash Play"),
    ),
    el("div", { class: "join-actions" },
      arrow,
      lang,
    ),
  );

  return {
    el: view,
    destroy() { /* عناصر DOM تُزال مع الصفحة */ },
  };
}
