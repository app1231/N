/* ============================================================
   عناصر واجهة مشتركة: إنشاء العناصر، التنبيهات، النوافذ المنبثقة
   ============================================================ */

import { iconNode } from "./games/art.js";

/**
 * إنشاء عنصر DOM بأمان.
 * el("button", { class: "btn", text: "ابدأ", onClick: fn }, child1, child2)
 * النصوص تُضاف كعقد نصية دائمًا (لا تُحقن كـ HTML) — مهم لاسم اللاعب.
 */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "dataset") Object.assign(node.dataset, value);
      else if (key === "style" && typeof value === "object") Object.assign(node.style, value);
      else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
      else node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  append(node, children);
  return node;
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === "") continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

let toastTimer = 0;
/** تنبيه قصير أسفل الشاشة — أو أعلى الشاشة بـ { top: true }
    (لإشعارات إتمام المراحل: أعلى الشاشة فقط وبلا أي حجب للمس) */
export function toast(message, { top = false } = {}) {
  const box = document.getElementById("toast");
  if (!box) return;
  box.textContent = message;
  box.classList.toggle("top", top);
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2200);
}

/**
 * نافذة منبثقة فوق الصفحة. تعيد { close, el }
 *
 * الإغلاق بالنقر خارج النافذة يُستمع له على حدث «click» — وليس
 * «pointerdown» — حتى لا تُزال النافذة قبل لحظة النقر فتُعيد المتصفح
 * استهداف النقرة إلى ما خلف النافذة (فتُفتح لعبة مثلًا من الصفحة
 * الرئيسية). هكذا لا تخترق أي ضغطة خلف النوافذ المفتوحة أبدًا.
 *
 * fullscreen: true → نافذة تملأ الشاشة كاملة (تُستخدم للإعدادات).
 * centered  : true → النافذة توسّط الشاشة عموديًا (شاشات الألعاب).
 */
export function openModal(content, { dismissible = true, fullscreen = false, centered = false, onClose = null } = {}) {
  const root = document.getElementById("modalRoot");
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    if (onClose) onClose();
  };
  const card = el(
    "div",
    { class: "modal-card" + (fullscreen ? " fullscreen" : "") + (centered ? " gs-card" : ""), role: "dialog", "aria-modal": "true" },
    content,
  );
  const backdrop = el("div", { class: "modal-backdrop" + (fullscreen ? " fs" : "") + (centered ? " center" : "") }, card);
  if (dismissible) {
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
  }
  root.appendChild(backdrop);
  return { close, el: card };
}

/** رسالة تأكيد تعيد Promise<boolean> */
export function confirmDialog({ title, text, ok, cancel }) {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value) => { if (!settled) { settled = true; resolve(value); } };
    const modal = openModal(
      el("div", { class: "confirm" },
        el("h3", {}, title),
        el("p", { class: "muted" }, text),
        el("div", { class: "row" },
          // نحسم النتيجة قبل الإغلاق، لأن الإغلاق يستدعي onClose
          el("button", { class: "btn primary", onClick: () => { settle(true); modal.close(); } }, ok),
          el("button", { class: "btn", onClick: () => { settle(false); modal.close(); } }, cancel),
        ),
      ),
      { dismissible: false, onClose: () => settle(false) },
    );
  });
}

/**
 * زر إعلان مكافأة احترافي: تصميم أخضر بطابع المكافأة مع نبض/توهج
 * وأيقونة فيديو واضحة — يُستخدم في كل أزرار الإعلانات بالتطبيق.
 */
export function adButton(label, { block = true, small = false } = {}) {
  const cls = "btn ad reward" + (block ? " block" : "") + (small ? " small" : "");
  return el("button", { class: cls, type: "button" },
    iconNode("video", "ad-ico"),
    el("span", { class: "ad-label" }, label),
  );
}
