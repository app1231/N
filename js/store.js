/* ============================================================
   رصيد النقاط والتقدم — المصدر المحلي للحقيقة، مع رفع كل تغيير إلى Firebase
   ------------------------------------------------------------
   جولة واحدة مفتوحة لكل لعبة:
   - كل لاعب جديد يحصل على نقاط ترحيبية (ECONOMY.welcomePoints)
   - دخول أي لعبة يخصم ثمن الدخول (ECONOMY.entryCost) ولا يُعاد عند الخسارة
   - رصيد الجولة يتراكم داخليًا بمكافآت متصاعدة: المرحلة m تضيف
     milestoneReward × m (الأولى +3، الثانية +6، الثالثة +9…)
     فيصبح مجموع الجولة بعد m مرحلة = milestoneReward × m × (m+1) ÷ 2
     — الانسحاب في أي لحظة يضيفه إلى المحفظة، والخسارة تضيّعه
   - الإحصاءات: جولات اللعب، الانسحابات، الخسائر، الإعلانات، أعلى رصيد سُحب لكل لعبة
   ============================================================ */
import { ECONOMY } from "./config.js";

const KEY = "neonArcade.profile.v4";
const JOINED_KEY = "neonArcade.joined.v1";
let profile = null;
let pushToCloud = null;
const listeners = new Set();

function rid() { return Math.random().toString(36).slice(2, 10); }
export function defaultName() { return "لاعب-" + Math.floor(1000 + Math.random() * 9000); }

function createProfile(uid) {
  return {
    uid,
    name: defaultName(),
    points: ECONOMY.welcomePoints,
    createdAt: Date.now(),
    stats: { plays: 0, withdraws: 0, losses: 0, ads: 0 },
    progress: {},   // { gameId: { best } } أفضل رصيد جولة سُحب في كل لعبة
    rev: 1,
    dirty: false,   // true = يوجد تغيير محلي لم يُرفع بعد
  };
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch (e) { /* التخزين قد يكون معطلًا */ }
}
function emit() {
  for (const fn of listeners) { try { fn(profile); } catch (e) { console.error(e); } }
}
function commit() {
  profile.rev += 1;
  profile.dirty = true;
  persist();
  emit();
  if (pushToCloud) pushToCloud(profile);
}

export function initStore() {
  try { profile = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { profile = null; }
  if (!profile || typeof profile !== "object") profile = createProfile("local-" + rid());
  if (!Number.isFinite(profile.points) || profile.points < 0) profile.points = ECONOMY.welcomePoints;
  profile.stats = profile.stats || {};
  profile.progress = profile.progress || {};
  if (typeof profile.name !== "string" || !profile.name) profile.name = defaultName();
  persist();
}

export function getProfile() { return profile; }
export function points() { return profile.points; }
export function entryCost() { return ECONOMY.entryCost; }
export function canAfford() { return profile.points >= ECONOMY.entryCost; }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/* ---- حالة الانضمام: هل دخل اللاعب سابقًا (شاشة الدخول السريع لأول مرة فقط)؟ ----
   لاعب عائد = عبَر شاشة الدخول السريع قبلًا، أو لديه ملف محفوظ من إصدار أقدم. */
export function hasJoined() {
  try { return localStorage.getItem(JOINED_KEY) === "1" || !!localStorage.getItem(KEY); } catch (e) { return false; }
}
export function markJoined() {
  try { localStorage.setItem(JOINED_KEY, "1"); } catch (e) { /* التخزين قد يكون معطلًا */ }
}

/* ---- المزامنة مع السحابة ---- */
export function setCloudPush(fn) { pushToCloud = fn; }
export function attachUid(uid) { profile.uid = uid; }
export function markDirty() { profile.dirty = true; persist(); }
export function markSynced(rev) {
  if (profile.rev !== rev) return; // حدث تغيير أثناء الرفع — سيُرفع مع التغيير التالي
  profile.dirty = false;
  persist();
}
export function pushNow() { if (pushToCloud) pushToCloud(profile); }

/** اعتماد نسخة الحساب القادمة من Firebase كمرجع (عندما لا توجد تغييرات محلية أحدث) */
export function adoptRemote(remote) {
  const src = remote || {};
  profile = {
    uid: profile.uid,
    name: typeof src.name === "string" && src.name ? src.name : profile.name,
    points: Number.isFinite(src.points) && src.points >= 0 ? src.points : profile.points,
    createdAt: src.createdAt || profile.createdAt,
    stats: src.stats || profile.stats,
    progress: src.progress || {},
    rev: (src.rev || 0) + 1,
    dirty: false,
  };
  persist();
  emit();
}

/* ---- الاسم ---- */
export function setName(name) {
  profile.name = name;
  commit();
}

/* ---- النقاط ---- */
export function addPoints(amount, { ad = false } = {}) {
  profile.points = Math.max(0, profile.points + Math.round(amount));
  if (ad) profile.stats.ads = (profile.stats.ads || 0) + 1;
  commit();
}

/** خصم ثمن الدخول. تعيد false إذا كان الرصيد غير كافٍ */
export function payEntry() {
  if (!canAfford()) return false;
  profile.points -= ECONOMY.entryCost;
  profile.stats.plays = (profile.stats.plays || 0) + 1;
  commit();
  return true;
}

/* ---- التقدم: أفضل رصيد جولة سُحب في كل لعبة ---- */
export function progressOf(gameId) {
  const p = profile.progress[gameId];
  if (!p || typeof p !== "object") {
    profile.progress[gameId] = { best: 0 };
    return profile.progress[gameId];
  }
  if (!Number.isFinite(p.best) || p.best < 0) p.best = 0;
  // ملفات الإصدار القديم (cleared) تُهمل
  delete p.cleared;
  return p;
}
export function totalWithdrawnBest() {
  let sum = 0;
  for (const id in profile.progress) {
    const p = profile.progress[id];
    if (p && Number.isFinite(p.best)) sum += p.best;
  }
  return sum;
}

/* ---- حساب رصيد الجولة المفتوحة ----
   cfg = إعدادات الاقتصاد (الافتراضي ECONOMY) — بعض الألعاب تمرر إعداداتها الخاصة
   (كسر الطوب واضرب الخلد والطائر: كل مرحلة = إنجاز، milestoneStart = 1 و milestoneEvery = 1).
   bonus = نقاط إضافية من عروض الإعلانات تُضاف فوق رصيد الإنجازات. */

/** عدد الإنجازات (المراحل) التي بلغها عدد وحدات التقدم حسب الإعدادات */
export function milestonesReached(units, cfg = ECONOMY) {
  if (units < cfg.milestoneStart) return 0;
  return 1 + Math.floor((units - cfg.milestoneStart) / cfg.milestoneEvery);
}

/** مكافأة المرحلة m عند إتمامها: milestoneReward × m (الأولى +3، الثانية +6، الثالثة +9…) */
export function stageReward(m, cfg = ECONOMY) {
  return cfg.milestoneReward * m;
}

/**
 * رصيد الجولة عند عدد وحدات معين — متصاعد بالمراحل:
 * مجموع مكافآت المراحل 1..m = milestoneReward × m × (m+1) ÷ 2، ثم + المكافأة الإضافية.
 * مثال (milestoneReward = 3): المرحلة 1 = 3، المرحلة 2 = 9، المرحلة 3 = 18 نقطة.
 */
export function runBank(units, cfg = ECONOMY, bonus = 0) {
  const m = milestonesReached(units, cfg);
  return (cfg.milestoneReward * m * (m + 1)) / 2 + bonus;
}

/** الوحدة القادمة التي تُكمل عندها مرحلة (لعرض «المرحلة التالية عند …») */
export function nextMilestone(units, cfg = ECONOMY) {
  const reached = milestonesReached(units, cfg);
  if (reached === 0) return cfg.milestoneStart;
  return cfg.milestoneStart + reached * cfg.milestoneEvery;
}

/* ---- نهايات الجولة ---- */

/** انسحاب اللاعب: يضيف رصيد الجولة إلى المحفظة ويسجّل أعلى رصيد سُحب */
export function withdrawRun(gameId, units, cfg = ECONOMY, bonus = 0) {
  const bank = runBank(units, cfg, bonus);
  profile.points += bank;
  profile.stats.withdraws = (profile.stats.withdraws || 0) + 1;
  const p = progressOf(gameId);
  p.best = Math.max(p.best, bank);
  commit();
  return bank;
}

/** الخسارة: رصيد الجولة يضيع كله (لا لمسات على المحفظة — ثمن الدخول دُفع أولًا) */
export function loseRun(gameId, units, cfg = ECONOMY, bonus = 0) {
  const p = progressOf(gameId);
  p.best = Math.max(p.best, 0);
  profile.stats.losses = (profile.stats.losses || 0) + 1;
  commit();
  return runBank(units, cfg, bonus); // ما ضاع، لعرضه في نافذة الخسارة
}

/** يُستدعى بعد كل إعلان مكافأة مكتمل لتُحتسب في إحصاءات اللاعب */
export function recordAd() {
  profile.stats.ads = (profile.stats.ads || 0) + 1;
  commit();
}

/**
 * مضاعفة نتيجة الانسحاب بعد مشاهدة الإعلان: تُضاف قيمة الانسحاب نفسها مرة أخرى،
 * وتُحدَّث قيمة «أفضل رصيد سُحب» إذا تجاوزت السابقة.
 */
export function grantDouble(amount, { gameId = null } = {}) {
  if (gameId) {
    const p = progressOf(gameId);
    p.best = Math.max(p.best, amount * 2);
  }
  addPoints(amount);
}
