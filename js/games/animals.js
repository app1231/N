/* ============================================================
   حيوانات لعبة الذكاء — رسم كرتوني احترافي متمايز تمامًا
   ------------------------------------------------------------
   24 حيوانًا وكل حيوان بهوية بصرية مستقلة لا تُخطئ:
   - قصّة ظل مختلفة لكل حيوان (رأس ضخم كرتوني / جسم جانبي كامل /
     رقبة طويلة / أجنحة مفرودة / قوقعة / مجسات...)
   - لون أساسي مميز لكل حيوان — لا اثنان يتشاركان الهيئة
   - ترتيب المدخلات: أول 12 حيوانًا (لوح المرحلة 1) أكثر تباعدًا
     في الشكل واللون حتى لا يتشابه أي زوج على الإطلاق
   ============================================================ */

const S = `class="ani-svg" viewBox="0 0 100 100" aria-hidden="true"`;
const OUT = `stroke="#33241a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;

export const ANIMALS = [
  /* 1) الكلب — ذهبي بأذنين متدليتين ولسان صغير وبقعة فوق عينه */
  `<svg ${S} ${OUT}>
    <path d="M71 78 q15 -5 13 -19" fill="none" stroke="#d99a3a" stroke-width="7"/>
    <ellipse cx="50" cy="74" rx="19" ry="14" fill="#e8b05a"/>
    <ellipse cx="50" cy="79" rx="10" ry="7" fill="#f6d9a0" stroke="none"/>
    <ellipse cx="39" cy="87" rx="7" ry="4.2" fill="#e8b05a"/>
    <ellipse cx="61" cy="87" rx="7" ry="4.2" fill="#e8b05a"/>
    <path d="M29 23 q-11 4 -9 21 q1 9 9 7 q7 -2 7 -13 Z" fill="#c98a3a"/>
    <path d="M71 23 q11 4 9 21 q-1 9 -9 7 q-7 -2 -7 -13 Z" fill="#c98a3a"/>
    <circle cx="50" cy="40" r="24" fill="#e8b05a"/>
    <circle cx="61" cy="32" r="7.5" fill="#c98a3a" stroke="none"/>
    <ellipse cx="50" cy="49" rx="12.5" ry="9" fill="#f6d9a0"/>
    <ellipse cx="50" cy="45" rx="4.6" ry="3.6" fill="#4a2c18" stroke="none"/>
    <path d="M44 51 q6 6.5 12 0" fill="none" stroke-width="2"/>
    <ellipse cx="50" cy="55" rx="3.2" ry="3.8" fill="#e86a7a" stroke="none"/>
    <circle cx="40" cy="35" r="4.6" fill="#fff" stroke="none"/>
    <circle cx="60" cy="35" r="4.6" fill="#fff" stroke="none"/>
    <circle cx="41" cy="35.6" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="61" cy="35.6" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="42" cy="34.4" r="1" fill="#fff" stroke="none"/>
    <circle cx="62" cy="34.4" r="1" fill="#fff" stroke="none"/>
  </svg>`,

  /* 2) القط — برتقالي مخطط بأذنين مثلثتين وذيل ملتف حول جسمه */
  `<svg ${S} ${OUT}>
    <path d="M69 79 q17 3 16 -13 q-1 -9 -9 -8" fill="none" stroke="#f09a4a" stroke-width="7"/>
    <ellipse cx="50" cy="74" rx="18" ry="15" fill="#f09a4a"/>
    <ellipse cx="50" cy="80" rx="10" ry="7.5" fill="#ffd2b0" stroke="none"/>
    <ellipse cx="41" cy="89" rx="7" ry="4.2" fill="#f09a4a"/>
    <ellipse cx="59" cy="89" rx="7" ry="4.2" fill="#f09a4a"/>
    <path d="M33 25 L28 4 L51 16 Z" fill="#f09a4a"/>
    <path d="M67 25 L72 4 L49 16 Z" fill="#f09a4a"/>
    <path d="M36 21 L34 10 L44 16 Z" fill="#ff9eb0" stroke="none"/>
    <path d="M64 21 L66 10 L56 16 Z" fill="#ff9eb0" stroke="none"/>
    <circle cx="50" cy="38" r="22" fill="#f09a4a"/>
    <path d="M44 19 v6 M50 17 v7 M56 19 v6" fill="none" stroke="#d97a2a" stroke-width="2.6"/>
    <ellipse cx="50" cy="47" rx="10.5" ry="7.5" fill="#ffd2b0"/>
    <path d="M47 43.5 h6 l-3 4.2 Z" fill="#d95a3a" stroke="none"/>
    <path d="M50 48 q-3.4 4.4 -7 2.4 M50 48 q3.4 4.4 7 2.4" fill="none" stroke-width="1.9"/>
    <path d="M28 42 h-9 M30 48 h-8 M72 42 h9 M70 48 h8" fill="none" stroke-width="1.7"/>
    <ellipse cx="41" cy="36" rx="4.3" ry="5" fill="#fff" stroke="none"/>
    <ellipse cx="59" cy="36" rx="4.3" ry="5" fill="#fff" stroke="none"/>
    <ellipse cx="41.6" cy="36.6" rx="2" ry="2.9" fill="#1d1410" stroke="none"/>
    <ellipse cx="59.6" cy="36.6" rx="2" ry="2.9" fill="#1d1410" stroke="none"/>
    <circle cx="42.4" cy="34.6" r="1" fill="#fff" stroke="none"/>
    <circle cx="60.4" cy="34.6" r="1" fill="#fff" stroke="none"/>
  </svg>`,

  /* 3) الباندا — أبيض بأذنين ووقفتين سوداوين يحتضن ساق بامبو */
  `<svg ${S} ${OUT}>
    <rect x="73" y="28" width="6.5" height="50" rx="3" fill="#58b848" stroke="#2e6e2e"/>
    <path d="M76 36 h0.8 M76 46 h0.8 M76 56 h0.8" stroke="#2e6e2e" stroke-width="2.4"/>
    <ellipse cx="85" cy="24" rx="8" ry="3.6" transform="rotate(-28 85 24)" fill="#7ec850"/>
    <ellipse cx="90" cy="32" rx="7" ry="3" transform="rotate(24 90 32)" fill="#58b848"/>
    <ellipse cx="47" cy="73" rx="21" ry="16" fill="#f6f4f0"/>
    <ellipse cx="30" cy="67" rx="7" ry="12" transform="rotate(16 30 67)" fill="#2b2b30"/>
    <ellipse cx="67" cy="65" rx="7" ry="12" transform="rotate(-22 67 65)" fill="#2b2b30"/>
    <ellipse cx="38" cy="88" rx="8" ry="4.6" fill="#2b2b30"/>
    <ellipse cx="57" cy="88" rx="8" ry="4.6" fill="#2b2b30"/>
    <circle cx="31" cy="19" r="8.5" fill="#2b2b30"/>
    <circle cx="69" cy="19" r="8.5" fill="#2b2b30"/>
    <circle cx="50" cy="38" r="21" fill="#f6f4f0"/>
    <ellipse cx="41" cy="36" rx="7" ry="8.6" transform="rotate(-15 41 36)" fill="#2b2b30" stroke="none"/>
    <ellipse cx="59" cy="36" rx="7" ry="8.6" transform="rotate(15 59 36)" fill="#2b2b30" stroke="none"/>
    <circle cx="42" cy="34.6" r="3" fill="#fff" stroke="none"/>
    <circle cx="58" cy="34.6" r="3" fill="#fff" stroke="none"/>
    <circle cx="42.8" cy="35" r="1.6" fill="#1d1410" stroke="none"/>
    <circle cx="57.2" cy="35" r="1.6" fill="#1d1410" stroke="none"/>
    <ellipse cx="50" cy="45.5" rx="4.8" ry="3.5" fill="#2b2b30" stroke="none"/>
    <path d="M50 49 q-4.4 3.6 -8.4 1.6 M50 49 q4.4 3.6 8.4 1.6" fill="none" stroke-width="1.9"/>
  </svg>`,

  /* 4) الضفدع — أخضر بعينين بارزتين فوق الرأس وفم عريض */
  `<svg ${S} ${OUT}>
    <ellipse cx="23" cy="73" rx="13" ry="11" fill="#58b848"/>
    <ellipse cx="77" cy="73" rx="13" ry="11" fill="#58b848"/>
    <ellipse cx="15" cy="84" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="22" cy="86" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="28" cy="84" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="85" cy="84" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="78" cy="86" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="72" cy="84" rx="4" ry="2.6" fill="#58b848"/>
    <ellipse cx="50" cy="63" rx="26" ry="20" fill="#58b848"/>
    <ellipse cx="50" cy="73" rx="15" ry="9.5" fill="#c8e8a0" stroke="none"/>
    <circle cx="35" cy="27" r="11" fill="#58b848"/>
    <circle cx="65" cy="27" r="11" fill="#58b848"/>
    <circle cx="35" cy="26" r="6.6" fill="#fff"/>
    <circle cx="65" cy="26" r="6.6" fill="#fff"/>
    <circle cx="35.8" cy="26.8" r="3.2" fill="#1d1410" stroke="none"/>
    <circle cx="64.2" cy="26.8" r="3.2" fill="#1d1410" stroke="none"/>
    <circle cx="34" cy="24.6" r="1.2" fill="#fff" stroke="none"/>
    <circle cx="66.6" cy="24.6" r="1.2" fill="#fff" stroke="none"/>
    <path d="M29 45 q21 15 42 0" fill="none" stroke-width="2.6"/>
    <circle cx="45" cy="38" r="1.5" fill="#2e6e2e" stroke="none"/>
    <circle cx="55" cy="38" r="1.5" fill="#2e6e2e" stroke="none"/>
    <ellipse cx="33" cy="81" rx="7" ry="4" fill="#58b848"/>
    <ellipse cx="67" cy="81" rx="7" ry="4" fill="#58b848"/>
  </svg>`,

  /* 5) البطريق — بدلة سوداء وبطن أبيض ومنقار وأرجل برتقالية */
  `<svg ${S} ${OUT}>
    <ellipse cx="26" cy="54" rx="6.5" ry="15" transform="rotate(13 26 54)" fill="#1f2430"/>
    <ellipse cx="74" cy="54" rx="6.5" ry="15" transform="rotate(-13 74 54)" fill="#1f2430"/>
    <ellipse cx="50" cy="57" rx="23" ry="30" fill="#2b3140"/>
    <ellipse cx="50" cy="64" rx="15.5" ry="21" fill="#f4f2ec" stroke="none"/>
    <circle cx="50" cy="27" r="17" fill="#2b3140"/>
    <ellipse cx="50" cy="32" rx="10" ry="7.5" fill="#f4f2ec" stroke="none"/>
    <circle cx="43" cy="23" r="3.6" fill="#fff" stroke="none"/>
    <circle cx="57" cy="23" r="3.6" fill="#fff" stroke="none"/>
    <circle cx="43.8" cy="23.8" r="2" fill="#1d1410" stroke="none"/>
    <circle cx="56.2" cy="23.8" r="2" fill="#1d1410" stroke="none"/>
    <path d="M44 30 h12 l-6 8.5 Z" fill="#f0a832"/>
    <ellipse cx="40" cy="89" rx="9.5" ry="4.4" fill="#f0a832"/>
    <ellipse cx="60" cy="89" rx="9.5" ry="4.4" fill="#f0a832"/>
    <path d="M34 62 q16 -7 32 0" fill="none" stroke="rgba(43,49,64,.35)" stroke-width="2.4"/>
  </svg>`,

  /* 6) الأسد — وجه ذهبي داخل لبدة بنية كثيفة بحواف مسننة */
  `<svg ${S} ${OUT}>
    <g fill="#b06a2a" stroke="#33241a" stroke-width="2.2">
      <circle cx="50" cy="13" r="8"/><circle cx="68" cy="20" r="8"/>
      <circle cx="78" cy="38" r="8"/><circle cx="76" cy="58" r="8"/>
      <circle cx="60" cy="69" r="8"/><circle cx="40" cy="69" r="8"/>
      <circle cx="24" cy="58" r="8"/><circle cx="22" cy="38" r="8"/>
      <circle cx="32" cy="20" r="8"/>
    </g>
    <circle cx="50" cy="42" r="27" fill="#b06a2a"/>
    <circle cx="30" cy="23" r="7" fill="#e0a850"/>
    <circle cx="70" cy="23" r="7" fill="#e0a850"/>
    <circle cx="50" cy="42" r="20" fill="#e0a850"/>
    <ellipse cx="50" cy="50" rx="10.5" ry="7" fill="#f2d8a8"/>
    <path d="M47 45.5 h6 l-3 4 Z" fill="#8a5222" stroke="none"/>
    <path d="M50 50 q-3.4 4 -7 2 M50 50 q3.4 4 7 2" fill="none" stroke-width="1.9"/>
    <circle cx="42" cy="37" r="4.4" fill="#fff" stroke="none"/>
    <circle cx="58" cy="37" r="4.4" fill="#fff" stroke="none"/>
    <circle cx="42.8" cy="37.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="57.2" cy="37.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="43.6" cy="35.8" r="1" fill="#fff" stroke="none"/>
    <circle cx="58" cy="35.8" r="1" fill="#fff" stroke="none"/>
    <ellipse cx="50" cy="80" rx="14" ry="8" fill="#e0a850"/>
    <ellipse cx="40" cy="87" rx="6.5" ry="4" fill="#e0a850"/>
    <ellipse cx="60" cy="87" rx="6.5" ry="4" fill="#e0a850"/>
    <path d="M63 84 q14 4 13 -9" fill="none" stroke="#e0a850" stroke-width="5"/>
    <circle cx="76" cy="74" r="4" fill="#b06a2a"/>
  </svg>`,

  /* 7) الخنزير — وردي بخطم عريض وذيل ملفوف وخدود متوردة */
  `<svg ${S} ${OUT}>
    <path d="M70 76 q11 2 11 -7 q0 -6 -7 -5 q-5 1 -3 6" fill="none" stroke="#e8829c" stroke-width="3.8"/>
    <ellipse cx="50" cy="73" rx="20" ry="15" fill="#f2a0b0"/>
    <path d="M35 24 L30 7 L46 18 Z" fill="#f2a0b0"/>
    <path d="M65 24 L70 7 L54 18 Z" fill="#f2a0b0"/>
    <path d="M37 20 L35 12 L42 17 Z" fill="#d8788e" stroke="none"/>
    <path d="M63 20 L65 12 L58 17 Z" fill="#d8788e" stroke="none"/>
    <circle cx="50" cy="40" r="21" fill="#f2a0b0"/>
    <ellipse cx="31" cy="46" rx="5" ry="3.2" fill="#ff8fb0" opacity=".55" stroke="none"/>
    <ellipse cx="69" cy="46" rx="5" ry="3.2" fill="#ff8fb0" opacity=".55" stroke="none"/>
    <ellipse cx="50" cy="46" rx="11" ry="8" fill="#e8829c"/>
    <ellipse cx="45.5" cy="46" rx="2.5" ry="3.4" fill="#a84a64" stroke="none"/>
    <ellipse cx="54.5" cy="46" rx="2.5" ry="3.4" fill="#a84a64" stroke="none"/>
    <circle cx="39" cy="34" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="61" cy="34" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="39.8" cy="34.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="60.2" cy="34.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="40.6" cy="33" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="61" cy="33" r="0.9" fill="#fff" stroke="none"/>
    <path d="M45 57 q5 3 10 0" fill="none" stroke-width="1.9"/>
    <ellipse cx="40" cy="87" rx="7" ry="4.2" fill="#f2a0b0"/>
    <ellipse cx="60" cy="87" rx="7" ry="4.2" fill="#f2a0b0"/>
  </svg>`,

  /* 8) الفيل — رمادي بأذنين ضخمتين وخرطوم معلق وأنيابان */
  `<svg ${S} ${OUT}>
    <path d="M26 76 q-8 4 -7 12" fill="none" stroke="#9aa7b5" stroke-width="3.6"/>
    <ellipse cx="20" cy="38" rx="16" ry="18" fill="#9aa7b5"/>
    <ellipse cx="80" cy="38" rx="16" ry="18" fill="#9aa7b5"/>
    <ellipse cx="20" cy="38" rx="10.5" ry="12.5" fill="#7e8b99" stroke="none"/>
    <ellipse cx="80" cy="38" rx="10.5" ry="12.5" fill="#7e8b99" stroke="none"/>
    <ellipse cx="50" cy="75" rx="19" ry="12" fill="#9aa7b5"/>
    <rect x="36" y="80" width="9" height="11" rx="4" fill="#9aa7b5"/>
    <rect x="55" y="80" width="9" height="11" rx="4" fill="#9aa7b5"/>
    <circle cx="50" cy="40" r="20" fill="#9aa7b5"/>
    <path d="M50 44 q-2 14 5 21 q7 6 10 -2" fill="none" stroke="#9aa7b5" stroke-width="11"/>
    <path d="M50 44 q-2 14 5 21 q7 6 10 -2" fill="none" stroke="#33241a" stroke-width="2.2" stroke-dasharray="0.1 12" stroke-dashoffset="1"/>
    <path d="M47 52 h-5 M46 59 h-5" fill="none" stroke="#7e8b99" stroke-width="1.8"/>
    <path d="M39 50 q-5 6 1 9" fill="none" stroke="#fff" stroke-width="4"/>
    <path d="M61 50 q5 6 -1 9" fill="none" stroke="#fff" stroke-width="4"/>
    <circle cx="40" cy="33" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="60" cy="33" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="40.8" cy="33.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="59.2" cy="33.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="41.6" cy="32" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="60" cy="32" r="0.9" fill="#fff" stroke="none"/>
  </svg>`,

  /* 9) الفراشة — أجنحة ملوّنة مفرودة بنقاط ذهبية وجسم نحيل */
  `<svg ${S} ${OUT}>
    <ellipse cx="28" cy="36" rx="19" ry="15" transform="rotate(-22 28 36)" fill="#a86bff"/>
    <ellipse cx="72" cy="36" rx="19" ry="15" transform="rotate(22 72 36)" fill="#a86bff"/>
    <ellipse cx="32" cy="63" rx="14" ry="12" transform="rotate(15 32 63)" fill="#ff4d9d"/>
    <ellipse cx="68" cy="63" rx="14" ry="12" transform="rotate(-15 68 63)" fill="#ff4d9d"/>
    <circle cx="25" cy="32" r="4.4" fill="#ffe37a" stroke="none"/>
    <circle cx="75" cy="32" r="4.4" fill="#ffe37a" stroke="none"/>
    <circle cx="33" cy="66" r="3.2" fill="#fff" opacity=".8" stroke="none"/>
    <circle cx="67" cy="66" r="3.2" fill="#fff" opacity=".8" stroke="none"/>
    <ellipse cx="50" cy="53" rx="6.5" ry="16.5" fill="#2b2b30"/>
    <circle cx="50" cy="30" r="8.5" fill="#2b2b30"/>
    <circle cx="47" cy="29" r="2.7" fill="#fff" stroke="none"/>
    <circle cx="53" cy="29" r="2.7" fill="#fff" stroke="none"/>
    <circle cx="47.8" cy="29.4" r="1.5" fill="#1d1410" stroke="none"/>
    <circle cx="52.2" cy="29.4" r="1.5" fill="#1d1410" stroke="none"/>
    <path d="M47 34.5 q3 2.4 6 0" fill="none" stroke="#fff" stroke-width="1.4"/>
    <path d="M45 22 q-5 -8 -11 -9 M55 22 q5 -8 11 -9" fill="none" stroke="#2b2b30" stroke-width="2"/>
    <circle cx="33" cy="12.5" r="2.5" fill="#ffe37a"/>
    <circle cx="67" cy="12.5" r="2.5" fill="#ffe37a"/>
  </svg>`,

  /* 10) الزرافة — صفرة برقبة طويلة وقرون صغيرة وبقع بنية */
  `<svg ${S} ${OUT}>
    <path d="M58 33 q4 16 2 30" fill="none" stroke="#f0c060" stroke-width="13"/>
    <path d="M61 34 q3 15 1 28" fill="none" stroke="#b07a28" stroke-width="2.4"/>
    <path d="M27 72 q-8 3 -7 13" fill="none" stroke="#f0c060" stroke-width="3"/>
    <circle cx="20" cy="86" r="2.6" fill="#b07a28" stroke="none"/>
    <ellipse cx="45" cy="74" rx="18" ry="12" fill="#f0c060"/>
    <ellipse cx="40" cy="70" rx="4" ry="3.4" fill="#b07a28" stroke="none"/>
    <ellipse cx="52" cy="76" rx="3.6" ry="3" fill="#b07a28" stroke="none"/>
    <ellipse cx="36" cy="79" rx="3.2" ry="2.6" fill="#b07a28" stroke="none"/>
    <rect x="36" y="83" width="7" height="10" rx="3" fill="#f0c060"/>
    <rect x="50" y="83" width="7" height="10" rx="3" fill="#f0c060"/>
    <rect x="36" y="90" width="7" height="3.6" rx="1.6" fill="#8a5a28" stroke="none"/>
    <rect x="50" y="90" width="7" height="3.6" rx="1.6" fill="#8a5a28" stroke="none"/>
    <ellipse cx="58" cy="44" rx="3.4" ry="3" fill="#b07a28" stroke="none"/>
    <ellipse cx="59" cy="55" rx="3" ry="2.6" fill="#b07a28" stroke="none"/>
    <circle cx="60" cy="25" r="11" fill="#f0c060"/>
    <path d="M55 15 v-6 M65 15 v-6" fill="none" stroke="#b07a28" stroke-width="2.6"/>
    <circle cx="55" cy="7.5" r="2.4" fill="#b07a28"/>
    <circle cx="65" cy="7.5" r="2.4" fill="#b07a28"/>
    <ellipse cx="49" cy="19" rx="4.6" ry="3" transform="rotate(-28 49 19)" fill="#f0c060"/>
    <ellipse cx="71" cy="19" rx="4.6" ry="3" transform="rotate(28 71 19)" fill="#f0c060"/>
    <ellipse cx="62" cy="30" rx="6.5" ry="4.5" fill="#ffe0a0"/>
    <circle cx="60" cy="29" r="1.3" fill="#8a5a28" stroke="none"/>
    <circle cx="65" cy="29" r="1.3" fill="#8a5a28" stroke="none"/>
    <circle cx="56" cy="22" r="2.8" fill="#fff" stroke="none"/>
    <circle cx="56.6" cy="22.4" r="1.6" fill="#1d1410" stroke="none"/>
    <path d="M60 36 q4 2 7 -0.4" fill="none" stroke-width="1.6"/>
  </svg>`,

  /* 11) الأخطبوط — قبة بنفسجية ومجسات ملتوية بنقاط ماصّة */
  `<svg ${S} ${OUT}>
    <path d="M26 68 q-9 13 3 18 q10 3 10 -6" fill="none" stroke="#a86bff" stroke-width="7.5"/>
    <path d="M41 74 q-2 15 11 15 q10 0 8 -10" fill="none" stroke="#8a5ad8" stroke-width="7.5"/>
    <path d="M62 73 q4 14 15 11 q9 -3 4 -13" fill="none" stroke="#a86bff" stroke-width="7.5"/>
    <path d="M78 66 q11 9 16 3" fill="none" stroke="#8a5ad8" stroke-width="7"/>
    <ellipse cx="50" cy="42" rx="26" ry="24" fill="#a86bff"/>
    <circle cx="35" cy="19" r="2.6" fill="#d8c2ff" stroke="none"/>
    <circle cx="50" cy="15" r="2.6" fill="#d8c2ff" stroke="none"/>
    <circle cx="65" cy="19" r="2.6" fill="#d8c2ff" stroke="none"/>
    <circle cx="40" cy="42" r="6.8" fill="#fff"/>
    <circle cx="60" cy="42" r="6.8" fill="#fff"/>
    <circle cx="41" cy="43" r="3.4" fill="#1d1410" stroke="none"/>
    <circle cx="59" cy="43" r="3.4" fill="#1d1410" stroke="none"/>
    <circle cx="42.2" cy="41.4" r="1.2" fill="#fff" stroke="none"/>
    <circle cx="60.2" cy="41.4" r="1.2" fill="#fff" stroke="none"/>
    <path d="M44 55 q6 4.4 12 0" fill="none" stroke-width="2"/>
    <ellipse cx="33" cy="51" rx="4" ry="2.6" fill="#c69aff" opacity=".6" stroke="none"/>
    <ellipse cx="67" cy="51" rx="4" ry="2.6" fill="#c69aff" opacity=".6" stroke="none"/>
    <circle cx="31" cy="79" r="1.8" fill="#d8c2ff" stroke="none"/>
    <circle cx="47" cy="86" r="1.8" fill="#d8c2ff" stroke="none"/>
    <circle cx="70" cy="80" r="1.8" fill="#d8c2ff" stroke="none"/>
  </svg>`,

  /* 12) النحلة — جسم مخطط بأجنحة شفافة وإبرة صغيرة */
  `<svg ${S} ${OUT}>
    <defs><clipPath id="aniBee"><ellipse cx="50" cy="61" rx="16.5" ry="18"/></clipPath></defs>
    <ellipse cx="35" cy="21" rx="13" ry="8" transform="rotate(-27 35 21)" fill="#d8ecff" fill-opacity=".88"/>
    <ellipse cx="65" cy="21" rx="13" ry="8" transform="rotate(27 65 21)" fill="#d8ecff" fill-opacity=".88"/>
    <ellipse cx="50" cy="61" rx="16.5" ry="18" fill="#ffd23f"/>
    <g clip-path="url(#aniBee)" stroke="none">
      <rect x="31" y="52" width="38" height="6.5" fill="#2b2b30"/>
      <rect x="31" y="62" width="38" height="6.5" fill="#2b2b30"/>
      <rect x="31" y="72" width="38" height="6.5" fill="#2b2b30"/>
    </g>
    <ellipse cx="50" cy="61" rx="16.5" ry="18" fill="none"/>
    <path d="M50 79 l4.4 9 h-8.8 Z" fill="#2b2b30"/>
    <circle cx="50" cy="37" r="14.5" fill="#ffd23f"/>
    <path d="M45 23.5 q-3 -8 -8 -9 M55 23.5 q3 -8 8 -9" fill="none" stroke="#2b2b30" stroke-width="2.2"/>
    <circle cx="36" cy="13.5" r="2.4" fill="#2b2b30" stroke="none"/>
    <circle cx="64" cy="13.5" r="2.4" fill="#2b2b30" stroke="none"/>
    <circle cx="44" cy="36" r="4.6" fill="#fff" stroke="none"/>
    <circle cx="56" cy="36" r="4.6" fill="#fff" stroke="none"/>
    <circle cx="44.8" cy="36.8" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="55.2" cy="36.8" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="45.6" cy="34.8" r="1" fill="#fff" stroke="none"/>
    <circle cx="56" cy="34.8" r="1" fill="#fff" stroke="none"/>
    <path d="M46 45 q4 3 8 0" fill="none" stroke-width="1.9"/>
    <path d="M33 58 q-6 2 -7 7 M67 58 q6 2 7 7" fill="none" stroke="#2b2b30" stroke-width="2.4"/>
  </svg>`,

  /* 13) الفأر — رمادي بأذنين ضخمتين وذيل طويل رقيق */
  `<svg ${S} ${OUT}>
    <path d="M70 70 q23 9 19 -13 q-2 -11 -12 -9" fill="none" stroke="#b0b8c4" stroke-width="4.4"/>
    <ellipse cx="50" cy="72" rx="20" ry="15" fill="#b0b8c4"/>
    <ellipse cx="50" cy="77" rx="12" ry="8" fill="#e4e9f0" stroke="none"/>
    <ellipse cx="40" cy="87" rx="6.5" ry="3.8" fill="#b0b8c4"/>
    <ellipse cx="60" cy="87" rx="6.5" ry="3.8" fill="#b0b8c4"/>
    <circle cx="27" cy="21" r="13.5" fill="#b0b8c4"/>
    <circle cx="73" cy="21" r="13.5" fill="#b0b8c4"/>
    <circle cx="27" cy="21" r="8.5" fill="#f2b8c0" stroke="none"/>
    <circle cx="73" cy="21" r="8.5" fill="#f2b8c0" stroke="none"/>
    <circle cx="50" cy="40" r="20" fill="#b0b8c4"/>
    <ellipse cx="50" cy="48" rx="11" ry="8" fill="#e4e9f0"/>
    <circle cx="50" cy="44" r="2.9" fill="#e07a90" stroke="none"/>
    <path d="M50 47 q-3.4 4 -7 2 M50 47 q3.4 4 7 2" fill="none" stroke-width="1.7"/>
    <path d="M37 50 h-11 M39 55 h-10 M63 50 h11 M61 55 h10" fill="none" stroke-width="1.4"/>
    <circle cx="41" cy="37" r="4" fill="#fff" stroke="none"/>
    <circle cx="59" cy="37" r="4" fill="#fff" stroke="none"/>
    <circle cx="41.8" cy="37.6" r="2.2" fill="#1d1410" stroke="none"/>
    <circle cx="58.2" cy="37.6" r="2.2" fill="#1d1410" stroke="none"/>
    <circle cx="42.6" cy="36" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="59" cy="36" r="0.9" fill="#fff" stroke="none"/>
  </svg>`,

  /* 14) الأرنب — أبيض بأذنين طويلتين وثنيات خدود وذيل قطني */
  `<svg ${S} ${OUT}>
    <rect x="31" y="2" width="14" height="42" rx="7" transform="rotate(-8 38 23)" fill="#f2f2f2"/>
    <rect x="55" y="2" width="14" height="42" rx="7" transform="rotate(8 62 23)" fill="#f2f2f2"/>
    <rect x="34.5" y="7" width="7" height="30" rx="3.5" transform="rotate(-8 38 22)" fill="#ffccd6" stroke="none"/>
    <rect x="58.5" y="7" width="7" height="30" rx="3.5" transform="rotate(8 62 22)" fill="#ffccd6" stroke="none"/>
    <circle cx="70" cy="77" r="8" fill="#fff"/>
    <ellipse cx="50" cy="73" rx="19" ry="16" fill="#f2f2f2"/>
    <ellipse cx="50" cy="78" rx="11" ry="8.5" fill="#fff" stroke="none"/>
    <circle cx="50" cy="40" r="19" fill="#f2f2f2"/>
    <circle cx="36" cy="46" r="7" fill="#f2f2f2"/>
    <circle cx="64" cy="46" r="7" fill="#f2f2f2"/>
    <path d="M47 46 h6 l-3 4.6 Z" fill="#f2b8c0" stroke="none"/>
    <path d="M50 50.6 q-3.4 4 -7 2.2 M50 50.6 q3.4 4 7 2.2" fill="none" stroke-width="1.8"/>
    <rect x="45.6" y="52.5" width="4.2" height="7" rx="1.6" fill="#fff"/>
    <rect x="50.2" y="52.5" width="4.2" height="7" rx="1.6" fill="#fff"/>
    <circle cx="41" cy="38" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="59" cy="38" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="41.8" cy="38.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="58.2" cy="38.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="42.6" cy="37" r="1" fill="#fff" stroke="none"/>
    <circle cx="59" cy="37" r="1" fill="#fff" stroke="none"/>
    <ellipse cx="40" cy="87" rx="8" ry="4.4" fill="#fff"/>
    <ellipse cx="60" cy="87" rx="8" ry="4.4" fill="#fff"/>
  </svg>`,

  /* 15) النمر — جسم جانبي كامل بخطوط سوداء عريضة وذيل بحلقات */
  `<svg ${S} ${OUT}>
    <path d="M79 60 q17 -3 13 -20" fill="none" stroke="#f09040" stroke-width="6.5"/>
    <path d="M91 44 l6 -1 M88 50 l5 3" fill="none" stroke="#33241a" stroke-width="3"/>
    <ellipse cx="56" cy="58" rx="24" ry="15" fill="#f09040"/>
    <path d="M52 45 l5 9 -5 9 M63 43 l5 10 -5 10 M73 47 l4 8 -4 8" fill="none" stroke="#2b2016" stroke-width="3.4"/>
    <ellipse cx="56" cy="66" rx="15" ry="6.5" fill="#ffe4c2" stroke="none"/>
    <rect x="42" y="70" width="7.5" height="17" rx="3.5" fill="#f09040"/>
    <rect x="52" y="71" width="7.5" height="16" rx="3.5" fill="#e8823a"/>
    <rect x="62" y="70" width="7.5" height="17" rx="3.5" fill="#f09040"/>
    <rect x="71" y="71" width="7.5" height="16" rx="3.5" fill="#e8823a"/>
    <circle cx="26" cy="39" r="15.5" fill="#f09040"/>
    <circle cx="17" cy="27" r="6" fill="#f09040"/>
    <circle cx="34" cy="27" r="6" fill="#f09040"/>
    <path d="M16 28 q1 4 -1 6 M12 36 l-5 -1 M14 42 l-6 2" fill="none" stroke="#2b2016" stroke-width="2.4"/>
    <ellipse cx="20" cy="44" rx="8.5" ry="6" fill="#ffe4c2"/>
    <path d="M17 41 h6 l-3 3.4 Z" fill="#33241a" stroke="none"/>
    <path d="M20 45 q0 4 -4 4.4 M20 45 q0 4 4 4.4" fill="none" stroke-width="1.7"/>
    <circle cx="21" cy="35" r="3.4" fill="#fff" stroke="none"/>
    <circle cx="31" cy="35" r="3.4" fill="#fff" stroke="none"/>
    <circle cx="21.6" cy="35.6" r="1.9" fill="#1d1410" stroke="none"/>
    <circle cx="30.4" cy="35.6" r="1.9" fill="#1d1410" stroke="none"/>
  </svg>`,

  /* 16) الدب — بني ممتلئ بخطم فاتح وأنف كبير */
  `<svg ${S} ${OUT}>
    <ellipse cx="50" cy="73" rx="21" ry="16" fill="#8a5a3a"/>
    <ellipse cx="50" cy="78" rx="13" ry="9.5" fill="#c99b72" stroke="none"/>
    <ellipse cx="29" cy="70" rx="7" ry="10" transform="rotate(14 29 70)" fill="#8a5a3a"/>
    <ellipse cx="71" cy="70" rx="7" ry="10" transform="rotate(-14 71 70)" fill="#8a5a3a"/>
    <circle cx="32" cy="19" r="8.5" fill="#8a5a3a"/>
    <circle cx="68" cy="19" r="8.5" fill="#8a5a3a"/>
    <circle cx="32" cy="19" r="4.5" fill="#c99b72" stroke="none"/>
    <circle cx="68" cy="19" r="4.5" fill="#c99b72" stroke="none"/>
    <circle cx="50" cy="38" r="21" fill="#8a5a3a"/>
    <ellipse cx="50" cy="46" rx="12" ry="9" fill="#c99b72"/>
    <ellipse cx="50" cy="42" rx="5.2" ry="4" fill="#3a2414" stroke="none"/>
    <path d="M50 46 q-4 4.4 -8.4 2.4 M50 46 q4 4.4 8.4 2.4" fill="none" stroke-width="1.9"/>
    <circle cx="40" cy="33" r="4.5" fill="#fff" stroke="none"/>
    <circle cx="60" cy="33" r="4.5" fill="#fff" stroke="none"/>
    <circle cx="40.8" cy="33.6" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="59.2" cy="33.6" r="2.5" fill="#1d1410" stroke="none"/>
    <circle cx="41.6" cy="32" r="1" fill="#fff" stroke="none"/>
    <circle cx="60" cy="32" r="1" fill="#fff" stroke="none"/>
    <ellipse cx="37" cy="88" rx="7.5" ry="4.2" fill="#8a5a3a"/>
    <ellipse cx="63" cy="88" rx="7.5" ry="4.2" fill="#8a5a3a"/>
  </svg>`,

  /* 17) البقرة — بيضاء ببقع سوداء وخرطوم وردي وقرون صغيرة */
  `<svg ${S} ${OUT}>
    <path d="M77 56 q9 10 5 19" fill="none" stroke="#eae6dc" stroke-width="4"/>
    <circle cx="82" cy="76" r="3" fill="#3a3a42" stroke="none"/>
    <ellipse cx="54" cy="58" rx="23" ry="16" fill="#f2f0ea"/>
    <ellipse cx="62" cy="50" rx="9.5" ry="7.5" fill="#3a3a42" stroke="none"/>
    <ellipse cx="47" cy="63" rx="7.5" ry="5.5" fill="#3a3a42" stroke="none"/>
    <rect x="40" y="70" width="8" height="18" rx="3.5" fill="#f2f0ea"/>
    <rect x="50" y="71" width="8" height="17" rx="3.5" fill="#f2f0ea"/>
    <rect x="63" y="70" width="8" height="18" rx="3.5" fill="#f2f0ea"/>
    <rect x="73" y="71" width="8" height="17" rx="3.5" fill="#f2f0ea"/>
    <rect x="40" y="85" width="8" height="4" rx="1.8" fill="#3a3a42" stroke="none"/>
    <rect x="63" y="85" width="8" height="4" rx="1.8" fill="#3a3a42" stroke="none"/>
    <path d="M13 27 q-5 -7 1 -9 M33 27 q5 -7 -1 -9" fill="none" stroke="#e8c868" stroke-width="3.4"/>
    <circle cx="23" cy="38" r="14" fill="#f2f0ea"/>
    <ellipse cx="18" cy="32" rx="7" ry="6" fill="#3a3a42" stroke="none"/>
    <ellipse cx="10" cy="31" rx="4.6" ry="3.4" transform="rotate(-24 10 31)" fill="#eae6dc"/>
    <ellipse cx="36" cy="31" rx="4.6" ry="3.4" transform="rotate(24 36 31)" fill="#eae6dc"/>
    <ellipse cx="23" cy="46" rx="10" ry="6.5" fill="#f2b8c0"/>
    <circle cx="19.5" cy="46" r="1.9" fill="#b06a80" stroke="none"/>
    <circle cx="26.5" cy="46" r="1.9" fill="#b06a80" stroke="none"/>
    <circle cx="19" cy="37" r="3.2" fill="#fff" stroke="none"/>
    <circle cx="28" cy="37" r="3.2" fill="#fff" stroke="none"/>
    <circle cx="19.6" cy="37.4" r="1.8" fill="#1d1410" stroke="none"/>
    <circle cx="27.4" cy="37.4" r="1.8" fill="#1d1410" stroke="none"/>
  </svg>`,

  /* 18) القرد — بني بقناع وجه فاتح وذيل طويل ملتف بخاتم */
  `<svg ${S} ${OUT}>
    <path d="M69 74 q21 6 19 -15 q-1 -11 -12 -9 q-7 2 -5 8" fill="none" stroke="#8a6242" stroke-width="5.5"/>
    <circle cx="71" cy="50" r="3.2" fill="#8a6242" stroke="none"/>
    <ellipse cx="50" cy="72" rx="18" ry="15" fill="#8a6242"/>
    <ellipse cx="50" cy="76" rx="10" ry="8" fill="#d8b88e" stroke="none"/>
    <circle cx="27" cy="37" r="8.5" fill="#8a6242"/>
    <circle cx="73" cy="37" r="8.5" fill="#8a6242"/>
    <circle cx="27" cy="37" r="4.6" fill="#d8b88e" stroke="none"/>
    <circle cx="73" cy="37" r="4.6" fill="#d8b88e" stroke="none"/>
    <circle cx="50" cy="38" r="20" fill="#8a6242"/>
    <path d="M50 18 q8 0 12 8 q4 9 -3 13 h-18 q-7 -4 -3 -13 q4 -8 12 -8" fill="#d8b88e"/>
    <ellipse cx="50" cy="47" rx="8.5" ry="5.5" fill="#d8b88e"/>
    <circle cx="43" cy="37" r="4.2" fill="#fff" stroke="none"/>
    <circle cx="57" cy="37" r="4.2" fill="#fff" stroke="none"/>
    <circle cx="43.8" cy="37.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="56.2" cy="37.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="44.6" cy="36" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="57" cy="36" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="46.5" cy="45" r="1.5" fill="#6a4a2e" stroke="none"/>
    <circle cx="53.5" cy="45" r="1.5" fill="#6a4a2e" stroke="none"/>
    <path d="M46 50 q4 3.4 8 0" fill="none" stroke-width="1.9"/>
    <ellipse cx="38" cy="84" rx="10" ry="4.6" fill="#8a6242"/>
    <ellipse cx="62" cy="84" rx="10" ry="4.6" fill="#8a6242"/>
  </svg>`,

  /* 19) البومة — على غصن بعينين قرصيتين ضخمتين ورديّة صدر */
  `<svg ${S} ${OUT}>
    <path d="M31 27 L26 11 L42 20 Z" fill="#6a4a2e"/>
    <path d="M69 27 L74 11 L58 20 Z" fill="#6a4a2e"/>
    <ellipse cx="50" cy="54" rx="23" ry="26" fill="#8a6242"/>
    <ellipse cx="28" cy="56" rx="7" ry="14" transform="rotate(10 28 56)" fill="#6a4a2e"/>
    <ellipse cx="72" cy="56" rx="7" ry="14" transform="rotate(-10 72 56)" fill="#6a4a2e"/>
    <path d="M33 57 q8.5 7 17 0 M50 57 q8.5 7 17 0" fill="none" stroke="#a87850" stroke-width="2.4"/>
    <path d="M38 68 q6 5.5 12 0 M50 68 q6 5.5 12 0" fill="none" stroke="#a87850" stroke-width="2.4"/>
    <circle cx="38" cy="41" r="13" fill="#e8dcc8"/>
    <circle cx="62" cy="41" r="13" fill="#e8dcc8"/>
    <circle cx="38" cy="41" r="6.2" fill="#1d1410" stroke="none"/>
    <circle cx="62" cy="41" r="6.2" fill="#1d1410" stroke="none"/>
    <circle cx="40" cy="39" r="2.2" fill="#fff" stroke="none"/>
    <circle cx="64" cy="39" r="2.2" fill="#fff" stroke="none"/>
    <path d="M27 30 q10 -5 21 -1 M73 30 q-10 -5 -21 -1" fill="none" stroke="#4a3018" stroke-width="2.6"/>
    <path d="M46 51 h8 l-4 7.5 Z" fill="#f0a832"/>
    <path d="M14 88 q36 7 72 0" fill="none" stroke="#6a4a2e" stroke-width="5.5"/>
    <path d="M42 80 v6 M42 86 l-5 3 M42 86 l5 3 M58 80 v6 M58 86 l-5 3 M58 86 l5 3" fill="none" stroke="#f0a832" stroke-width="2.8"/>
  </svg>`,

  /* 20) السلحفاة — قوقعة خضراء بنمط سداسي ورأس بارز وزعانف */
  `<svg ${S} ${OUT}>
    <path d="M18 67 q0 -33 32 -33 q32 0 32 33 Z" fill="#4a9e4a"/>
    <circle cx="36" cy="46" r="8" fill="#2e6e2e" stroke="none"/>
    <circle cx="64" cy="46" r="8" fill="#2e6e2e" stroke="none"/>
    <circle cx="50" cy="38" r="6" fill="#2e6e2e" stroke="none"/>
    <circle cx="27" cy="56" r="5.5" fill="#2e6e2e" stroke="none"/>
    <circle cx="73" cy="56" r="5.5" fill="#2e6e2e" stroke="none"/>
    <path d="M18 67 h64" fill="none" stroke-width="2.2"/>
    <rect x="13" y="66" width="74" height="8" rx="4" fill="#3a7a3a"/>
    <ellipse cx="26" cy="79" rx="9.5" ry="6" fill="#7ec850"/>
    <ellipse cx="74" cy="79" rx="9.5" ry="6" fill="#7ec850"/>
    <path d="M20 82 l4 2 M26 83 l4 2 M68 83 l4 2 M74 82 l4 2" fill="none" stroke="#4a9e4a" stroke-width="1.8"/>
    <circle cx="50" cy="80" r="11" fill="#7ec850"/>
    <circle cx="46" cy="78" r="3.6" fill="#fff" stroke="none"/>
    <circle cx="54" cy="78" r="3.6" fill="#fff" stroke="none"/>
    <circle cx="46.6" cy="78.6" r="2" fill="#1d1410" stroke="none"/>
    <circle cx="53.4" cy="78.6" r="2" fill="#1d1410" stroke="none"/>
    <path d="M46 85 q4 2.6 8 0" fill="none" stroke-width="1.7"/>
  </svg>`,

  /* 21) الدلفين — أزرق يقفز بزعنفة ظهرية وبطن فاتح ورذاذ ماء */
  `<svg ${S} ${OUT}>
    <path d="M14 46 q-6 -6 -10 -4 q3 5 4 9 q-6 2 -8 7 q7 3 14 -3 Z" fill="#6aa8c8"/>
    <ellipse cx="50" cy="52" rx="34" ry="16" transform="rotate(-9 50 52)" fill="#6aa8c8"/>
    <path d="M46 33 q2 -13 15 -13 q-4 9 -4 15 Z" fill="#4a86a8"/>
    <ellipse cx="52" cy="59" rx="22" ry="6.5" transform="rotate(-9 52 59)" fill="#b8d8e8" stroke="none"/>
    <ellipse cx="58" cy="63" rx="10" ry="4.6" transform="rotate(24 58 63)" fill="#4a86a8"/>
    <path d="M80 47 q9 2 10 7 q-8 3 -14 -1 Z" fill="#6aa8c8"/>
    <circle cx="73" cy="44" r="3.4" fill="#1d1410" stroke="none"/>
    <circle cx="74" cy="43" r="1.1" fill="#fff" stroke="none"/>
    <path d="M83 52 q5 3.4 10 1.4" fill="none" stroke-width="2"/>
    <circle cx="24" cy="76" r="3" fill="#3fd8ff" opacity=".65" stroke="none"/>
    <circle cx="33" cy="82" r="2.3" fill="#3fd8ff" opacity=".55" stroke="none"/>
    <circle cx="68" cy="79" r="2.7" fill="#3fd8ff" opacity=".6" stroke="none"/>
    <circle cx="60" cy="84" r="2" fill="#3fd8ff" opacity=".5" stroke="none"/>
  </svg>`,

  /* 22) الكوالا — فضي بأذنين منفوشتين ضخمتين وأنف كبير */
  `<svg ${S} ${OUT}>
    <circle cx="25" cy="23" r="14.5" fill="#9aa7b5"/>
    <circle cx="75" cy="23" r="14.5" fill="#9aa7b5"/>
    <circle cx="25" cy="23" r="9" fill="#e8eef4" stroke="none"/>
    <circle cx="75" cy="23" r="9" fill="#e8eef4" stroke="none"/>
    <ellipse cx="50" cy="74" rx="19" ry="15" fill="#9aa7b5"/>
    <ellipse cx="38" cy="87" rx="7" ry="4.2" fill="#9aa7b5"/>
    <ellipse cx="62" cy="87" rx="7" ry="4.2" fill="#9aa7b5"/>
    <circle cx="50" cy="38" r="21" fill="#9aa7b5"/>
    <ellipse cx="50" cy="44" rx="7.5" ry="9.5" fill="#2b3140" stroke="none"/>
    <circle cx="39" cy="33" r="4.2" fill="#fff" stroke="none"/>
    <circle cx="61" cy="33" r="4.2" fill="#fff" stroke="none"/>
    <circle cx="39.8" cy="33.6" r="2.3" fill="#1d1410" stroke="none"/>
    <circle cx="60.2" cy="33.6" r="2.3" fill="#1d1410" stroke="none"/>
    <path d="M35.5 28.5 q3.5 -3 7 -1 M64.5 28.5 q-3.5 -3 -7 -1" fill="none" stroke="#6a7686" stroke-width="2.2"/>
    <path d="M44 58 q6 4 12 0" fill="none" stroke-width="1.9"/>
  </svg>`,

  /* 23) الثعلب — برتقالي بأذنين مدببتين وخدود بيضاء وذيل بطرف أبيض */
  `<svg ${S} ${OUT}>
    <path d="M71 68 q21 -2 17 -24" fill="none" stroke="#e8722e" stroke-width="13"/>
    <circle cx="88" cy="42" r="7" fill="#fff"/>
    <ellipse cx="50" cy="74" rx="18" ry="14" fill="#e8722e"/>
    <ellipse cx="50" cy="79" rx="9" ry="7" fill="#fff" stroke="none"/>
    <path d="M31 27 L25 3 L49 18 Z" fill="#e8722e"/>
    <path d="M69 27 L75 3 L51 18 Z" fill="#e8722e"/>
    <path d="M28 12 L25 3 L33 7 Z" fill="#33241a" stroke="none"/>
    <path d="M72 12 L75 3 L67 7 Z" fill="#33241a" stroke="none"/>
    <path d="M34 22 L31 9 L44 17 Z" fill="#ffe0c2" stroke="none"/>
    <path d="M66 22 L69 9 L56 17 Z" fill="#ffe0c2" stroke="none"/>
    <circle cx="50" cy="40" r="20" fill="#e8722e"/>
    <ellipse cx="36" cy="47" rx="8.5" ry="6.5" fill="#fff" stroke="none"/>
    <ellipse cx="64" cy="47" rx="8.5" ry="6.5" fill="#fff" stroke="none"/>
    <ellipse cx="50" cy="49" rx="9" ry="6.5" fill="#fff"/>
    <path d="M47.5 45.5 h5 l-2.5 3.6 Z" fill="#33241a" stroke="none"/>
    <path d="M50 49.5 q-3 3.6 -6.4 2 M50 49.5 q3 3.6 6.4 2" fill="none" stroke-width="1.8"/>
    <circle cx="40" cy="36" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="60" cy="36" r="4.3" fill="#fff" stroke="none"/>
    <circle cx="40.8" cy="36.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="59.2" cy="36.6" r="2.4" fill="#1d1410" stroke="none"/>
    <circle cx="41.6" cy="35" r="1" fill="#fff" stroke="none"/>
    <circle cx="60" cy="35" r="1" fill="#fff" stroke="none"/>
    <ellipse cx="40" cy="87" rx="7" ry="4.2" fill="#e8722e"/>
    <ellipse cx="60" cy="87" rx="7" ry="4.2" fill="#e8722e"/>
  </svg>`,

  /* 24) الدجاجة — بيضاء بعُرف أحمر ومنقار ودلاية وأرجل برتقالية */
  `<svg ${S} ${OUT}>
    <path d="M67 55 q13 -8 11 -19 M70 62 q15 -6 15 -16" fill="none" stroke="#e2ddd0" stroke-width="5"/>
    <ellipse cx="50" cy="65" rx="21" ry="19" fill="#f4f2ec"/>
    <ellipse cx="40" cy="62" rx="9" ry="6.5" transform="rotate(-14 40 62)" fill="#e2ddd0"/>
    <circle cx="44" cy="17" r="3.6" fill="#d83a3a"/>
    <circle cx="50" cy="15" r="3.8" fill="#d83a3a"/>
    <circle cx="56" cy="17" r="3.6" fill="#d83a3a"/>
    <circle cx="50" cy="34" r="14.5" fill="#f4f2ec"/>
    <path d="M44.5 31.5 h11 l-5.5 7.5 Z" fill="#f0a832"/>
    <path d="M45 31.5 h10" fill="none" stroke="#c88218" stroke-width="1.6"/>
    <ellipse cx="50" cy="42.5" rx="3" ry="4.2" fill="#d83a3a"/>
    <circle cx="43" cy="30" r="3.7" fill="#fff" stroke="none"/>
    <circle cx="57" cy="30" r="3.7" fill="#fff" stroke="none"/>
    <circle cx="43.6" cy="30.6" r="2" fill="#1d1410" stroke="none"/>
    <circle cx="56.4" cy="30.6" r="2" fill="#1d1410" stroke="none"/>
    <circle cx="44.3" cy="29.2" r="0.9" fill="#fff" stroke="none"/>
    <circle cx="57.1" cy="29.2" r="0.9" fill="#fff" stroke="none"/>
    <path d="M44 84 v8 M44 92 l-5.5 2.5 M44 92 l5.5 2.5 M56 84 v8 M56 92 l-5.5 2.5 M56 92 l5.5 2.5" fill="none" stroke="#f0a832" stroke-width="3.2"/>
    <path d="M42 92 q8 4 16 0" fill="none" stroke="#e0e0d6" stroke-width="0"/>
  </svg>`,
];
