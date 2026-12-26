/* ============================================================
   الاتصال بـ Firebase — الدخول السريع (تسجيل مجهول) وحفظ بيانات اللاعب
   ------------------------------------------------------------
   المسار في قاعدة البيانات:  players/{uid}
   إذا تعذّر الاتصال تعمل المنصة بالوضع المحلي، ويرتفع التقدم
   تلقائيًا عند عودة الاتصال (راجع store.js → dirty)
   ============================================================ */
import { firebaseConfig, FIREBASE_SDK_VERSION } from "./config.js";

const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
const listeners = new Set();
export const cloudState = { status: "connecting", reason: "" }; // connecting | online | local

let auth = null, db = null, authMod = null, dbMod = null;
let connecting = null;

function setStatus(status, reason = "") {
  cloudState.status = status;
  cloudState.reason = reason;
  for (const fn of listeners) { try { fn(cloudState); } catch (e) { console.error(e); } }
}
export function onCloudStatus(fn) { listeners.add(fn); fn(cloudState); return () => listeners.delete(fn); }
/** تحديث الحالة من خارج الوحدة (مثلًا عند فشل الكتابة في قاعدة البيانات) */
export function setCloudStatus(status, reason = "") { setStatus(status, reason); }

function normalize(code) { return String(code || "").replace(/_/g, "-"); }
function errorCode(err) {
  if (err && err.code) return normalize(err.code);
  if (err && /network|fetch|offline|failed/i.test(String(err.message || ""))) return "network";
  return "error";
}
function playerPath(uid) { return "players/" + uid; }

/**
 * الدخول السريع: يحمل حزمة Firebase، يسجّل اللاعب دخولًا مجهولًا،
 * ثم يقرأ بياناته ويستدعي onRemote(uid, remote | null).
 */
export async function connect({ onRemote }) {
  if (cloudState.status === "online") return;
  if (connecting) return connecting;
  setStatus("connecting");
  connecting = (async () => {
    try {
      if (!firebaseConfig || !firebaseConfig.apiKey) {
        throw Object.assign(new Error("Firebase config missing"), { code: "no-config" });
      }
      const [appMod, a, d] = await Promise.all([
        import(`${CDN}/firebase-app.js`),
        import(`${CDN}/firebase-auth.js`),
        import(`${CDN}/firebase-database.js`),
      ]);
      authMod = a; dbMod = d;
      if (!auth) {
        const app = appMod.initializeApp(firebaseConfig);
        auth = a.getAuth(app);
        db = d.getDatabase(app);
      }
      await auth.authStateReady();
      if (!auth.currentUser) await a.signInAnonymously(auth);
      const uid = auth.currentUser.uid;
      setStatus("online");
      const snap = await d.get(d.ref(db, playerPath(uid)));
      await onRemote(uid, snap.exists() ? snap.val() : null);
    } catch (err) {
      setStatus("local", errorCode(err));
    } finally {
      connecting = null;
    }
  })();
  return connecting;
}

export async function writeProfile(profile) {
  if (cloudState.status !== "online" || !auth || !auth.currentUser) throw new Error("offline");
  const uid = auth.currentUser.uid;
  const data = {
    name: profile.name,
    points: profile.points,
    stats: profile.stats,
    progress: profile.progress,
    createdAt: profile.createdAt,
    updatedAt: Date.now(),
    rev: profile.rev,
  };
  await dbMod.set(dbMod.ref(db, playerPath(uid)), data);
}

/**
 * حذف بيانات اللاعب من Firebase وحسابه المجهول.
 * يُستخدم في اختبار الاتصال، ويمكن ربطه لاحقًا بزر "حذف حسابي".
 */
export async function deleteCloudData() {
  if (!auth || !auth.currentUser) return false;
  const uid = auth.currentUser.uid;
  await dbMod.remove(dbMod.ref(db, playerPath(uid)));
  await authMod.deleteUser(auth.currentUser);
  setStatus("local", "deleted");
  return true;
}
