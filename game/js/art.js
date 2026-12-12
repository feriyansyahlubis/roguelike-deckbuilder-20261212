// art.js — original inline-SVG artwork for CINDERPATH.
// Every creature is a small hand-built vector scene (body, eyes, props)
// drawn from primitive shapes; card art is a bold glyph per card family.
// No images, no fonts, no network: the whole bestiary is a few kilobytes.
'use strict';
const ART = (() => {
  // Shared palette per creature: [body, dark, accent, eye]
  const PAL = {
    rat:     ['#8a7a68', '#5d5042', '#c96f4a', '#ffd23e'],
    imp:     ['#c2452d', '#7e2a1a', '#ffb347', '#ffe9a3'],
    sentry:  ['#7d8791', '#4c545e', '#9fd8e8', '#bffcff'],
    witch:   ['#5e7a4e', '#38502c', '#b5d66b', '#eaffb0'],
    serpent: ['#7fc4bd', '#3f7d78', '#d9f6f0', '#123c3a'],
    brute:   ['#a34a2e', '#662a18', '#ff8c42', '#ffd23e'],
    moth:    ['#b8a6c9', '#6f5b8a', '#e6dcf5', '#2c1e40'],
    knight:  ['#9a6a4a', '#5f3f28', '#d8c9a3', '#ffcf5e'],
    hag:     ['#6b7f5e', '#3f4f36', '#a8c686', '#f2ffd8'],
    wraith:  ['#5a6b8a', '#2f3a52', '#c9d6f2', '#9fd8ff'],
    duelist: ['#4a4a55', '#26262e', '#ff7847', '#ffd23e'],
    colossus:['#6e4a3a', '#40281c', '#ff9a3d', '#ffe9a3'],
    veskar:  ['#3a2e3f', '#1d1622', '#ff5a2d', '#ffd23e'],
    hero:    ['#2e6f8e', '#173f52', '#ffb347', '#fff3d6'],
  };

  function eyes(x1, x2, y, r, color) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
           '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
  }

  // Creature scenes, viewBox 0 0 200 200, feet near y=185.
  const SCENES = {
    rat: (p) =>
      '<path d="M30 168 Q6 150 14 118" stroke="' + p[2] + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="104" cy="142" rx="66" ry="42" fill="' + p[0] + '"/>' +
      '<circle cx="158" cy="116" r="30" fill="' + p[0] + '"/>' +
      '<circle cx="140" cy="88" r="14" fill="' + p[1] + '"/><circle cx="140" cy="88" r="7" fill="' + p[2] + '"/>' +
      '<path d="M182 124 L196 132 L180 138 Z" fill="' + p[1] + '"/>' +
      '<path d="M60 108 L72 84 L84 106 Z M92 100 L106 74 L118 100 Z" fill="' + p[2] + '"/>' +
      eyes(160, 176, 110, 5, p[3]) +
      '<path d="M168 140 l4 10 l5-10 Z" fill="#fff"/>' +
      '<rect x="66" y="176" width="18" height="10" rx="4" fill="' + p[1] + '"/>' +
      '<rect x="126" y="176" width="18" height="10" rx="4" fill="' + p[1] + '"/>',
    imp: (p) =>
      '<path d="M100 176 L78 96 Q100 78 122 96 Z" fill="' + p[0] + '"/>' +
      '<circle cx="100" cy="66" r="34" fill="' + p[0] + '"/>' +
      '<path d="M72 44 L48 12 L84 30 Z M128 44 L152 12 L116 30 Z" fill="' + p[1] + '"/>' +
      '<path d="M78 108 L40 138 L52 148 L84 126 Z M122 108 L160 138 L148 148 L116 126 Z" fill="' + p[1] + '"/>' +
      '<circle cx="100" cy="128" r="13" fill="' + p[2] + '"/>' +
      '<path d="M100 108 q10 14 0 26 q-10-12 0-26" fill="#ffe9a3"/>' +
      eyes(86, 114, 62, 6, p[3]) +
      '<path d="M84 84 q16 10 32 0" stroke="' + p[1] + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M128 160 q34 4 30-26" stroke="' + p[1] + '" stroke-width="6" fill="none" stroke-linecap="round"/>',
    sentry: (p) =>
      '<rect x="52" y="70" width="96" height="104" rx="14" fill="' + p[0] + '"/>' +
      '<rect x="66" y="34" width="68" height="48" rx="10" fill="' + p[0] + '"/>' +
      '<rect x="66" y="34" width="68" height="14" rx="7" fill="' + p[1] + '"/>' +
      '<rect x="30" y="84" width="26" height="76" rx="12" fill="' + p[1] + '"/>' +
      '<rect x="144" y="84" width="26" height="76" rx="12" fill="' + p[1] + '"/>' +
      '<rect x="84" y="104" width="32" height="32" rx="6" fill="' + p[2] + '" transform="rotate(45 100 120)"/>' +
      eyes(84, 116, 60, 6, p[3]) +
      '<path d="M70 160 h60 M70 146 h60" stroke="' + p[1] + '" stroke-width="5"/>',
    witch: (p) =>
      '<path d="M100 190 L66 104 Q100 88 134 104 Z" fill="' + p[1] + '"/>' +
      '<circle cx="100" cy="76" r="28" fill="' + p[0] + '"/>' +
      '<path d="M44 62 L100 6 L128 52 L158 62 Q100 80 44 62Z" fill="' + p[1] + '"/>' +
      '<path d="M70 110 L34 150 M130 110 L164 84" stroke="' + p[0] + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M164 84 L176 40" stroke="#6b4a2f" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="178" cy="34" r="11" fill="' + p[2] + '"/>' +
      eyes(88, 112, 74, 5, p[3]) +
      '<path d="M88 94 q12 8 24 0" stroke="' + p[1] + '" stroke-width="4" fill="none"/>' +
      '<circle cx="60" cy="168" r="6" fill="' + p[2] + '"/><circle cx="142" cy="178" r="5" fill="' + p[2] + '"/>',
    serpent: (p) =>
      '<path d="M28 178 Q100 150 172 178 L172 192 L28 192Z" fill="' + p[1] + '"/>' +
      '<path d="M100 186 Q62 140 78 96 Q90 62 122 48" stroke="' + p[0] + '" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M100 186 Q62 140 78 96 Q90 62 122 48" stroke="' + p[2] + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="4 16"/>' +
      '<ellipse cx="134" cy="44" rx="30" ry="22" fill="' + p[0] + '"/>' +
      '<path d="M160 48 l26 6 M186 54 l-8-8 M186 54 l-10 6" stroke="#e04a5a" stroke-width="4" fill="none"/>' +
      eyes(128, 148, 38, 5, p[3]) +
      '<path d="M118 60 l4 12 l5-12 Z M140 62 l4 12 l5-12 Z" fill="#fff"/>',
    brute: (p) =>
      '<ellipse cx="100" cy="122" rx="58" ry="62" fill="' + p[0] + '"/>' +
      '<circle cx="100" cy="52" r="30" fill="' + p[0] + '"/>' +
      '<path d="M74 34 L56 8 L88 22 Z M126 34 L144 8 L112 22 Z" fill="' + p[1] + '"/>' +
      '<path d="M46 96 Q14 130 26 168 L52 162 Q46 128 60 108Z M154 96 Q186 130 174 168 L148 162 Q154 128 140 108Z" fill="' + p[1] + '"/>' +
      '<path d="M78 108 h44 l-6 40 h-32Z" fill="' + p[1] + '"/>' +
      '<path d="M100 112 q14 18 0 34 q-14-16 0-34" fill="' + p[2] + '"/>' +
      eyes(86, 114, 50, 6, p[3]) +
      '<path d="M82 72 h36 l-6 10 h-24Z" fill="#fff"/>',
    moth: (p) =>
      '<ellipse cx="52" cy="92" rx="46" ry="64" fill="' + p[0] + '" transform="rotate(-24 52 92)"/>' +
      '<ellipse cx="148" cy="92" rx="46" ry="64" fill="' + p[0] + '" transform="rotate(24 148 92)"/>' +
      '<circle cx="48" cy="78" r="13" fill="' + p[1] + '"/><circle cx="152" cy="78" r="13" fill="' + p[1] + '"/>' +
      '<ellipse cx="100" cy="118" rx="24" ry="56" fill="' + p[1] + '"/>' +
      '<circle cx="100" cy="58" r="24" fill="' + p[0] + '"/>' +
      '<path d="M86 40 Q64 8 44 14 M114 40 Q136 8 156 14" stroke="' + p[1] + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      eyes(90, 110, 56, 7, p[3]) +
      '<circle cx="100" cy="118" r="9" fill="' + p[2] + '"/>',
    knight: (p) =>
      '<path d="M62 190 L70 96 h60 l8 94Z" fill="' + p[0] + '"/>' +
      '<path d="M66 96 Q100 78 134 96 L128 128 Q100 116 72 128Z" fill="' + p[1] + '"/>' +
      '<path d="M72 78 a28 30 0 0 1 56 0 l0 14 h-56Z" fill="' + p[0] + '"/>' +
      '<path d="M100 44 q22-26 44-18 q-16 8-20 26Z" fill="#c2452d"/>' +
      '<rect x="80" y="70" width="40" height="8" rx="4" fill="' + p[1] + '"/>' +
      eyes(88, 112, 74, 4, p[3]) +
      '<path d="M134 104 L172 60 l10 8 L146 116Z" fill="' + p[2] + '"/>' +
      '<path d="M40 104 h30 v52 q-15 14-30 0Z" fill="' + p[1] + '"/>' +
      '<path d="M55 112 l6 14 l-6 14 l-6-14Z" fill="' + p[2] + '"/>',
    hag: (p) =>
      '<path d="M100 192 L60 116 Q100 96 140 116Z" fill="' + p[1] + '"/>' +
      '<circle cx="100" cy="84" r="30" fill="' + p[0] + '"/>' +
      '<path d="M70 74 Q58 30 84 22 M130 74 Q144 34 118 20" stroke="' + p[2] + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M66 122 L28 160 M134 122 L168 148" stroke="' + p[0] + '" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="172" cy="152" r="14" fill="' + p[2] + '"/>' +
      '<path d="M164 140 q8-12 18-8" stroke="' + p[1] + '" stroke-width="4" fill="none"/>' +
      eyes(88, 112, 82, 5, p[3]) +
      '<path d="M86 104 q14 6 28-2" stroke="' + p[1] + '" stroke-width="4" fill="none"/>' +
      '<circle cx="76" cy="150" r="5" fill="' + p[2] + '"/><circle cx="124" cy="164" r="6" fill="' + p[2] + '"/>',
    wraith: (p) =>
      '<path d="M100 16 Q146 40 142 110 L152 188 L124 164 L104 190 L84 164 L58 188 L62 108 Q56 38 100 16Z" fill="' + p[0] + '" opacity="0.92"/>' +
      '<ellipse cx="100" cy="66" rx="26" ry="30" fill="' + p[1] + '"/>' +
      eyes(88, 112, 60, 6, p[3]) +
      '<ellipse cx="100" cy="88" rx="8" ry="13" fill="' + p[3] + '"/>' +
      '<path d="M64 108 Q30 122 26 152 M138 108 Q170 118 176 146" stroke="' + p[0] + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<circle cx="176" cy="156" r="13" fill="' + p[2] + '"/>' +
      '<path d="M166 148 h20 M176 142 v-8" stroke="' + p[1] + '" stroke-width="4"/>',
    duelist: (p) =>
      '<path d="M100 192 L76 104 Q100 90 124 104Z" fill="' + p[0] + '"/>' +
      '<path d="M76 104 L40 160 L66 168 L88 120Z" fill="' + p[1] + '"/>' +
      '<circle cx="100" cy="70" r="27" fill="#d8c9b8"/>' +
      '<path d="M70 62 Q100 30 132 60 L140 44 Q100 14 62 46Z" fill="' + p[1] + '"/>' +
      '<path d="M122 108 L176 66 l7 9 L132 122Z" fill="' + p[2] + '"/>' +
      '<path d="M70 112 L30 88 l5-8 L78 100Z" fill="' + p[2] + '"/>' +
      eyes(89, 111, 70, 5, '#26262e') +
      '<path d="M88 88 q12 6 24 0" stroke="#8a6a52" stroke-width="4" fill="none"/>' +
      '<circle cx="100" cy="126" r="9" fill="' + p[2] + '"/>',
    colossus: (p) =>
      '<rect x="42" y="66" width="116" height="118" rx="20" fill="' + p[0] + '"/>' +
      '<rect x="70" y="24" width="60" height="52" rx="14" fill="' + p[0] + '"/>' +
      '<path d="M70 30 L48 4 L84 18Z M130 30 L152 4 L116 18Z" fill="' + p[1] + '"/>' +
      '<rect x="8" y="80" width="36" height="96" rx="16" fill="' + p[1] + '"/>' +
      '<rect x="156" y="80" width="36" height="96" rx="16" fill="' + p[1] + '"/>' +
      '<path d="M76 104 h48 l-8 52 h-32Z" fill="' + p[1] + '"/>' +
      '<path d="M100 110 q18 24 0 44 q-18-20 0-44" fill="' + p[2] + '"/>' +
      '<path d="M60 84 l18 14 M140 84 l-18 14" stroke="' + p[2] + '" stroke-width="5"/>' +
      eyes(86, 114, 50, 7, p[3]) +
      '<path d="M80 70 h40" stroke="' + p[1] + '" stroke-width="6"/>',
    veskar: (p) =>
      '<path d="M100 196 L52 96 Q100 66 148 96Z" fill="' + p[0] + '"/>' +
      '<path d="M52 96 L10 160 L44 172 L70 120Z M148 96 L190 160 L156 172 L130 120Z" fill="' + p[1] + '"/>' +
      '<path d="M62 60 Q100 14 138 60 L128 96 Q100 80 72 96Z" fill="' + p[0] + '"/>' +
      '<path d="M64 44 L28 6 L78 26Z M136 44 L172 6 L122 26Z" fill="' + p[1] + '"/>' +
      '<path d="M100 92 l26 40 l-26 44 l-26-44Z" fill="' + p[2] + '"/>' +
      '<path d="M100 108 q14 20 0 40 q-14-20 0-40" fill="#ffe9a3"/>' +
      '<path d="M72 120 l-18 26 M128 120 l18 26 M84 160 l-8 24 M116 160 l8 24" stroke="' + p[2] + '" stroke-width="5"/>' +
      eyes(82, 118, 62, 7, p[3]) +
      '<path d="M80 84 h40 l-8 12 h-24Z" fill="#e8dcc8"/>',
    hero: (p) =>
      '<path d="M78 96 Q34 130 30 192 L86 192 Q70 140 84 104Z" fill="#7e2a1a"/>' +
      '<path d="M100 194 L68 106 Q100 88 132 106Z" fill="' + p[0] + '"/>' +
      '<path d="M68 106 L36 168 L62 178 L84 124Z" fill="' + p[1] + '"/>' +
      '<path d="M76 150 h48 l-4 14 h-40Z" fill="' + p[1] + '"/>' +
      '<rect x="92" y="150" width="16" height="14" rx="3" fill="' + p[2] + '"/>' +
      '<path d="M100 112 q11 15 0 30 q-11-15 0-30" fill="' + p[2] + '"/>' +
      '<circle cx="100" cy="70" r="28" fill="#e8b98d"/>' +
      '<path d="M68 72 Q66 30 100 26 Q134 30 132 72 Q126 44 100 42 Q74 44 68 72Z" fill="' + p[1] + '"/>' +
      '<path d="M100 26 q6-16 22-20 q-4 14-14 22Z" fill="#ff8c42"/>' +
      '<path d="M76 96 Q100 110 124 96 L118 112 Q100 122 82 112Z" fill="#c2452d"/>' +
      '<path d="M128 112 L182 56 l9 9 L140 126Z" fill="#eef3f8"/>' +
      '<path d="M132 108 L178 60" stroke="#ffb347" stroke-width="4"/>' +
      '<path d="M122 126 l18-16 l8 10 l-18 14Z" fill="' + p[2] + '"/>' +
      '<path d="M42 108 h32 v48 q-16 14-32 0Z" fill="' + p[1] + '"/>' +
      '<path d="M42 108 h32 v10 h-32Z" fill="' + p[2] + '"/>' +
      '<path d="M58 122 q10 13 0 26 q-10-13 0-26" fill="' + p[2] + '"/>' +
      eyes(89, 111, 70, 4.5, '#2c1e14') +
      '<path d="M90 88 q10 6 20 0" stroke="#9a6a4a" stroke-width="4" fill="none"/>' +
      '<path d="M76 190 h20 v8 h-24Z M106 190 h20 l4 8 h-24Z" fill="#2c1e14"/>',
  };

  function creature(kind, cls) {
    const p = PAL[kind] || PAL.rat;
    const scene = SCENES[kind] || SCENES.rat;
    return '<svg class="' + (cls || 'creature') + '" viewBox="0 0 200 200" ' +
           'aria-hidden="true"><ellipse cx="100" cy="190" rx="62" ry="9" ' +
           'fill="rgba(0,0,0,0.35)"/>' + scene(p) + '</svg>';
  }

  // Card-art glyphs: one bold emblem per art key, viewBox 0 0 100 70.
  const GLYPH = {
    slash: '<path d="M18 58 L74 8 l8 8 L30 66Z" fill="#ffe9a3"/><path d="M14 66 l14-14 l8 8 l-14 14Z" fill="#ff8c42"/>',
    shield: '<path d="M50 6 h30 v30 q0 24-30 30 q-30-6-30-30 V6Z" fill="#9fd8e8"/><path d="M50 14 v44 M28 26 h44" stroke="#2e6f8e" stroke-width="6"/>',
    jab: '<path d="M14 52 L66 14 l7 9 L26 60Z" fill="#ffd23e"/><circle cx="80" cy="16" r="8" fill="#ff8c42"/>',
    flurry: '<path d="M10 20 h44 M18 36 h52 M10 52 h44" stroke="#ffb347" stroke-width="9" stroke-linecap="round"/><path d="M62 12 l16 8-16 8Z M78 28 l16 8-16 8Z M62 44 l16 8-16 8Z" fill="#ffe9a3"/>',
    brand: '<circle cx="50" cy="35" r="24" fill="none" stroke="#ff7847" stroke-width="8"/><path d="M50 18 q12 14 0 32 q-12-18 0-32" fill="#ffd23e"/>',
    dart: '<path d="M12 56 L78 12 l4 14 L28 62Z" fill="#ffb347"/><path d="M78 12 l12-4-4 12Z" fill="#ffe9a3"/>',
    stoke: '<path d="M30 62 q-12-26 8-40 q2 12 10 16 q10-16 6-30 q22 18 16 42 q-4 14-20 14Z" fill="#ff8c42"/><path d="M46 62 q-8-16 4-26 q8 10 4 20 q-2 7-8 6Z" fill="#ffd23e"/>',
    cleave: '<path d="M16 60 Q50 6 88 14 Q56 34 34 64Z" fill="#ffe9a3"/><path d="M16 60 l-6 8 l12 2Z" fill="#ff8c42"/>',
    edge: '<path d="M50 4 L62 44 L50 66 L38 44Z" fill="#e8dcc8"/><path d="M50 4 v62" stroke="#c2452d" stroke-width="5"/>',
    break: '<path d="M22 12 h56 l-10 22 h-36Z" fill="#9a6a4a"/><path d="M50 34 l-8 14 l14 6 l-10 14" stroke="#ffd23e" stroke-width="6" fill="none"/>',
    rally: '<path d="M26 66 V8" stroke="#d8c9a3" stroke-width="6"/><path d="M26 10 h48 l-12 14 l12 14 H26Z" fill="#c2452d"/>',
    storm: '<circle cx="34" cy="26" r="12" fill="#ff8c42"/><circle cx="66" cy="20" r="9" fill="#ffd23e"/><circle cx="54" cy="44" r="13" fill="#ff7847"/><circle cx="26" cy="52" r="8" fill="#ffb347"/><circle cx="80" cy="48" r="8" fill="#ff8c42"/>',
    axe: '<path d="M30 66 L66 18" stroke="#8a5a3a" stroke-width="9" stroke-linecap="round"/><path d="M52 6 q30 4 32 30 q-20-2-30-16Z" fill="#d8dee6"/>',
    berserk: '<path d="M22 58 Q14 24 40 10 q0 18 10 26 q10-8 10-26 q26 14 18 48 q-28 10-56 0Z" fill="#c2452d"/><circle cx="40" cy="42" r="5" fill="#ffd23e"/><circle cx="60" cy="42" r="5" fill="#ffd23e"/>',
    meteor: '<circle cx="62" cy="44" r="20" fill="#ff7847"/><path d="M48 30 L12 8 M56 24 L28 2 M42 40 L8 30" stroke="#ffb347" stroke-width="8" stroke-linecap="round"/>',
    ascend: '<path d="M50 66 V26 M34 42 L50 22 L66 42" stroke="#ffd23e" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="50" cy="12" r="8" fill="#ff8c42"/>',
    shard: '<path d="M50 4 L64 38 L50 66 L36 38Z" fill="#bffcff"/><path d="M36 38 h28 M50 4 v62" stroke="#3f7d78" stroke-width="4"/>',
    veil: '<path d="M14 58 Q30 14 50 14 Q72 14 86 58 Q68 46 50 58 Q32 46 14 58Z" fill="#7fc4bd" opacity="0.9"/>',
    step: '<path d="M14 54 q22-30 44-32 l6 14 q-24 2-36 22Z" fill="#9fd8e8"/><path d="M52 60 h34" stroke="#bffcff" stroke-width="7" stroke-linecap="round"/>',
    rime: '<path d="M50 6 v58 M24 20 l52 30 M76 20 L24 50" stroke="#bffcff" stroke-width="7" stroke-linecap="round"/>',
    smoke: '<circle cx="36" cy="42" r="18" fill="#8a93a3"/><circle cx="60" cy="32" r="22" fill="#aab4c4"/><circle cx="76" cy="48" r="15" fill="#8a93a3"/>',
    wall: '<rect x="14" y="14" width="72" height="44" rx="6" fill="#7fc4bd"/><path d="M14 36 h72 M38 14 v22 M62 14 v22 M50 36 v22" stroke="#2e6f8e" stroke-width="5"/>',
    slam: '<path d="M50 4 h28 v26 q0 22-28 28 q-28-6-28-28 V4Z" fill="#9fd8e8"/><path d="M50 66 l-6-12 h12Z" fill="#ffd23e"/>',
    shatter: '<path d="M50 8 L66 34 L52 40 L70 62 L38 62 L48 40 L30 34Z" fill="#bffcff"/>',
    stance: '<circle cx="50" cy="16" r="10" fill="#e8b98d"/><path d="M50 28 v22 M28 40 h44 M50 50 L34 66 M50 50 l16 16" stroke="#9fd8e8" stroke-width="9" stroke-linecap="round"/>',
    glacier: '<path d="M8 62 L38 18 L56 40 L68 24 L92 62Z" fill="#bffcff"/><path d="M38 18 l6 14 M68 24 l4 12" stroke="#3f7d78" stroke-width="4"/>',
    tomb: '<rect x="28" y="8" width="44" height="56" rx="18" fill="#7fc4bd"/><path d="M28 30 h44" stroke="#2e6f8e" stroke-width="6"/>',
    avalanche: '<circle cx="36" cy="24" r="13" fill="#eaf7fa"/><circle cx="62" cy="18" r="10" fill="#bffcff"/><path d="M6 64 L50 30 L94 64Z" fill="#7fc4bd"/>',
    stone: '<path d="M20 58 L30 22 h40 l12 36Z" fill="#8a93a3"/><path d="M30 22 l20 18 l20-18 M50 40 v18" stroke="#4c545e" stroke-width="5" fill="none"/>',
    lash: '<path d="M14 60 Q50 6 88 20" stroke="#5e7a4e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M36 34 l-4-14 M58 22 l0-15 M78 20 l6-13" stroke="#b5d66b" stroke-width="6"/>',
    venom: '<path d="M50 6 q20 26 20 40 a20 18 0 1 1-40 0 q0-14 20-40Z" fill="#8fce4e"/><circle cx="43" cy="44" r="5" fill="#eaffb0"/>',
    bramble: '<path d="M14 58 Q50 20 86 58" stroke="#5e7a4e" stroke-width="10" fill="none"/><path d="M30 44 l-6-16 M50 36 V18 M70 44 l6-16" stroke="#b5d66b" stroke-width="7"/>',
    leech: '<path d="M20 56 Q20 18 56 14 Q86 12 84 36 Q82 56 58 54" stroke="#5e7a4e" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="56" cy="14" r="7" fill="#c2452d"/>',
    volley: '<path d="M14 16 L70 40 M14 36 L76 44 M14 56 L70 48" stroke="#b5d66b" stroke-width="7"/><path d="M70 32 l16 10-18 4Z M76 38 l16 8-18 4Z M70 42 l16 8-18 4Z" fill="#eaffb0"/>',
    rot: '<circle cx="34" cy="34" r="17" fill="#6b8f4e"/><circle cx="64" cy="26" r="13" fill="#8fce4e"/><circle cx="58" cy="50" r="15" fill="#5e7a4e"/>',
    briar: '<path d="M50 62 Q22 44 28 24 Q34 8 50 20 Q66 8 72 24 Q78 44 50 62Z" fill="#7a9a52"/><path d="M50 20 v34 M38 34 l-12-8 M62 34 l12-8" stroke="#38502c" stroke-width="5"/>',
    harvest: '<path d="M66 6 Q30 20 34 50 Q38 68 62 66 Q44 54 46 36 Q48 16 66 6Z" fill="#d8c9a3"/><path d="M62 66 L78 40" stroke="#8a5a3a" stroke-width="8" stroke-linecap="round"/>',
    bloom: '<circle cx="50" cy="35" r="11" fill="#eaffb0"/><path d="M50 6 q10 14 0 20 q-10-6 0-20 M78 20 q-2 16-16 18 q0-12 16-18 M72 56 q-14 6-22-6 q10-6 22 6 M28 56 q14 6 22-6 q-10-6-22 6 M22 20 q2 16 16 18 q0-12-16-18" fill="#8fce4e"/>',
    phoenix: '<path d="M50 64 Q28 48 34 26 Q40 40 46 42 Q44 22 58 8 Q56 26 66 36 Q76 46 68 58 Q60 68 50 64Z" fill="#ff8c42"/><circle cx="56" cy="30" r="4" fill="#26262e"/>',
    focus: '<circle cx="50" cy="35" r="22" fill="none" stroke="#d8c9a3" stroke-width="8"/><circle cx="50" cy="35" r="8" fill="#ffd23e"/>',
    wind: '<path d="M12 26 h44 q14 0 12-12 M8 42 h56 q14 0 12 12 M16 56 h34" stroke="#bffcff" stroke-width="8" fill="none" stroke-linecap="round"/>',
    fortify: '<path d="M18 62 V30 h14 V18 h12 v12 h12 V18 h12 v12 h14 v32Z" fill="#9a6a4a"/><rect x="43" y="42" width="14" height="20" fill="#40281c"/>',
    calm: '<circle cx="50" cy="30" r="16" fill="#f2d8a3"/><path d="M22 60 Q50 44 78 60" stroke="#7fc4bd" stroke-width="9" fill="none" stroke-linecap="round"/>',
    rain: '<path d="M26 8 L18 40 M50 6 L42 40 M74 8 L66 40" stroke="#9fd8e8" stroke-width="7" stroke-linecap="round"/><path d="M18 40 l-4 12 l12-6Z M42 40 l-4 12 l12-6Z M66 40 l-4 12 l12-6Z" fill="#d8dee6"/>',
    rush: '<path d="M54 4 L26 40 h18 L38 66 L74 28 H54Z" fill="#ffd23e"/>',
    kindling: '<path d="M50 64 Q30 48 38 28 Q44 40 50 42 Q48 24 62 12 Q60 30 70 40 Q80 52 68 62 Q58 68 50 64Z" fill="#ff8c42"/><path d="M34 18 q8 10 0 16 q-8-6 0-16Z" fill="#c2452d"/>',
    grasp: '<path d="M22 62 Q20 26 44 16 L48 34 Q34 40 34 62Z M48 62 Q48 20 72 12 L74 32 Q60 38 60 62Z M74 62 Q76 30 94 24 L92 44 Q84 48 84 62Z" fill="#bffcff"/><path d="M14 62 h80" stroke="#3f7d78" stroke-width="7" stroke-linecap="round"/>',
    detonate: '<circle cx="50" cy="38" r="15" fill="#8fce4e"/><path d="M50 4 v14 M50 58 v10 M14 38 h14 M72 38 h14 M24 12 l10 10 M76 12 L66 22 M24 62 l10-8 M76 62 L66 54" stroke="#eaffb0" stroke-width="7" stroke-linecap="round"/>',
    rations: '<rect x="26" y="24" width="48" height="38" rx="8" fill="#9a6a4a"/><path d="M26 38 h48 M50 24 v38" stroke="#5f3f28" stroke-width="6"/><circle cx="50" cy="14" r="9" fill="#c2452d"/><path d="M50 6 q4-6 12-6" stroke="#5e7a4e" stroke-width="5" fill="none"/>',
    sand: '<path d="M34 6 h32 M34 64 h32 M38 6 q0 22 12 29 q12-7 12-29 M38 64 q0-18 12-24 q12 6 12 24" stroke="#d8c9a3" stroke-width="6" fill="none"/><path d="M42 58 q8-8 16 0Z" fill="#ffd23e"/>',
  };

  function cardArt(key) {
    return '<svg class="card-art-svg" viewBox="0 0 100 70" aria-hidden="true">' +
           (GLYPH[key] || GLYPH.slash) + '</svg>';
  }

  // Small UI icons (intent, node types, resources), viewBox 0 0 24 24.
  const ICON = {
    sword: '<path d="M4 20 L16 8 M14 4 l6 6-3 1-4-4Z" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    swords: '<path d="M4 4 l12 12 M20 4 L8 16 M4 16 l4 4 M20 16 l-4 4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    shield: '<path d="M12 3 h7 v7 q0 7-7 10 q-7-3-7-10 V3Z" fill="currentColor"/>',
    buff: '<path d="M12 20 V7 M6 12 l6-6 6 6" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>',
    debuff: '<path d="M12 4 v13 M6 12 l6 6 6-6" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>',
    poison: '<path d="M12 3 q6 8 6 12 a6 6 0 1 1-12 0 q0-4 6-12Z" fill="currentColor"/>',
    heal: '<path d="M9 4 h6 v5 h5 v6 h-5 v5 H9 v-5 H4 V9 h5Z" fill="currentColor"/>',
    heart: '<path d="M12 20 Q4 14 5 8 Q6 4 10 5 Q12 6 12 8 Q12 6 14 5 Q18 4 19 8 Q20 14 12 20Z" fill="currentColor"/>',
    gold: '<circle cx="12" cy="12" r="8" fill="currentColor"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>',
    deck: '<rect x="5" y="4" width="14" height="17" rx="2" fill="currentColor"/><rect x="8" y="7" width="8" height="2.4" fill="rgba(0,0,0,.4)"/>',
    rest: '<path d="M12 21 q-7-4-5-11 q1 3 4 4 q-1-6 4-10 q0 5 4 8 q3 3 1 7 q-2 4-8 2Z" fill="currentColor"/>',
    shop: '<path d="M4 9 l2-5 h12 l2 5 q0 3-4 3 q-2 0-4-2 q-2 2-4 2 q-4 0-4-3Z M6 14 v7 h12 v-7" fill="currentColor"/>',
    event: '<text x="12" y="18" font-size="17" font-weight="bold" text-anchor="middle" fill="currentColor">?</text>',
    elite: '<path d="M12 3 l3 6 6 1-4.5 4 1.5 7-6-3.5L6 21 l1.5-7L3 10 l6-1Z" fill="currentColor"/>',
    boss: '<path d="M5 20 L4 8 l6 5 2-8 2 8 6-5-1 12Z" fill="currentColor"/>',
    flask: '<path d="M10 3 h4 M11 3 v6 l-5 9 a3 3 0 0 0 3 4 h6 a3 3 0 0 0 3-4 l-5-9 V3" stroke="currentColor" stroke-width="2.2" fill="none"/>',
    tonic: '<path d="M9 3 h6 v4 l3 5 v9 H6 v-9 l3-5Z" fill="currentColor"/>',
    draught: '<path d="M13 2 L6 13 h5 l-2 9 8-12 h-5Z" fill="currentColor"/>',
    buckler: '<circle cx="12" cy="12" r="9" fill="currentColor"/><circle cx="12" cy="12" r="3.5" fill="rgba(0,0,0,.35)"/>',
    boots: '<path d="M6 3 h6 v9 l7 3 v5 H6Z" fill="currentColor"/>',
    crystal: '<path d="M12 2 L19 9 L12 22 L5 9Z" fill="currentColor"/>',
    banner: '<path d="M6 22 V3 M6 4 h12 l-3 4 3 4 H6" stroke="currentColor" stroke-width="2.6" fill="none"/>',
    glove: '<path d="M8 21 V10 a2 2 0 0 1 4 0 V6 a2 2 0 0 1 4 0 v7 q3 0 2 4 l-2 4Z" fill="currentColor"/>',
    crown: '<path d="M4 19 L3 8 l6 4 3-7 3 7 6-4-1 11Z" fill="currentColor"/>',
    vial: '<path d="M10 3 h4 v5 l4 6 a5 5 0 0 1-4 8 h-4 a5 5 0 0 1-4-8 l4-6Z" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="currentColor"/>',
    seal: '<circle cx="12" cy="10" r="7" fill="currentColor"/><path d="M8 15 l-2 7 6-3 6 3-2-7" fill="currentColor"/>',
    lantern: '<rect x="7" y="6" width="10" height="14" rx="3" fill="currentColor"/><path d="M10 6 a2 3 0 0 1 4 0" stroke="currentColor" stroke-width="2" fill="none"/>',
    core: '<path d="M12 3 l7 5 v8 l-7 5-7-5 V8Z" fill="currentColor"/>',
  };

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" ' +
           'aria-hidden="true">' + (ICON[name] || ICON.event) + '</svg>';
  }

  return { creature, cardArt, icon };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ART;
