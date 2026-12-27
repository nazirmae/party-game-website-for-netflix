const I = "#14213a";
export const ship = (color, av) => `<svg class="ship" viewBox="0 0 200 190" aria-hidden="true"><g stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<path d="M100 14V130" fill="none" stroke-width="9"/><path d="M100 14l34 9-34 11z" fill="${I}"/>
<path d="M42 44q58-16 116 0q14 34 0 70q-58-14-116 0q14-36 0-70z" fill="${color}"/><path d="M50 62q50-12 100 0M53 97q48-10 94 0" stroke="#fff6e0" stroke-width="7" opacity=".6" fill="none"/>
<path d="M14 118l22 8h128l24-20q2 62-46 70H62q-42-6-48-58z" fill="#9a5430"/><path d="M22 142h156" stroke="#6d3519" fill="none"/>
<circle cx="70" cy="158" r="7" fill="#ffc52e"/><circle cx="102" cy="158" r="7" fill="#ffc52e"/><circle cx="134" cy="158" r="7" fill="#ffc52e"/></g>
<text x="100" y="96" font-size="46" text-anchor="middle">${av}</text></svg>`;
export const chest = () => `<svg class="chest-art" viewBox="0 0 160 140" aria-hidden="true"><g stroke="${I}" stroke-width="6" stroke-linejoin="round">
<g class="loot"><path d="M26 66q14-34 34-20q14-26 36-6q26-12 38 26z" fill="#ffc52e"/><path d="M46 58l14-8M74 44l14-6M100 58l14-6" stroke="#fff3c4" stroke-linecap="round"/></g>
<g class="lid"><path d="M14 66q0-46 40-46h52q40 0 40 46z" fill="#c26a35"/><path d="M40 66q0-34 12-46M120 66q0-34-12-46" fill="none" stroke="#ffc52e" stroke-width="10"/><path d="M14 66q0-46 40-46h52q40 0 40 46z" fill="none"/></g>
<path d="M14 66h132v62H14z" fill="#9a4d24"/><path d="M40 66v62M120 66v62" stroke="#ffc52e" stroke-width="10"/><path d="M14 66h132v62H14z" fill="none"/>
<rect x="66" y="56" width="28" height="32" rx="5" fill="#ffc52e"/><circle cx="80" cy="71" r="3"/></g></svg>`;
const palm = (x, y, s, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})" stroke="${I}" stroke-width="5" stroke-linejoin="round"><path d="M-8 0q14-60 2-122l14-2q16 66 8 124z" fill="#b0703c"/>
<path d="M4-122q-50-34-84 12q44-18 84-12z" fill="#2aa36b"/><path d="M4-122q44-44 88 0q-48-10-88 0z" fill="#35c78a"/><path d="M4-122q-46-4-58 48q28-38 58-48z" fill="#35c78a"/><path d="M4-122q48 0 54 52q-22-40-54-52z" fill="#2aa36b"/><circle cx="2" cy="-116" r="8" fill="#6d3519"/></g>`;
const wave = (n) => `<svg class="wave w${n}" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="M0 40${"q50-44 100 0t100 0".repeat(12)}V200H0z"/></svg>`;
export const scene = () => `<div class="sky"><div class="sun"></div><i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i></div>${wave(1)}
<svg class="isle" viewBox="0 0 1200 330" preserveAspectRatio="none"><path d="M10 330q60-150 280-170q300-30 620 0q220 20 280 170z" fill="#f6d58e" stroke="${I}" stroke-width="6"/><path d="M120 240q90-40 210-44M890 200q100 12 170 50" stroke="#dcae5c" stroke-width="8" fill="none" stroke-linecap="round"/></svg>
<svg class="palms" viewBox="0 0 1200 330">${palm(105, 268, 1.25)}${palm(1100, 268, 1.35, -1)}</svg>${wave(2)}`;
export const frontWave = () => wave(3);
export const spud = () => `<svg class="spud-art" viewBox="0 0 160 190" aria-hidden="true"><g stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M88 52q2-28 28-26" fill="none" stroke-width="8"/><g class="spark" stroke-width="4"><path d="M118 4l6 13 14-4-6 13 13 7-14 5 4 14-13-6-7 12-4-14-14 2 8-11-10-10 14-2z" fill="#ffc52e"/><circle cx="119" cy="27" r="6" fill="#fff6e0" stroke="none"/></g>
<path d="M66 50h42v16H66z" fill="#5b6785"/><path d="M80 60q58-6 66 50q4 66-62 72q-70 2-72-58q0-58 68-64z" fill="#d99a4e"/><path d="M32 100q8-20 26-26" stroke="#f3c47f" fill="none" stroke-width="8"/><path d="M122 152l8-4M38 150l8 5M112 84l7 3" stroke="#a86d2c"/>
<circle cx="62" cy="116" r="13" fill="#fff"/><circle cx="106" cy="114" r="13" fill="#fff"/><circle cx="65" cy="118" r="4"/><circle cx="103" cy="116" r="4"/><path d="M46 98l22 6M122 95l-22 7" fill="none"/><path d="M66 150q18-16 36-2" fill="none"/></g></svg>`;
export const manor = () => `<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="${I}" stroke-width="6" stroke-linejoin="round"><circle cx="152" cy="46" r="32" fill="#ffe9a8"/><path d="M30 190V96h140v94z" fill="#3b2f86"/><path d="M16 98l44-52h80l44 52z" fill="#241c5c"/><path d="M84 46V22h20v24z" fill="#3b2f86"/><path d="M46 112h28v30H46zM126 112h28v30h-28z" fill="#ffc52e"/><path d="M86 112h28v30H86z" fill="#120d33"/><path d="M84 190v-34q16-18 32 0v34z" fill="#ff5a4d"/><path d="M60 112v30M140 112v30" stroke-width="4"/><path d="M88 74l24 18M112 74l-24 18" stroke="#ff5a4d" stroke-width="8" stroke-linecap="round"/></g></svg>`;
