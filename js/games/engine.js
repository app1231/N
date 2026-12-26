/* ============================================================
   أدوات مشتركة لألعاب Canvas:
   - mountCanvas: لوحة تتكيّف مع مساحة الشاشة المتاحة (على الهاتف واللابتوب)
   - createLoop  : حلقة رسم تعتمد على الزمن (dt) فتبقى السرعة ثابتة على كل الأجهزة
   ============================================================ */

/**
 * @param host     العنصر الحاوي للوحة
 * @param worldW   عرض عالم اللعبة بالوحدات
 * @param worldH   ارتفاع عالم اللعبة (ثابت) — أو null ليملأ الارتفاع المتاح
 * @param minWorldH الحد الأدنى لارتفاع عالم اللعبة الظاهر عند worldH = null
 *                 (يمنع تضخيم الرسم على الشاشات العريضة القصيرة)
 */
export function mountCanvas(host, { worldW, worldH = null, minWorldH = 0 }) {
  const canvas = document.createElement("canvas");
  canvas.className = "game-canvas";
  host.appendChild(canvas);
  const g = canvas.getContext("2d");
  const view = { width: worldW, height: worldH || worldW, scale: 1 };

  function resize() {
    const rect = host.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    // المساحة المتاحة = حجم الحاوي ناقص حشوته الداخلية، وإلا قلّصت CSS العرض
    // وأصبح الرسم مضغوطًا أفقيًا (المقايستان الأفقية والرأسية مختلفتان)
    const style = getComputedStyle(host);
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
    const availW = Math.max(10, rect.width - padX);
    const availH = Math.max(10, rect.height - padY);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (worldH) {
      // نسبة عرض وارتفاع ثابتة: نُكبّر اللوحة بأكبر مقياس يناسب المساحة
      view.scale = Math.min(availW / worldW, availH / worldH);
      view.width = worldW;
      view.height = worldH;
      canvas.style.width = Math.floor(worldW * view.scale) + "px";
      canvas.style.height = Math.floor(worldH * view.scale) + "px";
    } else {
      // العرض ثابت بالوحدات والارتفاع يتبع الشاشة
      view.scale = Math.min(availW / worldW, minWorldH ? availH / minWorldH : Infinity);
      view.width = worldW;
      view.height = availH / view.scale;
      canvas.style.width = Math.floor(worldW * view.scale) + "px";
      canvas.style.height = Math.floor(availH) + "px";
    }
    const w = Math.round(view.width * view.scale * dpr);
    const h = Math.round(view.height * view.scale * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  resize();
  const observer = new ResizeObserver(() => resize());
  observer.observe(host);

  return {
    canvas,
    g,
    view,
    /** عدد بكسلات الجهاز لكل وحدة من عالم اللعبة */
    get unit() { return canvas.width / view.width; },
    destroy() { observer.disconnect(); canvas.remove(); },
  };
}

/** حلقة رسم: step(dt) تُستدعى كل إطار، dt بالثواني (بحد أقصى 0.05 ث) */
export function createLoop(step) {
  let raf = 0;
  let last = 0;
  let running = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    step(dt, now);
    raf = requestAnimationFrame(frame);
  }
  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    get running() { return running; },
  };
}

/** موضع اللمسة/الفأرة على المحور الأفقي بوحدات عالم اللعبة */
export function worldX(event, canvas, worldW) {
  const rect = canvas.getBoundingClientRect();
  return ((event.clientX - rect.left) / rect.width) * worldW;
}

export function roundPath(g, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + radius, y);
  g.arcTo(x + w, y, x + w, y + h, radius);
  g.arcTo(x + w, y + h, x, y + h, radius);
  g.arcTo(x, y + h, x, y, radius);
  g.arcTo(x, y, x + w, y, radius);
  g.closePath();
}

/**
 * يضبط حجم عنصر بنسبة عرض/ارتفاع ثابتة (ratio = العرض ÷ الارتفاع)
 * ليملأ أكبر مساحة ممكنة داخل الحاوي — للألعاب المبنية من عناصر DOM.
 * يعيد دالة إلغاء المراقبة.
 */
export function fitBox(host, node, ratio) {
  function apply() {
    const rect = host.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    // المساحة المتاحة = حجم الحاوي ناقص الحشوة الداخلية
    const style = getComputedStyle(host);
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
    const availW = rect.width - padX;
    const availH = rect.height - padY;
    const w = Math.max(10, Math.min(availW, availH * ratio));
    node.style.width = Math.floor(w) + "px";
    node.style.height = Math.floor(w / ratio) + "px";
  }
  apply();
  const observer = new ResizeObserver(apply);
  observer.observe(host);
  return () => observer.disconnect();
}

/** مستطيل بتوهج نيون */
export function neonRect(g, x, y, w, h, color, blur = 10) {
  g.save();
  g.shadowColor = color;
  g.shadowBlur = blur;
  g.fillStyle = color;
  roundPath(g, x, y, w, h, 6);
  g.fill();
  g.restore();
}

/** دائرة بتوهج نيون */
export function neonCircle(g, x, y, r, color, blur = 14) {
  g.save();
  g.shadowColor = color;
  g.shadowBlur = blur;
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
