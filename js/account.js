/* ============================================================
   حساب اللاعب — يربط المخزن المحلي بـ Firebase
   ------------------------------------------------------------
   - signIn()     : الدخول السريع (تسجيل مجهول) ثم قراءة بيانات اللاعب
   - handleRemote : يقرّر أي النسختين تعتمد (الجهاز أم السحابة)
   - pushProfile  : يرفع كل تغيير محلي فور حدوثه
   - retryCloud   : يعيد المحاولة عند عودة الاتصال أو من زر الإعدادات
   ============================================================ */
import { getProfile, attachUid, adoptRemote, markDirty, pushNow, setCloudPush, markSynced } from "./store.js";
import { cloudState, connect, writeProfile, setCloudStatus } from "./firebase.js";

function isWriteBlocked(err) {
  const text = String((err && (err.code || err.message)) || "");
  return /permission/i.test(text);
}

/** رفع بيانات اللاعب إلى السحابة (يستدعيه المخزن عند كل تغيير) */
function pushProfile(profile) {
  if (cloudState.status !== "online") return;
  const rev = profile.rev;
  writeProfile(profile)
    .then(() => markSynced(rev))
    .catch((err) => {
      if (isWriteBlocked(err)) setCloudStatus("local", "permission-denied");
      // أخطاء الشبكة تُترك كما هي: يبقى التغيير معلّمًا (dirty) ويُرفع في المحاولة التالية
    });
}

/**
 * عند أول قراءة من السحابة:
 * - توجد بيانات سحابية ولا تغييرات محلية أحدث   ← تُعتمد نسخة السحابة
 * - توجد تغييرات محلية لم تُرفع (أو حساب جديد)   ← تُرفع نسخة الجهاز
 */
function handleRemote(uid, data) {
  const local = getProfile();
  attachUid(uid);
  if (data && !local.dirty) {
    adoptRemote(data);
    return;
  }
  markDirty();
  pushNow();
}

export function initAccount() {
  setCloudPush(pushProfile);
  window.addEventListener("online", () => { retryCloud(); });
}

/** الدخول السريع. تعيد true عند الاتصال بالحساب */
export async function signIn() {
  await connect({ onRemote: handleRemote });
  return cloudState.status === "online";
}

/** إعادة محاولة الاتصال ثم رفع التغييرات المعلّقة إن وُجدت */
export async function retryCloud() {
  const ok = await signIn();
  if (ok && getProfile().dirty) pushNow();
  return ok;
}
