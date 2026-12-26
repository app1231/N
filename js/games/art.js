/* ============================================================
   رسوم النيون — SVG مضمّن لبطاقات الألعاب والأيقونات
   ------------------------------------------------------------
   كل رسم يطابق هوية اللعبة في التصميم (خطوط متوهجة بلا صور خارجية).
   artNode(id) يعيد عنصر <span> يحمل الرسم جاهزًا للإدراج في الصفحة.
   ============================================================ */

const ART = {
  /* برج النيون — رافعة نيون ترفع كتلًا متوهجة */
  tower: `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="n-go" stroke="#ffc247" stroke-width="3">
        <path d="M56 126 V34" />
        <path d="M88 126 V34" />
        <path d="M56 46 L88 58 M88 46 L56 58 M56 74 L88 86 M88 74 L56 86 M56 102 L88 114 M88 102 L56 114" stroke-width="2"/>
        <path d="M34 34 H128" />
        <path d="M88 34 L88 16 M34 34 L88 16 M128 34 L88 16" stroke-width="2"/>
        <path d="M44 128 H100" />
        <path d="M120 36 V62" stroke-width="2.2"/>
        <path d="M120 62 q0 8 8 8" stroke-width="2.2"/>
      </g>
      <g class="n-cy">
        <rect x="106" y="72" width="28" height="18" rx="4" stroke="#3fd8ff" stroke-width="3" fill="rgba(63,216,255,.13)"/>
      </g>
      <g>
        <rect x="108" y="94" width="30" height="16" rx="4" stroke="#a86bff" stroke-width="3" fill="rgba(168,107,255,.14)" class="n-pu"/>
        <rect x="94" y="112" width="30" height="16" rx="4" stroke="#3fd8ff" stroke-width="3" fill="rgba(63,216,255,.14)" class="n-cy"/>
        <rect x="126" y="112" width="30" height="16" rx="4" stroke="#ff4d9d" stroke-width="3" fill="rgba(255,77,157,.14)" class="n-pk"/>
        <rect x="110" y="130" width="30" height="14" rx="4" stroke="#39ff9e" stroke-width="3" fill="rgba(57,255,158,.12)" class="n-gr"/>
        <rect x="78" y="130" width="30" height="14" rx="4" stroke="#ffc247" stroke-width="3" fill="rgba(255,194,71,.12)" class="n-go"/>
      </g>
      <g class="n-pk" stroke="#ff4d9d" stroke-width="2">
        <path d="M170 82 l10 -10"/>
        <path d="M174 96 h13"/>
        <path d="M164 68 l7 -7"/>
      </g>
    </svg>`,

  /* كسر الطوب — نظام الشوت: طوب مرقّم + ليزر متقطع + قطار كرات */
  breakout: `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g font-weight="800" text-anchor="middle" font-family="inherit">
        <circle cx="42" cy="34" r="17" stroke="#3fd8ff" stroke-width="3" fill="rgba(63,216,255,.16)" class="n-cy"/>
        <text x="42" y="41" fill="#9fe9ff" font-size="17">8</text>
        <circle cx="82" cy="34" r="17" stroke="#a86bff" stroke-width="3" fill="rgba(168,107,255,.16)" class="n-pu"/>
        <text x="82" y="41" fill="#cfa9ff" font-size="17">12</text>
        <circle cx="122" cy="34" r="17" stroke="#ff4d9d" stroke-width="3" fill="rgba(255,77,157,.16)" class="n-pk"/>
        <text x="122" y="41" fill="#ff9dc6" font-size="17">30</text>
        <circle cx="162" cy="34" r="17" stroke="#39ff9e" stroke-width="3" fill="rgba(57,255,158,.16)" class="n-gr"/>
        <text x="162" y="41" fill="#a8ffd4" font-size="17">5</text>
        <circle cx="62" cy="70" r="9" stroke="#ffd23f" stroke-width="2.6" fill="rgba(255,210,63,.2)" class="n-go"/>
        <circle cx="102" cy="70" r="9" stroke="#ff9e4d" stroke-width="2.6" fill="rgba(255,158,77,.2)" class="n-or"/>
      </g>
      <g class="n-cy" stroke="#3fd8ff" stroke-width="2" stroke-dasharray="7 7">
        <path d="M112 128 L88 84"/>
      </g>
      <g class="n-go" stroke="#ffd23f" stroke-width="2.6" fill="rgba(255,210,63,.22)">
        <circle cx="112" cy="128" r="6"/>
        <circle cx="124" cy="128" r="6"/>
        <circle cx="136" cy="128" r="6"/>
      </g>
      <rect x="88" y="138" width="66" height="10" rx="5" stroke="#3fd8ff" stroke-width="3" fill="rgba(63,216,255,.18)" class="n-cy"/>
    </svg>`,

  /* الطائر النيون — طائر متوهج يرفرف */
  flappy: `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="n-cy" stroke="#3fd8ff" stroke-width="2.4">
        <path d="M38 104 q22 -18 44 -22"/>
        <path d="M30 84 q26 -20 52 -24"/>
        <path d="M44 122 q20 -14 40 -18"/>
      </g>
      <g>
        <ellipse cx="128" cy="72" rx="34" ry="24" transform="rotate(-14 128 72)" stroke="#ff4d9d" stroke-width="3.4" fill="rgba(255,77,157,.10)" class="n-pk"/>
        <path d="M112 60 q-20 -26 6 -30 q16 -2 18 14" stroke="#3fd8ff" stroke-width="3" fill="rgba(63,216,255,.12)" class="n-cy"/>
        <path d="M160 64 l18 5 -16 10 z" stroke="#ffc247" stroke-width="3" fill="rgba(255,194,71,.2)" class="n-go"/>
        <path d="M100 88 q-14 10 -26 8" stroke="#ff4d9d" stroke-width="3" class="n-pk"/>
      </g>
      <circle cx="142" cy="61" r="4.4" fill="#eef0ff" class="n-cy"/>
      <g class="n-cy" stroke="#3fd8ff" stroke-width="2.2">
        <path d="M186 32 v12 M180 38 h12"/>
        <path d="M44 32 v10 M39 37 h10"/>
      </g>
    </svg>`,

  /* ٢٠٤٨ — بلاطات متوهجة */
  "2048": `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" aria-hidden="true">
      <g stroke-width="3" font-weight="800" text-anchor="middle" font-family="inherit">
        <g class="n-cy">
          <rect x="52" y="26" width="52" height="46" rx="10" stroke="#3fd8ff" fill="rgba(63,216,255,.12)"/>
          <text x="78" y="57" fill="#9fe9ff" font-size="24">8</text>
        </g>
        <g class="n-pk">
          <rect x="116" y="26" width="52" height="46" rx="10" stroke="#ff4d9d" fill="rgba(255,77,157,.12)"/>
          <text x="142" y="57" fill="#ff9dc6" font-size="24">16</text>
        </g>
        <g class="n-pu">
          <rect x="52" y="84" width="52" height="46" rx="10" stroke="#a86bff" fill="rgba(168,107,255,.12)"/>
          <text x="78" y="115" fill="#cfa9ff" font-size="24">32</text>
        </g>
        <g class="n-go">
          <rect x="116" y="84" width="52" height="46" rx="10" stroke="#ffc247" fill="rgba(255,194,71,.12)"/>
          <text x="142" y="115" fill="#ffe08f" font-size="24">64</text>
        </g>
      </g>
    </svg>`,

  /* الذاكرة — بطاقتا نيون */
  memory: `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" aria-hidden="true">
      <g class="n-pu" transform="rotate(-10 92 78)">
        <rect x="58" y="40" width="66" height="88" rx="12" stroke="#a86bff" stroke-width="3.4" fill="rgba(168,107,255,.10)"/>
        <circle cx="91" cy="84" r="16" stroke="#a86bff" stroke-width="2.4"/>
        <text x="91" y="95" font-size="30" font-weight="800" fill="#cfa9ff" text-anchor="middle">?</text>
      </g>
      <g transform="rotate(8 142 74)">
        <rect x="108" y="30" width="66" height="88" rx="12" stroke="#ff4d9d" stroke-width="3.4" fill="rgba(255,77,157,.10)" class="n-pk"/>
        <path d="M141 50 l6 14 15 2 -11 10 3 15 -13 -8 -13 8 3 -15 -11 -10 15 -2 z" stroke="#ffc247" stroke-width="2.6" fill="rgba(255,194,71,.16)" class="n-go"/>
      </g>
    </svg>`,

  /* اضرب الخلد — خلد وحفرة نيون ومطرقة */
  whack: `
    <svg class="art-svg" viewBox="0 0 220 150" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="106" cy="124" rx="52" ry="13" stroke="#39ff9e" stroke-width="3.4" fill="rgba(57,255,158,.10)" class="n-gr"/>
      <g stroke="#ffb84d" stroke-width="3" class="n-or">
        <path d="M84 120 a24 26 0 1 1 44 0" fill="rgba(255,184,77,.14)"/>
        <circle cx="88" cy="95" r="6.4" fill="rgba(255,184,77,.14)"/>
        <circle cx="124" cy="95" r="6.4" fill="rgba(255,184,77,.14)"/>
        <circle cx="98" cy="104" r="2.6" fill="#ffe08f" stroke="none"/>
        <circle cx="114" cy="104" r="2.6" fill="#ffe08f" stroke="none"/>
        <path d="M103 111 q3 3 6 0" stroke-width="2.4"/>
        <rect x="100" y="114" width="5" height="8" rx="1.6" fill="#ffffff" stroke="none"/>
        <rect x="107" y="114" width="5" height="8" rx="1.6" fill="#ffffff" stroke="none"/>
      </g>
      <g stroke="#ffc247" stroke-width="3" class="n-go">
        <rect x="146" y="38" width="40" height="22" rx="7" transform="rotate(-18 166 49)" fill="rgba(255,194,71,.16)"/>
        <path d="M150 60 L122 104" stroke-width="4"/>
        <path d="M96 56 q14 -14 30 -16 M92 70 q10 -8 20 -10" stroke-width="2.2" class="n-or"/>
      </g>
    </svg>`,
};

/* أيقونات صغيرة (العملة، العصا، الإعدادات، يد اللعب، السهم، التشغيل) */
export const ICONS = {
  coin: `
    <svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.2" fill="#ffd23f" stroke="#c98f12" stroke-width="1.4"/>
      <circle cx="12" cy="12" r="6.4" fill="none" stroke="rgba(122,79,0,.5)" stroke-width="1.2"/>
      <text x="12" y="15.6" text-anchor="middle" font-size="9.5" font-weight="800" fill="#7a4f00">$</text>
    </svg>`,
  joystick: `
    <svg class="ico-svg" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M24 14 L40 22 L24 30 L8 22 Z" stroke="#ff4d9d" stroke-width="2.6" fill="rgba(255,77,157,.14)" class="n-pk"/>
      <path d="M8 22 V34 L24 42 V30" stroke="#a86bff" stroke-width="2.6" fill="rgba(168,107,255,.10)" class="n-pu"/>
      <path d="M40 22 V34 L24 42" stroke="#3fd8ff" stroke-width="2.6" fill="rgba(63,216,255,.10)" class="n-cy"/>
      <path d="M24 21 V9" stroke="#3fd8ff" stroke-width="2.6" class="n-cy"/>
      <circle cx="24" cy="6.6" r="3.4" stroke="#3fd8ff" stroke-width="2.6" fill="rgba(63,216,255,.25)" class="n-cy"/>
      <circle cx="18" cy="21.6" r="1.8" fill="rgba(255,77,157,.5)" stroke="none"/>
      <circle cx="30" cy="21.6" r="1.8" fill="rgba(255,77,157,.5)" stroke="none"/>
    </svg>`,
  gear: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4"/>
      <path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.1 5.1l2.1 2.1M16.8 16.8l2.1 2.1M18.9 5.1l-2.1 2.1M7.2 16.8l-2.1 2.1"/>
    </svg>`,
  gamepad: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="#ff4d9d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7.4 7 h9.2 a4.6 4.6 0 0 1 4.4 5.9 l-1.2 4.1 a2.6 2.6 0 0 1 -4.5 1 L13.6 16 h-3.2 l-1.7 2 a2.6 2.6 0 0 1 -4.5 -1 l-1.2 -4.1 A4.6 4.6 0 0 1 7.4 7 Z"/>
      <path d="M8.4 10.2 v3.2 M6.8 11.8 h3.2"/>
      <circle cx="15.4" cy="10.8" r="1.1" fill="#ff4d9d" stroke="none"/>
      <circle cx="17.6" cy="13" r="1.1" fill="#ff4d9d" stroke="none"/>
    </svg>`,
  chevron: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M15 5 l-7 7 7 7"/>
    </svg>`,
  play: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5 v13 l11 -6.5 z"/>
    </svg>`,
  /* أيقونة الفيديو — لأزرار إعلانات المكافأة */
  video: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2.8" y="6.5" width="12.4" height="11" rx="2.6"/>
      <path d="M15.2 10.6 L21.2 7.4 V16.6 L15.2 13.4 Z"/>
    </svg>`,
  /* سهم إلى الأمام — زر الدخول السريع في شاشة الانضمام */
  forward: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 12 h15"/>
      <path d="M13 5.5 L19.5 12 L13 18.5"/>
    </svg>`,

  /* علامة X — إغلاق النوافذ وإلغاء الشاشات بلا أي نصوص */
  x: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6.2 6.2 L17.8 17.8 M17.8 6.2 L6.2 17.8"/>
    </svg>`,

  /* منزل كرتوني 3D — زر العودة للرئيسية (أيقونة بلا كلمة) */
  home: `
    <svg class="ico-svg" viewBox="0 0 48 48" aria-hidden="true">
      <rect x="27" y="9" width="6" height="10" rx="1.6" fill="#e8829c" stroke="#8a2a44" stroke-width="2"/>
      <path d="M24 6 L44 23 H37 V39 a2.5 2.5 0 0 1 -2.5 2.5 h-21 A2.5 2.5 0 0 1 11 39 V23 H4 Z" fill="#ff4d6d" stroke="#8a2a44" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M24 6 L44 23 h-7 l-13 -13 Z" fill="#ff7d92" stroke="none"/>
      <rect x="14.5" y="25" width="19" height="16.5" rx="2.5" fill="#ffe9c2" stroke="#8a6a3a" stroke-width="2"/>
      <rect x="20" y="30" width="8" height="11.5" rx="2.6" fill="#7a3ff2" stroke="#3d1c86" stroke-width="1.8"/>
      <circle cx="30.5" cy="35.8" r="0.9" fill="#ffe9c2" stroke="none"/>
      <circle cx="17.8" cy="29.5" r="2.2" fill="#3fd8ff" stroke="#1a6e86" stroke-width="1.4"/>
    </svg>`,

  /* سهم دائري — زر جولة جديدة */
  replay: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4.6 12 a7.4 7.4 0 1 0 2.2 -5.2"/>
      <path d="M6.2 3.4 v4 h4"/>
      <path d="M10.5 9.6 l4.4 2.4 -4.4 2.4 Z" fill="currentColor" stroke="none"/>
    </svg>`,

  /* ============ أيقونات العدادات المرئية داخل اللعب (أشرطة/ألوان) ============
     تُلوّن من CSS حسب حالة الشريط (tone) — stroke="currentColor" */

  /* شارة المرحلة */
  flag: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 21 V3.5" stroke="currentColor" stroke-width="2.4"/>
      <path d="M6 4.6 h11.5 l-3 4 3 4 H6 z" fill="rgba(255,210,63,.3)" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  /* القلب — الأرواح/الصحة */
  heart: `
    <svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20 C 4.6 14.6 2.8 10.4 5.4 7.4 A 4.7 4.7 0 0 1 12 6.9 A 4.7 4.7 0 0 1 18.6 7.4 C 21.2 10.4 19.4 14.6 12 20 Z" fill="rgba(255,77,109,.3)" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
  /* الساعة — الوقت المتبقي */
  clock: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="2.2" fill="rgba(255,255,255,.08)"/>
      <path d="M12 7.4 V12 L15.2 14.2" stroke="currentColor" stroke-width="2.2"/>
    </svg>`,
  /* البرق — الحركات/الظهورات */
  bolt: `
    <svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13.2 2 L5.4 13.2 h5.4 L9.4 22 L18.8 9.6 h-5.6 Z" fill="rgba(255,210,63,.3)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    </svg>`,
  /* الهدف — نسبة التقدم نحو الهدف */
  target: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.4" stroke="currentColor" stroke-width="2"/>
      <circle cx="12" cy="12" r="4.7" stroke="currentColor" stroke-width="2" fill="rgba(255,255,255,.07)"/>
      <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
    </svg>`,
  /* القنبلة — عدادات الخطر */
  bomb: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="14" r="6.6" fill="rgba(255,77,109,.25)" stroke="currentColor" stroke-width="2.2"/>
      <path d="M14.8 9.2 q2.6-2.6 4.4-1" stroke="currentColor" stroke-width="2"/>
      <path d="M19.8 5.2 l.8-.8 M20.6 8 l1.2.2 M18.6 4.4 l.2-1.2" stroke="currentColor" stroke-width="1.6"/>
    </svg>`,
  /* النجمة — العدادات الذهبية */
  star: `
    <svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8 l2.7 5.8 6.2 .7 -4.6 4.3 1.2 6.1 -5.5 -3 -5.5 3 1.2 -6.1 -4.6 -4.3 6.2 -.7 Z" fill="rgba(255,210,63,.3)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    </svg>`,
  /* كرة الرصاصة — كرات كسر الطوب */
  ball: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" aria-hidden="true">
      <circle cx="15" cy="12" r="6" fill="rgba(255,210,63,.35)" stroke="currentColor" stroke-width="2"/>
      <circle cx="13" cy="10" r="1.4" fill="currentColor" stroke="none"/>
      <path d="M6.4 8.6 h4 M4.8 12 h3.4 M6.4 15.4 h4" stroke="currentColor" stroke-width="1.8"/>
    </svg>`,
  /* حبة قمح — حصاد الطائر النيون */
  grain: `
    <svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" aria-hidden="true">
      <path d="M12 21 V7" stroke="#8a5a10" stroke-width="2"/>
      <ellipse cx="12" cy="6.2" rx="3.4" ry="5" fill="rgba(255,210,63,.4)" stroke="currentColor" stroke-width="1.9" transform="rotate(14 12 6.2)"/>
      <ellipse cx="7.6" cy="9.6" rx="2.5" ry="3.8" fill="rgba(255,210,63,.35)" stroke="currentColor" stroke-width="1.7" transform="rotate(38 7.6 9.6)"/>
      <ellipse cx="16.4" cy="9.6" rx="2.5" ry="3.8" fill="rgba(255,210,63,.35)" stroke="currentColor" stroke-width="1.7" transform="rotate(-38 16.4 9.6)"/>
    </svg>`,

  /* ============ شعارات شاشات الألعاب (كبير — بطابع 3D كرتوني) ============ */

  /* كأس ذهبي — الفوز وإتمام المراحل */
  trophy: `
    <svg class="gs-svg" viewBox="0 0 96 96" aria-hidden="true">
      <g class="gs-burst" stroke="#ffe37a" stroke-width="3" stroke-linecap="round">
        <path d="M48 6 v10 M48 80 v10 M6 48 h10 M80 48 h10 M19 19 l7 7 M70 70 l7 7 M77 19 l-7 7 M26 70 l-7 7"/>
      </g>
      <g class="gs-3d">
        <path d="M40 12 l8 -5 l8 5 -2 8 -6 3 -6 -3 z" fill="#fff6d6" opacity=".85"/>
        <path d="M26 20 h44 v14 a22 22 0 0 1 -44 0 z" fill="#ffd23f" stroke="#b57c12" stroke-width="3" stroke-linejoin="round"/>
        <path d="M26 20 h44 v6 h-44 z" fill="#ffe37a"/>
        <path d="M26 24 a12 12 0 0 0 -10 10 a12 12 0 0 0 12 4" fill="none" stroke="#e8a91f" stroke-width="5" stroke-linecap="round"/>
        <path d="M70 24 a12 12 0 0 1 10 10 a12 12 0 0 1 -12 4" fill="none" stroke="#e8a91f" stroke-width="5" stroke-linecap="round"/>
        <rect x="43" y="52" width="10" height="12" rx="3" fill="#e8a91f"/>
        <rect x="34" y="64" width="28" height="9" rx="4" fill="#ffd23f" stroke="#b57c12" stroke-width="2.5"/>
        <rect x="28" y="73" width="40" height="10" rx="5" fill="#e8a91f" stroke="#b57c12" stroke-width="2.5"/>
        <circle cx="48" cy="30" r="3.2" fill="#fff"/>
        <path d="M34 34 q14 10 28 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.4"/>
      </g>
    </svg>`,

  /* قلب متشقق — الخسارة */
  heartCracked: `
    <svg class="gs-svg" viewBox="0 0 96 96" aria-hidden="true">
      <g class="gs-burst" stroke="#ff8fa3" stroke-width="3" stroke-linecap="round" opacity=".8">
        <path d="M48 8 v8 M48 80 v8 M8 48 h8 M80 48 h8 M20 20 l6 6 M70 70 l6 6 M76 20 l-6 6 M26 70 l-6 6"/>
      </g>
      <g class="gs-3d">
        <path d="M48 78 C 18 58 10 40 10 30 A 18 18 0 0 1 48 20 A 18 18 0 0 1 86 30 C 86 40 78 58 48 78 Z" fill="#ff4d6d" stroke="#b32045" stroke-width="4" stroke-linejoin="round"/>
        <path d="M48 78 C 18 58 10 40 10 30 A 18 18 0 0 1 48 20" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4"/>
        <path d="M48 24 l-7 10 l9 8 l-8 12 l6 4" fill="none" stroke="#5a0a22" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="30" cy="26" r="3.4" fill="#ffd7e0"/>
      </g>
    </svg>`,

  /* قلب نابض — شاشة «تابع اللعب؟» */
  heartLife: `
    <svg class="gs-svg" viewBox="0 0 96 96" aria-hidden="true">
      <g class="gs-burst" stroke="#3fd8ff" stroke-width="3" stroke-linecap="round" opacity=".7">
        <path d="M48 8 v8 M48 80 v8 M8 48 h8 M80 48 h8"/>
      </g>
      <g class="gs-3d gs-beat">
        <path d="M48 78 C 18 58 10 40 10 30 A 18 18 0 0 1 48 20 A 18 18 0 0 1 86 30 C 86 40 78 58 48 78 Z" fill="#39ff9e" stroke="#0e7a4a" stroke-width="4" stroke-linejoin="round"/>
        <path d="M48 78 C 18 58 10 40 10 30 A 18 18 0 0 1 48 20" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="4"/>
        <path d="M34 44 h8 l4 -10 l6 20 l4 -10 h10" fill="none" stroke="#04150c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>`,

  /* كيس نقاط — الانسحاب وأخذ النقاط */
  pouch: `
    <svg class="gs-svg" viewBox="0 0 96 96" aria-hidden="true">
      <g class="gs-burst" stroke="#ffe37a" stroke-width="3" stroke-linecap="round" opacity=".85">
        <path d="M48 8 v8 M48 80 v8 M8 48 h8 M80 48 h8"/>
      </g>
      <g class="gs-3d">
        <path d="M36 22 C 26 34 18 52 18 62 a30 26 0 0 0 60 0 C 78 52 70 34 60 22 Z" fill="#ffd23f" stroke="#b57c12" stroke-width="4" stroke-linejoin="round"/>
        <path d="M36 22 C 40 18 44 16 48 16 C 52 16 56 18 60 22 C 56 28 40 28 36 22 Z" fill="#e8a91f" stroke="#b57c12" stroke-width="3"/>
        <path d="M34 30 C 30 40 26 50 25 60" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="48" cy="56" r="13" fill="#fff6d6" stroke="#b57c12" stroke-width="3"/>
        <path d="M48 46 q3 5 0 10 q-3 5 0 10 M42 56 h12" fill="none" stroke="#b57c12" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    </svg>`,

  /* كرة نقاط ذهبية — شاشة المكافأة/التعبئة */
  bigCoin: `
    <svg class="gs-svg" viewBox="0 0 96 96" aria-hidden="true">
      <g class="gs-burst" stroke="#ffe37a" stroke-width="3" stroke-linecap="round" opacity=".85">
        <path d="M48 6 v10 M48 80 v10 M6 48 h10 M80 48 h10 M19 19 l7 7 M70 70 l7 7 M77 19 l-7 7 M26 70 l-7 7"/>
      </g>
      <g class="gs-3d gs-spin">
        <circle cx="48" cy="48" r="30" fill="#ffd23f" stroke="#b57c12" stroke-width="4"/>
        <circle cx="48" cy="48" r="21" fill="none" stroke="rgba(122,79,0,.5)" stroke-width="3"/>
        <ellipse cx="40" cy="38" rx="9" ry="5" fill="rgba(255,255,255,.55)" transform="rotate(-24 40 38)"/>
        <path d="M42 40 q6 8 0 16 M46 40 q-6 8 0 16" fill="none" stroke="#7a4f00" stroke-width="2.8" stroke-linecap="round"/>
      </g>
    </svg>`,

  /* ============ أيقونات الألعاب — شريط عنوان اللعبة (نيون مصغّر) ============ */

  /* برج النيون */
  "ico-tower": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="7" y="22" width="18" height="6" rx="1.5" stroke="#a86bff" stroke-width="2.4" fill="rgba(168,107,255,.18)"/>
      <rect x="10" y="15" width="12" height="6" rx="1.5" stroke="#a86bff" stroke-width="2.4" fill="rgba(168,107,255,.18)"/>
      <rect x="13" y="8" width="6" height="6" rx="1.5" stroke="#a86bff" stroke-width="2.4" fill="rgba(168,107,255,.22)"/>
      <path d="M24 5 l4 0 l-2 -4 z" stroke="#3fd8ff" stroke-width="1.8" fill="rgba(63,216,255,.25)"/>
    </svg>`,

  /* كسر الطوب */
  "ico-brick": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="10" r="6.5" stroke="#3fd8ff" stroke-width="2.4" fill="rgba(63,216,255,.18)"/>
      <text x="11" y="13" text-anchor="middle" font-size="7.5" font-weight="800" fill="#9fe9ff">4</text>
      <circle cx="23" cy="9" r="5" stroke="#a86bff" stroke-width="2.2" fill="rgba(168,107,255,.18)"/>
      <text x="23" y="11.5" text-anchor="middle" font-size="6" font-weight="800" fill="#cfa9ff">9</text>
      <rect x="7" y="24" width="18" height="4" rx="2" stroke="#3fd8ff" stroke-width="2.4" fill="rgba(63,216,255,.18)"/>
      <circle cx="16" cy="21" r="2.2" fill="#ffd23f"/>
    </svg>`,

  /* الطائر النيون */
  "ico-bird": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="15" cy="16" rx="10" ry="7.5" fill="rgba(255,210,63,.22)" stroke="#ffd23f" stroke-width="2.4" transform="rotate(-8 15 16)"/>
      <path d="M11 15 q-6 -6 1 -7 q4 0 4 5" fill="rgba(63,216,255,.3)" stroke="#3fd8ff" stroke-width="2.2"/>
      <circle cx="21" cy="13" r="2.1" fill="#fff"/>
      <path d="M24 15 l5 1.5 -4.6 2.6 z" fill="#ff9e4d" stroke="#b25a12" stroke-width="1.6"/>
      <path d="M7 18 q4 3 8 2" stroke="#ff4d9d" stroke-width="2.2"/>
    </svg>`,

  /* ٢٠٤٨ */
  "ico-2048": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <g font-weight="800" text-anchor="middle" font-size="7.5">
        <rect x="3" y="3" width="12" height="12" rx="3" stroke="#3fd8ff" stroke-width="2.2" fill="rgba(63,216,255,.16)"/>
        <text x="9" y="12" fill="#9fe9ff">2</text>
        <rect x="17" y="3" width="12" height="12" rx="3" stroke="#ff4d9d" stroke-width="2.2" fill="rgba(255,77,157,.16)"/>
        <text x="23" y="12" fill="#ff9dc6">4</text>
        <rect x="3" y="17" width="12" height="12" rx="3" stroke="#a86bff" stroke-width="2.2" fill="rgba(168,107,255,.16)"/>
        <text x="9" y="26" fill="#cfa9ff">8</text>
        <rect x="17" y="17" width="12" height="12" rx="3" stroke="#ffd23f" stroke-width="2.2" fill="rgba(255,210,63,.16)"/>
        <text x="23" y="26" fill="#ffe37a">16</text>
      </g>
    </svg>`,

  /* الذاكرة */
  "ico-cards": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5" y="6" width="12" height="17" rx="3" stroke="#a86bff" stroke-width="2.4" fill="rgba(168,107,255,.16)" transform="rotate(-8 11 14.5)"/>
      <rect x="14" y="8" width="12" height="17" rx="3" stroke="#ff4d9d" stroke-width="2.4" fill="rgba(255,77,157,.16)" transform="rotate(8 20 16.5)"/>
      <path d="M20 12 l1.8 4 4.4 .6 -3.2 3.2 .8 4.4 -3.8 -2.1 -3.8 2.1 .8 -4.4 -3.2 -3.2 4.4 -.6 z" fill="#ffd23f" opacity=".9" transform="scale(.62) translate(9 7)"/>
    </svg>`,

  /* اضرب الخلد */
  "ico-mole": `
    <svg class="ico-svg" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="16" cy="27" rx="13" ry="3.5" stroke="#39ff9e" stroke-width="2.2" fill="rgba(57,255,158,.12)"/>
      <ellipse cx="16" cy="16" rx="10" ry="9.5" stroke="#39ff9e" stroke-width="2.4" fill="rgba(57,255,158,.16)"/>
      <circle cx="9.5" cy="8.5" r="2.6" stroke="#39ff9e" stroke-width="2.2" fill="rgba(57,255,158,.2)"/>
      <circle cx="22.5" cy="8.5" r="2.6" stroke="#39ff9e" stroke-width="2.2" fill="rgba(57,255,158,.2)"/>
      <circle cx="12" cy="14" r="1.5" fill="#0d0d1c"/>
      <circle cx="20" cy="14" r="1.5" fill="#0d0d1c"/>
      <ellipse cx="16" cy="17" rx="2.6" ry="2" fill="#221236"/>
      <path d="M16 20 q2 1.6 4 0" stroke="#0e2b1e" stroke-width="1.8"/>
    </svg>`,
};

/** رسم لعبة جاهزًا داخل عنصر span (النصوص داخل SVG ثابتة وليست من المستخدم) */
export function artNode(id, cls = "") {
  const span = document.createElement("span");
  span.className = ("art " + cls).trim();
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = ART[id] || "";
  return span;
}

/** أيقونة صغيرة داخل عنصر span */
export function iconNode(name, cls = "") {
  const span = document.createElement("span");
  span.className = ("ico " + cls).trim();
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = ICONS[name] || "";
  return span;
}
