/* ============================================================
   الصفحة الرئيسية — البطاقة الرئيسية + كل الألعاب (حسب التصميم)
   ------------------------------------------------------------
   - شريط علوي: رصيد العملة + الشعار + الإعدادات (في topbar.js)
   - بطاقة «برج النيون» بخلفية شبكية نيون ورسم الرافعة وزر «العب الآن»
   - عنوان «كل الألعاب» مع أيقونة يد اللعب (بلا زر عرض الكل)
   - شبكة بطاقات الألعاب: رسم نيون لكل لعبة + اسمها
   ============================================================ */
import { el } from "../ui.js";
import { t } from "../i18n.js";
import { sfx } from "../sound.js";
import { GAMES, getGame } from "../games/index.js";
import { artNode, iconNode } from "../games/art.js";
import { progressOf } from "../store.js";
import { createTopbar } from "../components/topbar.js";

export function mountHub() {
  const topbar = createTopbar();

  /* البطاقة الرئيسية: برج النيون */
  const heroMeta = getGame("tower");
  const heroBest = el("span", { class: "hero-best" });
  const hero = el("a", { class: "hero", href: "#/game/" + heroMeta.id, onClick: () => sfx.tap() },
    el("span", { class: "badge" }, t("hero.badge")),
    el("div", { class: "hero-main" },
      el("div", { class: "hero-text" },
        el("h2", {}, t(heroMeta.id + ".name")),
        el("p", {}, t(heroMeta.id + ".desc")),
      ),
      el("span", { class: "hero-art" }, artNode(heroMeta.id)),
    ),
    el("div", { class: "hero-foot" },
      heroBest,
      el("span", { class: "hero-play" }, iconNode("play", "play-ico"), t("hero.playNow")),
    ),
  );

  /* عنوان قسم الألعاب */
  const sectionHead = el("div", { class: "section-head" },
    el("h2", {}, t("hub.allGames"), iconNode("gamepad", "sec-ico")),
  );

  /* شبكة الألعاب: رسم نيون + الاسم */
  const cards = GAMES.map((game) =>
    el("a", {
      class: "game-card " + game.cls,
      href: "#/game/" + game.id,
      onClick: () => sfx.tap(),
    },
      el("span", { class: "gc-art" }, artNode(game.id)),
      el("h3", {}, t(game.id + ".name")),
    ),
  );

  heroBest.textContent = t("hub.bestRun") + ": " + progressOf(heroMeta.id).best;

  const view = el("main", { class: "view hub" },
    topbar.el,
    hero,
    sectionHead,
    el("section", { class: "game-grid" }, cards),
  );

  return {
    el: view,
    destroy() { topbar.destroy(); },
  };
}
