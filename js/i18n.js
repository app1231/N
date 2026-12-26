/* ============================================================
   اللغة — العربية (الافتراضية) والإنجليزية
   كل النصوص قصيرة جدًا: بلا شروحات — الشرح الضروري فقط
   ============================================================ */
const DICT = {
  ar: {
    "app.name": "فلاش بلاي",
    "points": "نقطة",
    "topbar.settings": "الإعدادات",

    /* الصفحة الرئيسية */
    "hub.allGames": "كل الألعاب",
    "hub.bestRun": "أعلى سحب",
    "hero.badge": "اللعبة الأشهر",
    "hero.playNow": "العب الآن",

    /* بطاقة البدء واللعب */
    "game.refill": "شاهد فيديو قصيرًا واحصل على {n} نقاط",
    "play.start": "▶ ابدأ (−{n})",
    "play.costShort": "الدخول −{n}",
    "play.cancel": "إلغاء",
    "play.stages": "المراحل",
    "play.withdraw": "انسحاب",
    "play.cashNow": "انسحب الآن: خذ {n}",
    "play.stay": "متابعة اللعب",
    "play.score": "نقاط الجولة",
    "play.blocks": "الكتل",
    "play.perfect": "إتقان",
    "play.moves": "الحركات",
    "play.tiles": "أعلى بلاطة",
    "play.nextBonus": "التالية عند {n} → +{b}",

    /* شاشة الانضمام */
    "join.enter": "دخول سريع",

    /* الانسحاب */
    "withdraw.title": "الانسحاب؟",
    "withdraw.confirm": "انسحاب الآن",

    /* شاشة الفاصل بين المراحل */
    "stagebreak.title": "المرحلة {n} مكتملة!",
    "stagebreak.next": "التالية +{b} نقاط",
    "stagebreak.continue": "متابعة",

    /* نهاية الجولة */
    "end.winTitle": "ربحت {n} نقطة!",
    "end.double": "شاهد فيديو قصيرًا لمضاعفة المكافأة",
    "end.doubled": "✔ تضاعفت: +{n} نقاط",
    "end.home": "الرئيسية",
    "end.again": "جولة جديدة",
    "end.loseTitle": "انتهت الجولة!",
    "exit.take": "خذ {n} نقطة",

    /* الخسارة */
    "lose.title": "انتهت الجولة!",
    "lose.continue": "شاهد فيديو قصيرًا وتابع اللعب",
    "lose.revived": "✔ عادت نقاطك ({n}) — أكمل!",
    "lose.end": "إنهاء الجولة",

    /* الإعلانات */
    "ad.demo.title": "إعلان تجريبي",
    "ad.demo.wait": "المكافأة خلال {n} ث…",
    "ad.demo.claim": "✅ احصل على المكافأة",
    "ad.demo.skip": "إغلاق بدون مكافأة",
    "ad.unavailable": "لا يوجد إعلان الآن، حاول مجددًا",
    "ad.dismissed": "لم يكتمل الإعلان — لا مكافأة",

    /* الإعدادات */
    "settings.title": "الإعدادات",
    "settings.sound": "الصوت",
    "settings.lang": "اللغة",
    "settings.pointsTitle": "نقاطك",
    "points.how": "كل مرحلة تكملها تضيف نقاطًا أكثر — والانسحاب بين المراحل يضيفها لرصيدك.",

    /* عام */
    "common.cancel": "إلغاء",
    "common.close": "إغلاق",
    "common.back": "رجوع",
    "common.on": "مفعّل",
    "common.off": "متوقف",
    "common.retry": "إعادة المحاولة",
    "game.refilled": "✔ أُضيفت {n} نقاط",
    "game.balance": "نقاطك: {n}",
    "game.loadError": "تعذّر تحميل اللعبة. أعد المحاولة.",

    /* برج النيون */
    "tower.name": "برج النيون",
    "tower.desc": "كدّس الكتل بلمسة واحدة.",
    "tower.tip": "المس ليُسقط الكتلة فوق سابقتها",
    "tower.stageUp": "المرحلة {n}!",
    "tower.stageUpSub": "+{b} نقاط",

    /* كسر الطوب */
    "breakout.name": "كسر الطوب",
    "breakout.desc": "كل كرة تُنقص رقم الطوبة 1 وتُستهلك.",
    "breakout.tip": "اسحب للتصويب وأفلت للإطلاق",
    "breakout.rescue": "🎁 الإنقاذ يرفع الطوب 3 درجات",
    "breakout.balls": "كراتك",
    "breakout.bricks": "الطوب المتبقي",
    "breakout.stage": "المرحلة",
    "breakout.aimHint": "اسحب ثم أفلت 👆",

    /* الطائر النيون */
    "flappy.name": "الطائر النيون",
    "flappy.desc": "حلّق في النفق واجمع الحبوب الكبيرة.",
    "flappy.tip": "المس للرفرفة واجمع الحبوب",
    "flappy.how": "المس للرفرفة",
    "flappy.lives": "الأرواح",
    "flappy.grains": "الحبوب",
    "flappy.tapStart": "المس للتحليق",

    /* ٢٠٤٨ */
    "2048.name": "٢٠٤٨",
    "2048.desc": "اسحب السطر لدمج الأرقام المتشابهة.",
    "2048.tip": "اسحب السطر لدمج الأرقام المتشابهة",
    "2048.stage": "المرحلة",
    "2048.goal": "الهدف",
    "2048.revive": "🎁 المتابعة تفتح اللوح",

    /* الذاكرة */
    "memory.name": "الذاكرة",
    "memory.desc": "اقلب البطاقات وطابق الحيوانات المتطابقة.",
    "memory.tip": "اقلب بطاقتين وطابق الزوجين",
    "memory.revive": "🎁 المتابعة تمنح +8 حركات",

    /* اضرب الخلد */
    "whack.name": "اضرب الخلد",
    "whack.desc": "اضرب الخِلد وتجاهل القطة والأرنب.",
    "whack.tip": "اضرب الخِلد وتجاهل القطة والأرنب",
    "whack.stage": "المرحلة",
    "whack.hitsLabel": "الإصابات",
    "whack.left": "الظهور المتبقي",
    "whack.missLabel": "الإفلات",
    "whack.bombLabel": "القنابل",
    "whack.bannerTarget": "الهدف: {h} إصابة من {p}",
    "whack.stageDone": "أكملت المرحلة {n}!",
    "whack.stageDoneSub": "+{b} نقاط فورًا",
    "whack.stageFail": "خسرت المرحلة!",
    "whack.fail_misses": "تجاوزت حد الإفلات",
    "whack.fail_bombs": "لمست القطة أو الأرنب أكثر من الحد",
    "whack.fail_pops": "نفدت الظهورات قبل بلوغ الهدف",
    "whack.reviveNote": "🎁 المتابعة تمنح +10 ظهورات لهذه المرحلة",
    "whack.missTag": "فلت!",
    "whack.bombTag": "قنبلة!",
    "whack.go": "انطلق!",
  },
  en: {
    "app.name": "Flash Play",
    "points": "points",
    "topbar.settings": "Settings",

    /* Home */
    "hub.allGames": "All Games",
    "hub.bestRun": "Best bank",
    "hero.badge": "Most played",
    "hero.playNow": "Play now",

    /* Game card + start screen */
    "game.refill": "Watch a short video and get {n} points",
    "play.start": "▶ Play (−{n})",
    "play.costShort": "Entry −{n}",
    "play.cancel": "Cancel",
    "play.stages": "Stages",
    "play.withdraw": "Withdraw",
    "play.cashNow": "Cash out now: take {n}",
    "play.stay": "Keep playing",
    "play.score": "Run bank",
    "play.blocks": "Blocks",
    "play.perfect": "Perfect",
    "play.moves": "Moves",
    "play.tiles": "Top tile",
    "play.nextBonus": "Next at {n} → +{b}",

    /* Quick-join screen */
    "join.enter": "Quick join",

    /* Withdraw */
    "withdraw.title": "Withdraw?",
    "withdraw.confirm": "Withdraw now",

    /* Inter-stage screen */
    "stagebreak.title": "Stage {n} cleared!",
    "stagebreak.next": "Next +{b} pts",
    "stagebreak.continue": "Continue",

    /* Round end */
    "end.winTitle": "You won {n} points!",
    "end.double": "Watch a short video to double the reward",
    "end.doubled": "✔ Doubled: +{n} points",
    "end.home": "Home",
    "end.again": "New round",
    "end.loseTitle": "Round over!",
    "exit.take": "Take {n} points",

    /* Loss */
    "lose.title": "Round over!",
    "lose.continue": "Watch a short video and keep playing",
    "lose.revived": "✔ Your points ({n}) are back — go!",
    "lose.end": "End round",

    /* Ads */
    "ad.demo.title": "Test ad",
    "ad.demo.wait": "Reward in {n}s…",
    "ad.demo.claim": "✅ Claim reward",
    "ad.demo.skip": "Close without reward",
    "ad.unavailable": "No ad right now, try again",
    "ad.dismissed": "Ad not completed — no reward",

    /* Settings */
    "settings.title": "Settings",
    "settings.sound": "Sound",
    "settings.lang": "Language",
    "settings.pointsTitle": "Your points",
    "points.how": "Every stage you clear pays more — withdraw between stages to bank it.",

    /* Common */
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.back": "Back",
    "common.on": "On",
    "common.off": "Off",
    "common.retry": "Try again",
    "game.refilled": "✔ {n} points added",
    "game.balance": "Your points: {n}",
    "game.loadError": "Could not load the game. Try again.",

    /* Neon Tower */
    "tower.name": "Neon Tower",
    "tower.desc": "Stack blocks with one tap.",
    "tower.tip": "Tap to drop the block on the one below",
    "tower.stageUp": "Stage {n}!",
    "tower.stageUpSub": "+{b} pts",

    /* Brick Shooter */
    "breakout.name": "Brick Shooter",
    "breakout.desc": "Every ball chips 1 off a brick and is consumed.",
    "breakout.tip": "Drag to aim, release to fire",
    "breakout.rescue": "🎁 Rescue pushes the wall 3 steps up",
    "breakout.balls": "Your balls",
    "breakout.bricks": "Bricks left",
    "breakout.stage": "Stage",
    "breakout.aimHint": "Drag then release 👆",

    /* Neon Flappy */
    "flappy.name": "Neon Flappy",
    "flappy.desc": "Fly the tunnel and grab the big grains.",
    "flappy.tip": "Tap to flap and collect the grains",
    "flappy.how": "Tap to flap",
    "flappy.lives": "Lives",
    "flappy.grains": "Grains",
    "flappy.tapStart": "Tap to fly",

    /* 2048 */
    "2048.name": "2048",
    "2048.desc": "Swipe the line to merge matching numbers.",
    "2048.tip": "Swipe the line to merge matching numbers",
    "2048.stage": "Stage",
    "2048.goal": "Goal",
    "2048.revive": "🎁 Continuing reopens the board",

    /* Memory Match */
    "memory.name": "Memory Match",
    "memory.desc": "Flip cards and match the animal pairs.",
    "memory.tip": "Flip two cards and match the pairs",
    "memory.revive": "🎁 Continuing grants +8 moves",

    /* Mole Smash */
    "whack.name": "Mole Smash",
    "whack.desc": "Smash the mole — skip the cat and rabbit.",
    "whack.tip": "Smash the mole — skip the cat and rabbit",
    "whack.stage": "Stage",
    "whack.hitsLabel": "Hits",
    "whack.left": "Pop-ups left",
    "whack.missLabel": "Missed",
    "whack.bombLabel": "Bombs",
    "whack.bannerTarget": "Goal: {h} hits of {p}",
    "whack.stageDone": "Stage {n} cleared!",
    "whack.stageDoneSub": "+{b} points",
    "whack.stageFail": "Stage failed!",
    "whack.fail_misses": "You passed the miss limit",
    "whack.fail_bombs": "Too many cat/rabbit touches",
    "whack.fail_pops": "Pop-ups ran out before the target",
    "whack.reviveNote": "🎁 Continuing grants +10 pop-ups for this stage",
    "whack.missTag": "Missed!",
    "whack.bombTag": "Bomb!",
    "whack.go": "Go!",
  },
};

const KEY = "neonArcade.lang";
function savedLang() {
  try { return localStorage.getItem(KEY) || "ar"; } catch (e) { return "ar"; }
}
let lang = DICT[savedLang()] ? savedLang() : "ar";

/** نص مترجم: t("stagebreak.next", { b: 6 }) */
export function t(key, params) {
  const table = DICT[lang] || DICT.ar;
  let s = table[key] ?? DICT.ar[key] ?? key;
  if (params) for (const k of Object.keys(params)) s = s.split("{" + k + "}").join(String(params[k]));
  return s;
}

export function getLang() { return lang; }

export function setLang(next) {
  if (!DICT[next]) return;
  lang = next;
  try { localStorage.setItem(KEY, next); } catch (e) { /* التخزين قد يكون معطلًا */ }
  if (typeof document !== "undefined") {
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  }
}
