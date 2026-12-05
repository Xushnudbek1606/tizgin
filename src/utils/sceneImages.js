// Generates crisp, offline-proof SVG Data URI photos for "Oldin" (Before) and "Keyin" (After)
export function getSceneImage(category = 'water', stage = 'before', label = '') {
  const isAfter = stage === 'after';

  if (category === 'water') {
    const svg = isAfter
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#064e3b"/>
              <stop offset="100%" stop-color="#0f766e"/>
            </linearGradient>
          </defs>
          <rect width="480" height="280" fill="url(#bg)"/>
          <rect y="185" width="480" height="95" fill="#1e293b"/>
          <rect x="40" y="135" width="400" height="32" rx="8" fill="#64748b"/>
          <rect x="195" y="129" width="90" height="44" rx="6" fill="#10b981" stroke="#ecfdf5" stroke-width="3"/>
          <circle cx="215" cy="151" r="4" fill="#ecfdf5"/>
          <circle cx="265" cy="151" r="4" fill="#ecfdf5"/>
          <circle cx="395" cy="65" r="28" fill="#10b981"/>
          <path d="M383 65 l8 9 l18 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="16" y="16" width="175" height="28" rx="6" fill="rgba(16,185,129,0.9)"/>
          <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">KEYIN: Quvur ta'mirlandi</text>
          <text x="18" y="262" fill="#cbd5e1" font-family="monospace" font-size="12">${label || 'Tizgin tasdiqlangan fotohisobot'}</text>
        </svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
          <defs>
            <linearGradient id="bgw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0c4a6e"/>
              <stop offset="100%" stop-color="#1e3a8a"/>
            </linearGradient>
          </defs>
          <rect width="480" height="280" fill="url(#bgw)"/>
          <rect y="190" width="480" height="90" fill="#1e293b"/>
          <ellipse cx="240" cy="215" rx="145" ry="24" fill="#38bdf8" opacity="0.55"/>
          <rect x="40" y="145" width="400" height="30" rx="6" fill="#475569"/>
          <path d="M232 145 Q210 70 175 45 M240 145 Q240 55 240 30 M248 145 Q275 70 305 48" stroke="#38bdf8" stroke-width="8" fill="none" stroke-linecap="round"/>
          <circle cx="240" cy="30" r="7" fill="#bae6fd"/>
          <circle cx="175" cy="45" r="6" fill="#bae6fd"/>
          <circle cx="305" cy="48" r="6" fill="#bae6fd"/>
          <rect x="16" y="16" width="185" height="28" rx="6" fill="rgba(37,99,235,0.92)"/>
          <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">OLDIN: Suv quvuri yorilishi</text>
          <text x="18" y="262" fill="#cbd5e1" font-family="monospace" font-size="12">${label || 'GPS foto-dalil • Suv ta\'minoti'}</text>
        </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  if (category === 'gas') {
    const svg = isAfter
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
          <rect width="480" height="280" fill="#064e3b"/>
          <rect y="195" width="480" height="85" fill="#1e293b"/>
          <rect x="60" y="130" width="360" height="24" rx="5" fill="#fbbf24"/>
          <rect x="205" y="116" width="70" height="52" rx="8" fill="#10b981" stroke="#fff" stroke-width="3"/>
          <circle cx="240" cy="92" r="18" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
          <line x1="240" y1="92" x2="248" y2="82" stroke="#10b981" stroke-width="3"/>
          <circle cx="395" cy="65" r="28" fill="#10b981"/>
          <path d="M383 65 l8 9 l18 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
          <rect x="16" y="16" width="205" height="28" rx="6" fill="rgba(16,185,129,0.92)"/>
          <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">KEYIN: Germetiklik tiklandi</text>
          <text x="18" y="262" fill="#cbd5e1" font-family="monospace" font-size="12">${label || 'Bosim me\'yorda • Xavf bartaraf etildi'}</text>
        </svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
          <rect width="480" height="280" fill="#451a03"/>
          <rect y="195" width="480" height="85" fill="#1c1917"/>
          <rect x="60" y="135" width="360" height="24" rx="5" fill="#f59e0b"/>
          <path d="M235 130 C215 95, 260 80, 230 45 M250 130 C270 95, 240 75, 265 42" stroke="#fde68a" stroke-width="6" stroke-dasharray="8 6" fill="none" opacity="0.85"/>
          <polygon points="395,35 428,92 362,92" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
          <text x="390" y="84" fill="#1c1917" font-family="sans-serif" font-size="26" font-weight="bold">!</text>
          <rect x="16" y="16" width="195" height="28" rx="6" fill="#d97706"/>
          <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">OLDIN: Gaz sizib chiqishi</text>
          <text x="18" y="262" fill="#fde68a" font-family="monospace" font-size="12">${label || 'SHOSHILINCH • Gaz tarmog\'i'}</text>
        </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  // electric
  const svg = isAfter
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
        <rect width="480" height="280" fill="#064e3b"/>
        <rect y="205" width="480" height="75" fill="#1e293b"/>
        <rect x="110" y="55" width="14" height="155" fill="#94a3b8"/>
        <rect x="355" y="55" width="14" height="155" fill="#94a3b8"/>
        <path d="M117 75 Q240 105 362 75" stroke="#34d399" stroke-width="4" fill="none"/>
        <path d="M117 95 Q240 125 362 95" stroke="#e2e8f0" stroke-width="3" fill="none"/>
        <circle cx="405" cy="58" r="25" fill="#10b981"/>
        <path d="M394 58 l7 8 l16 -16" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="16" y="16" width="215" height="28" rx="6" fill="rgba(16,185,129,0.92)"/>
        <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">KEYIN: Tarmoq to'liq tiklandi</text>
        <text x="18" y="262" fill="#cbd5e1" font-family="monospace" font-size="12">${label || 'Izolyatsiya va liniya ulandi'}</text>
      </svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280">
        <rect width="480" height="280" fill="#450a0a"/>
        <rect y="205" width="480" height="75" fill="#1e293b"/>
        <rect x="115" y="55" width="14" height="155" fill="#94a3b8"/>
        <rect x="355" y="55" width="14" height="155" fill="#94a3b8"/>
        <path d="M122 80 Q180 135 215 198" stroke="#fca5a5" stroke-width="4" fill="none"/>
        <path d="M362 80 Q310 125 285 170" stroke="#fca5a5" stroke-width="4" fill="none"/>
        <polygon points="222,182 235,198 218,199 228,216 205,198 220,195" fill="#facc15"/>
        <circle cx="220" cy="198" r="18" fill="#ef4444" opacity="0.45"/>
        <rect x="16" y="16" width="215" height="28" rx="6" fill="#dc2626"/>
        <text x="28" y="35" fill="#fff" font-family="sans-serif" font-size="13" font-weight="bold">OLDIN: Elektr liniyasi uzilishi</text>
        <text x="18" y="262" fill="#fecaca" font-family="monospace" font-size="12">${label || 'XAVFLI • Yuqori kuchlanish'}</text>
      </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
