/* ============================================================
   نقطة دخول المنصة (SPA)
   ------------------------------------------------------------
   1) شاشة بداية تفاعلية قصيرة: أيقونة اللعبة + اسمها بالإنكليزية فقط
      (بلا أي نصوص — والاتصال يعمل بصمت في الخلفية) ثم التوجيه:
        - لاعب مسجّل مسبقًا  → الصفحة الرئيسية فورًا
        - أول دخول (غير مسجل) → شاشة الدخول السريع
   2) اللغة + رصيد النقاط المحلي + AdMob
   3) الدخول السريع (Firebase — تسجيل مجهول) في الخلفية
   4) توجيه الصفحات:  #/  الرئيسية | #/game/<id> لعبة | #/join انضمام
   ============================================================ */
import { getLang, setLang } from "./i18n.js";
import { initStore, hasJoined, markJoined } from "./store.js";
import * as store from "./store.js";
import { initAds, showRewarded, PLACEMENTS, adsMode } from "./ads.js";
import { registerRoute, startRouter } from "./router.js";
import { initAccount, signIn, retryCloud } from "./account.js";
import { sfx } from "./sound.js";
import { devFromUrl, isDev, setDev } from "./dev.js";
import { mountHub } from "./views/hub.js";
import { mountGame, getSession } from "./views/game.js";
import { mountJoin } from "./views/join.js";
import { mountNeonBg } from "./neonbg.js";

const SPLASH_MIN_MS = 2200; // مدة شاشة البداية التفاعلية (لا نصوص تقنية تظهر فيها)
const SPLASH_MAX_MS = 4200; // أقصى مدة قبل فتح المنصة (حتى لو لم يكتمل الاتصال)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* منع سلوك المتصفح: تحديد النص الأزرق، قائمة الضغط المطوّل، النسخ والقص واللصق والسحب.
   الاستثناء الوحيد: حقول الإدخال (اسم اللاعب) حتى يبقى الكتابة واللصق فيها طبيعيًا. */
function blockBrowserDefaults() {
  const editable = (e) => !!(e.target && e.target.closest && e.target.closest("input, textarea, [contenteditable]"));
  // داخل حقول الإدخال يبقى قائمة "لصق" الأصلية متاحة حتى يستطيع اللاعب لصق اسمه
  document.addEventListener("contextmenu", (e) => { if (!editable(e)) e.preventDefault(); });
  document.addEventListener("selectstart", (e) => { if (!editable(e)) e.preventDefault(); });
  document.addEventListener("dragstart", (e) => e.preventDefault());
  for (const type of ["copy", "cut", "paste"]) {
    document.addEventListener(type, (e) => { if (!editable(e)) e.preventDefault(); });
  }
}

/* لمسة تفاعلية على شاشة البداية: موجة ضوء تنطلق من نقطة اللمس
   + الأيقونة تنبض بلمسة اللاعب (تفاعل مباشر بلا أي نصوص) */
function enableSplashRipples(splash) {
  splash.addEventListener("pointerdown", (e) => {
    const rect = splash.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "splash-ripple";
    ripple.style.left = (e.clientX - rect.left) + "px";
    ripple.style.top = (e.clientY - rect.top) + "px";
    splash.appendChild(ripple);
    setTimeout(() => ripple.remove(), 900);
  });
  const badge = document.getElementById("splashBadge");
  if (badge) badge.addEventListener("pointerdown", () => {
    badge.classList.remove("poke");
    void badge.offsetWidth;
    badge.classList.add("poke");
    sfx.pop();
  });
}

async function boot() {
  // هل اللاعب مسجّل مسبقًا؟ (تُقرأ قبل إنشاء الملف حتى لا يُحسب أول دخول كلاعب عائد)
  const returning = hasJoined();

  setLang(getLang());
  initStore();
  initAds();
  initAccount();
  blockBrowserDefaults();
  mountNeonBg(); // الخلفية التفاعلية بنمط الأركيد النيوني

  registerRoute("home", () => mountHub());
  registerRoute("game", (param) => mountGame(param));
  registerRoute("join", () => mountJoin());

  // أدوات المطوّر من وحدة التحكم (اختبار المسارات والإحصاءات الخاصة وإضافة ألعاب جديدة)
  window.NeonArcade = {
    store, ads: { showRewarded, PLACEMENTS, adsMode }, signIn, retryCloud, getSession,
    join: { hasJoined, markJoined },
    dev: {
      enable: () => { setDev(true); return "dev ON"; },
      disable: () => { setDev(false); return "dev OFF"; },
      isEnabled: isDev,
      stats: () => JSON.parse(JSON.stringify(store.getProfile().stats || {})),
    },
  };

  // وضع المطوّر من الرابط (?dev=1) — يُحفظ على الجهاز حتى يُوقف يدويًا
  devFromUrl();

  /* ---- شاشة البداية التفاعلية: عبارة حماسية ومؤشر تحميل فقط ----
     لا يُعرض أي نص «جارٍ التجهيز/تحميل بياناتك» للاعب — الاتصال
     يعمل في الخلفية بصمت ولا يرى اللاعب آلية اللعبة الداخلية */
  const splash = document.getElementById("splash");
  if (splash) enableSplashRipples(splash);

  const signInP = signIn().catch(() => {});

  // مدة العرض التفاعلي، وربما ثانيتان إضافيتان حتى اكتمال الاتصال
  await sleep(SPLASH_MIN_MS);
  await Promise.race([signInP, sleep(SPLASH_MAX_MS - SPLASH_MIN_MS)]);

  if (splash) splash.classList.add("out");
  await sleep(420);

  /* بعد الشاشة: المسجّل مسبقًا → الرئيسية فورًا، وأول دخول → شاشة الدخول السريع */
  if (returning) {
    startRouter();
  } else {
    location.hash = "#/join";
    startRouter();
  }
}

boot().catch((err) => {
  // حتى مع تعذّر التهيئة تُفتح المنصة بالوضع المحلي
  console.error(err);
  startRouter();
});
