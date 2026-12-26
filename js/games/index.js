/* ============================================================
   فهرس الألعاب — كل لعبة في ملف مستقل، وتُحمَّل عند فتحها فقط
   ============================================================ */
export const GAMES = [
  { id: "tower",    ico: "🏗️", svg: "ico-tower",  cls: "c-purple", load: () => import("./tower.js") },
  { id: "breakout", ico: "🧱", svg: "ico-brick",  cls: "c-cyan",   load: () => import("./breakout.js") },
  { id: "flappy",   ico: "🐦", svg: "ico-bird",   cls: "c-pink",   load: () => import("./flappy.js") },
  { id: "2048",     ico: "🔢", svg: "ico-2048",   cls: "c-cyan",   load: () => import("./2048.js") },
  { id: "memory",   ico: "🃏", svg: "ico-cards",  cls: "c-pink",   load: () => import("./memory.js") },
  { id: "whack",    ico: "🐹", svg: "ico-mole",   cls: "c-green",  load: () => import("./whack.js") },
];

export function getGame(id) {
  return GAMES.find((game) => game.id === id) || null;
}

/** يحمل ملف اللعبة ويعيد تعريفها (id, levels, goal, mount) */
export async function loadGame(id) {
  const meta = getGame(id);
  if (!meta) return null;
  const module = await meta.load();
  return module.default;
}
