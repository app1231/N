/* ============================================================
   نيون أركيد — إعدادات المنصة
   كل ما تحتاج تعديله موجود في هذا الملف:
   1) بيانات Firebase
   2) اقتصاد النقاط (نقاط الترحيب، ثمن الدخول، المكافآت)
   3) إعدادات إعلان المكافأة (AdMob)
   ============================================================ */

/* 1) Firebase ------------------------------------------------ */
export const firebaseConfig = {
  apiKey: "AIzaSyBYtXV74wCtZBfKmXDpbWXch66MABx2egQ",
  authDomain: "battle-of-the-minds.firebaseapp.com",
  databaseURL: "https://battle-of-the-minds-default-rtdb.firebaseio.com",
  projectId: "battle-of-the-minds",
  storageBucket: "battle-of-the-minds.firebasestorage.app",
  messagingSenderId: "208728870791",
  appId: "1:208728870791:web:9498c610ecbb01df354d22",
};

/* إصدار حزمة Firebase المستخدم من شبكة Google (لا تغيّره إلا عند الترقية) */
export const FIREBASE_SDK_VERSION = "10.14.1";

/* 2) اقتصاد النقاط — مكافآت مراحل متصاعدة لكل جولة ------------------ */
export const ECONOMY = {
  welcomePoints: 12,   // نقاط مجانية لكل لاعب جديد (4 جولات)
  entryCost: 3,        // ثمن دخول أي لعبة (يُخصم عند بدء الجولة ولا يُعاد عند الخسارة)
  milestoneStart: 20,  // أول مرحلة: 20 وحدة تقدم (طابق، كتلة، طوبة، أنبوب…)
  milestoneEvery: 5,   // مرحلة جديدة كل 5 وحدات بعدها (25، 30، 35…)
  milestoneReward: 3,  // أساس مكافأة المرحلة: المرحلة m تضيف m × 3 (+3 ثم +6 ثم +9…)
  adRefillPoints: 10, // النقاط التي يمنحها إعلان "تعبئة الرصيد" عند نفاد الرصيد كله
};

/* كيفية توزيع النقاط (مكافآت متصاعدة): مكافأة المرحلة m = milestoneReward × m.
   مثال برج النيون: 20 طابقًا (المرحلة 1) → +3 نقاط، 25 طابقًا (المرحلة 2) → +6 إضافية
   (المجموع 9)، 30 طابقًا (المرحلة 3) → +9 إضافية (المجموع 18)… بلا سقف —
   فيصبح رصيد الجولة بعد m مرحلة = 3 × m × (m+1) ÷ 2.
   الانسحاب في أي لحظة (أثناء اللعب أو من شاشة الفاصل بين المراحل) يضيف رصيد
   الجولة إلى المحفظة، والخسارة قبل الانسحاب تضيّعه كله. */

/* 3) إعلان المكافأة (AdMob) ----------------------------------
   الوضع الحالي: enabled = false  → إعلان تجريبي داخل المنصة لتجربة المسار.
   للتفعيل الحقيقي:
   - enabled = true
   - client = معرّف الناشر من AdMob (يبدأ بـ ca-pub-)
   - rewardedSlot = معرّف الوحدة الإعلانية (Rewarded)
   - test = true أثناء التجربة، ثم false قبل النشر
   التفاصيل في دليل التشغيل (README.md)                                */
export const ADMOB = {
  enabled: false,
  test: true,
  client: "",
  rewardedSlot: "",
  interstitialSlot: "",
};
