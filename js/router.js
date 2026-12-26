/* ============================================================
   التوجيه داخل المنصة (SPA) — مسارات بصيغة #/name/param
     #/                القائمة الرئيسية
     #/game/tower      صفحة لعبة (المراحل + اللعب)
   كل صفحة وحدة مستقلة تُحمَّل عند الحاجة فقط.
   ============================================================ */
const routes = {};
let current = null;
let token = 0;

export function registerRoute(name, mount) { routes[name] = mount; }

export function parseHash() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [rawName, rawParam] = hash.split("/");
  const name = rawName || "home";
  let param = null;
  try { param = rawParam ? decodeURIComponent(rawParam) : null; } catch (e) { param = rawParam; }
  return { name, param };
}

export async function run() {
  const { name, param } = parseHash();
  const mount = routes[name] || routes.home;
  const my = ++token;
  const next = await mount(param);
  // إذا تغيّر المسار أثناء تحميل الصفحة نتجاهل النتيجة القديمة
  if (my !== token) { if (next && next.destroy) next.destroy(); return; }
  if (current && current.destroy) current.destroy();
  current = next || { el: document.createElement("div"), destroy() {} };
  const root = document.getElementById("app");
  root.replaceChildren(current.el);
  window.scrollTo(0, 0);
}

export function startRouter() {
  window.addEventListener("hashchange", run);
  return run();
}

/** إعادة بناء الصفحة الحالية (تُستخدم بعد تغيير اللغة) */
export function refresh() { return run(); }
