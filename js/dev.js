/* ============================================================
   وضع المطوّر — إحصاءات خاصة (مثل عدد الإعلانات) لا تظهر للاعبين
   ------------------------------------------------------------
   - التفعيل: إضافة ?dev=1 إلى رابط المنصة مرة واحدة (يُحفظ على الجهاز)
     أو من وحدة التحكم: NeonArcade.dev.enable()
   - الإيقاف: NeonArcade.dev.disable()
   - الافتراضي: متوقف — اللاعب لا يرى أي شيء من هذه الإحصاءات
   ============================================================ */
const KEY = "neonArcade.dev.v1";

export function isDev() {
  try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
}

export function setDev(on) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch (e) { /* التخزين قد يكون معطلًا */ }
}

/** يفحص رابط الصفحة: وجود ?dev=1 يفعّل وضع المطوّر ويثبته */
export function devFromUrl() {
  try {
    if (new URLSearchParams(window.location.search).has("dev")) setDev(true);
  } catch (e) { /* لا شيء */ }
  return isDev();
}
