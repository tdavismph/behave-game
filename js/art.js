// Small drawings for cards that have no photograph. Each is a 200 x 150 SVG in the game's own style.
// window.CARD_ART[cardId] is an SVG string; window.CARD_ART_FMT holds the shared icons for Know Your Friends cards.
(function () {
  const INK = "#3a2c1c", RED = "#c8372d", BLUE = "#2f62b5", TEAL = "#2a8f82", GOLD = "#e3a21a", PURPLE = "#6a4c93", SOFT = "#d9c7a3";
  const F = `font-family="Georgia, serif"`;
  const W = (inner) => `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" role="img"><rect x="1" y="1" width="198" height="148" rx="12" fill="#fffaf0" stroke="${SOFT}" stroke-width="2"/>${inner}</svg>`;
  const T = (x, y, s, txt, fill, extra) => `<text x="${x}" y="${y}" ${F} font-size="${s}" text-anchor="middle" fill="${fill || INK}" ${extra || ""}>${txt}</text>`;
  // letter tiles in a row; hi = index of the highlighted tile
  function letters(str, hi, cols) {
    const ch = str.split(""), n = ch.length, w = Math.min(34, 176 / n - 4), x0 = 100 - (n * (w + 4) - 4) / 2;
    return W(ch.map((c, k) => `<rect x="${x0 + k * (w + 4)}" y="${75 - w / 2}" width="${w}" height="${w}" rx="5" fill="${k === hi ? RED : (cols ? cols[k % cols.length] : "#fff")}" stroke="${INK}" stroke-width="1.5"/>` +
      T(x0 + k * (w + 4) + w / 2, 75 + w * 0.26, w * 0.7, c, k === hi || cols ? "#fff" : INK, `font-weight="bold"`)).join(""));
  }
  const axes = `<path d="M30 20 V120 H180" fill="none" stroke="${INK}" stroke-width="2"/>`;
  const clipboard = W(`<rect x="62" y="24" width="76" height="106" rx="6" fill="#c9a574" stroke="${INK}" stroke-width="2"/><rect x="70" y="36" width="60" height="86" fill="#fff" stroke="${INK}"/>
    <rect x="84" y="18" width="32" height="14" rx="4" fill="#8b8b8b" stroke="${INK}"/>` +
    [50, 66, 82, 98].map((y, k) => `<rect x="76" y="${y}" width="8" height="8" fill="none" stroke="${INK}"/>${k < 2 ? `<path d="M77 ${y + 4} l3 3 l5 -7" fill="none" stroke="${TEAL}" stroke-width="2"/>` : ""}<line x1="90" y1="${y + 4}" x2="124" y2="${y + 4}" stroke="${SOFT}" stroke-width="3"/>`).join(""));
  const cal = (top, big, circle) => W(`<rect x="50" y="26" width="100" height="100" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M50 52 H150 V34 a8 8 0 0 0 -8 -8 H58 a8 8 0 0 0 -8 8z" fill="${RED}" stroke="${INK}" stroke-width="2"/>` +
    T(100, 46, 15, top, "#fff", `font-weight="bold"`) + T(100, 108, 50, big, INK, `font-weight="bold"`) + (circle ? `<ellipse cx="100" cy="91" rx="34" ry="28" fill="none" stroke="${RED}" stroke-width="3"/>` : ""));
  const person = (x, y, s, fill) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${fill}"/><path d="M${x - s * 1.5} ${y + s * 4} q0 -${s * 2.8} ${s * 1.5} -${s * 2.8} q${s * 1.5} 0 ${s * 1.5} ${s * 2.8}z" fill="${fill}"/>`;
  const house = (x, y) => `<path d="M${x - 12} ${y} l12 -11 l12 11 v13 h-24z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><rect x="${x - 3}" y="${y + 4}" width="6" height="9" fill="${GOLD}"/>`;

  const A = {};
  A.k001 = letters("PERMA", 3);
  A.k005 = W(`<path d="M100 40 V118 M70 118 H130" stroke="${INK}" stroke-width="4" fill="none"/><g transform="rotate(-14 100 44)"><line x1="40" y1="44" x2="160" y2="44" stroke="${INK}" stroke-width="4"/>
    <path d="M40 44 l-16 34 h32z M160 44 l-16 34 h32z" fill="none" stroke="${INK}" stroke-width="1.5"/><path d="M22 78 a18 9 0 0 0 36 0z" fill="${RED}"/><path d="M142 78 a18 9 0 0 0 36 0z" fill="${TEAL}"/></g>` +
    T(36, 132, 14, "−€100", RED, `font-weight="bold"`) + T(164, 100, 14, "+€100", TEAL, `font-weight="bold"`));
  A.k007 = W(`<rect x="18" y="22" width="66" height="106" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/><line x1="51" y1="42" x2="51" y2="106" stroke="${INK}" stroke-width="4"/>
    <rect x="100" y="22" width="84" height="106" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/><line x1="120" y1="62" x2="120" y2="106" stroke="${INK}" stroke-width="4"/><line x1="142" y1="42" x2="142" y2="106" stroke="${INK}" stroke-width="4"/><line x1="164" y1="74" x2="164" y2="106" stroke="${INK}" stroke-width="4"/>` +
    T(120, 122, 12, "A") + T(142, 122, 12, "B") + T(164, 122, 12, "C"));
  (function () {
    const pts = [[100, 75], [60, 40], [140, 38], [45, 88], [155, 92], [82, 118], [124, 116], [100, 28], [30, 55], [172, 60], [70, 70], [132, 72]];
    const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 7], [2, 7], [1, 8], [3, 8], [2, 9], [4, 9], [5, 6], [0, 10], [0, 11], [10, 3], [11, 4]];
    A.k008 = W(links.map((l) => `<line x1="${pts[l[0]][0]}" y1="${pts[l[0]][1]}" x2="${pts[l[1]][0]}" y2="${pts[l[1]][1]}" stroke="${SOFT}" stroke-width="2"/>`).join("") +
      pts.map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="${k ? 7 : 10}" fill="${k ? BLUE : RED}"/>`).join(""));
    const a = [[40, 50], [62, 86], [30, 100], [70, 46]], b = [[150, 44], [168, 82], [134, 98], [128, 56]];
    const thick = (g) => g.map((p, i) => g.slice(i + 1).map((q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${INK}" stroke-width="3"/>`).join("")).join("");
    A.k013 = W(thick(a) + thick(b) + `<line x1="70" y1="46" x2="128" y2="56" stroke="${RED}" stroke-width="1.5" stroke-dasharray="5 4"/>` +
      a.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${BLUE}"/>`).join("") + b.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${TEAL}"/>`).join(""));
  })();
  A.k014 = W(axes + `<path d="M36 112 L176 28" stroke="${SOFT}" stroke-width="2" stroke-dasharray="5 4"/>` + T(104, 138, 11, "actual score") + T(16, 72, 11, "self-estimate", INK, `transform="rotate(-90 16 72)"`) + T(64, 70, 44, "?", RED, `font-weight="bold"`));
  A.k017 = W(`<path d="M20 120 C60 120 70 30 100 30 C130 30 140 120 180 120z" fill="#eadfc8" stroke="${INK}" stroke-width="2"/>` + [48, 74, 100, 126].map((x) => `<line x1="${x}" y1="24" x2="${x}" y2="124" stroke="${INK}" stroke-dasharray="4 3"/>`).join("") + `<path d="M20 120 C34 120 42 112 48 100 V120z" fill="${RED}"/>` + `<line x1="16" y1="120" x2="184" y2="120" stroke="${INK}" stroke-width="2"/>` + T(100, 140, 11, "time →"));
  A.k018 = letters("COMB", -1, [BLUE, TEAL, GOLD, RED]);
  A.k019 = W([0, 1, 2, 3, 4].map((k) => { const a0 = (k * 72 - 90 + 10) * Math.PI / 180, a1 = (k * 72 - 90 + 58) * Math.PI / 180, r = 46, cx = 100, cy = 75;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    return `<path d="M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}" fill="none" stroke="${[BLUE, TEAL, GOLD, RED, PURPLE][k]}" stroke-width="7" marker-end="url(#ah${k})"/><defs><marker id="ah${k}" markerWidth="4" markerHeight="4" refX="1" refY="2" orient="auto"><path d="M0 0 L4 2 L0 4z" fill="${[BLUE, TEAL, GOLD, RED, PURPLE][k]}"/></marker></defs>`; }).join(""));
  A.k023 = W(`<rect x="18" y="40" width="62" height="14" fill="#111"/><rect x="18" y="54" width="62" height="14" fill="#d00"/><rect x="18" y="68" width="62" height="14" fill="#ffce00"/><rect x="18" y="40" width="62" height="42" fill="none" stroke="${INK}"/>
    <rect x="120" y="40" width="62" height="14" fill="#d8232a"/><rect x="120" y="54" width="62" height="14" fill="#fff"/><rect x="120" y="68" width="62" height="14" fill="#d8232a"/><rect x="120" y="40" width="62" height="42" fill="none" stroke="${INK}"/>
    <rect x="40" y="98" width="18" height="18" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="142" y="98" width="18" height="18" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M145 107 l5 6 l9 -13" fill="none" stroke="${TEAL}" stroke-width="3"/>` + T(49, 134, 10, "opt in") + T(151, 134, 10, "opt out"));
  A.k037 = W(`<rect x="56" y="18" width="88" height="114" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="46" r="15" fill="none" stroke="${PURPLE}" stroke-width="2"/>` + T(100, 52, 18, "★", GOLD) + [74, 86, 98, 110, 120].map((y, k) => `<line x1="66" y1="${y}" x2="${k === 4 ? 110 : 134}" y2="${y}" stroke="${SOFT}" stroke-width="4"/>`).join(""));
  A.k041 = cal("DEADLINE", "34", true);
  A.k044 = W(person(100, 46, 17, "#b9a98c") + T(100, 112, 38, "?", "#fff", `font-weight="bold"`) + T(100, 142, 12, "Linda, 31"));
  A.k045 = W(Array.from({ length: 60 }, (_, k) => person(22 + (k % 12) * 14.2, 22 + Math.floor(k / 12) * 26, 3.2, k % 3 ? BLUE : TEAL)).join(""));
  A.k049 = W(Array.from({ length: 100 }, (_, k) => `<rect x="${42 + (k % 10) * 11.8}" y="${17 + Math.floor(k / 10) * 11.8}" width="9.6" height="9.6" rx="1.5" fill="#eadfc8" stroke="${INK}" stroke-width=".6"/>`).join(""));
  A.k053 = W(`<rect x="30" y="46" width="140" height="62" rx="6" fill="#cfe8c9" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="77" r="20" fill="none" stroke="${INK}" stroke-width="1.5"/>` + T(100, 85, 22, "€", INK, `font-weight="bold"`) + `<line x1="128" y1="34" x2="128" y2="120" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/>` + T(150, 132, 16, "?", RED, `font-weight="bold"`) + T(74, 132, 11, "you") + T(150, 30, 11, "stranger"));
  A.k061 = W(["E", "K", "4", "7"].map((c, k) => `<rect x="${18 + k * 43}" y="40" width="36" height="56" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(36 + k * 43, 80, 30, c, k < 2 ? RED : BLUE, `font-weight="bold"`)).join("") + T(100, 124, 11, "vowel → even number?"));
  A.k062 = W(`<rect x="60" y="30" width="80" height="84" rx="8" fill="#e8cf9c" stroke="#8b6f47" stroke-width="3"/><path d="M64 44 q36 -6 72 0 M64 100 q36 6 72 0" fill="none" stroke="#d6b97c" stroke-width="2"/>` + T(98, 96, 62, "K", INK, `font-weight="bold"`) + T(128, 106, 14, "5"));
  A.k066 = W(`<rect x="118" y="22" width="56" height="40" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="134" y="38" width="24" height="18" fill="none" stroke="${RED}" stroke-width="2"/><ellipse cx="146" cy="66" rx="18" ry="5" fill="none" stroke="${RED}" stroke-width="3"/><path d="M129 68 l6 26 h22 l6 -26 M136 70 l4 24 M146 71 v23 M156 70 l-4 24" fill="none" stroke="${INK}" stroke-width="1"/>
    <circle cx="60" cy="96" r="26" fill="#e07b2a" stroke="${INK}" stroke-width="2"/><path d="M34 96 H86 M60 70 V122 M42 78 q18 18 0 36 M78 78 q-18 18 0 36" fill="none" stroke="${INK}" stroke-width="1.5"/><path d="M74 62 q24 -34 60 -8" fill="none" stroke="${SOFT}" stroke-width="2" stroke-dasharray="4 4"/>`);
  A.k073 = W([0, 1, 2, 3, 4].map((k) => { const y0 = 24 + k * 21, y1 = y0 + 19, h0 = (y0 - 20) * 0.72, h1 = (y1 - 20) * 0.72;
    return `<path d="M${100 - h0} ${y0} H${100 + h0} L${100 + h1} ${y1} H${100 - h1}z" fill="${[RED, GOLD, TEAL, BLUE, PURPLE][k]}" opacity=".8" stroke="${INK}"/>`; }).join("") + T(100, 22, 14, "?", INK, `font-weight="bold"`));
  A.k075 = W([[44, 30, "€3"], [100, 42, "€6.50"], [156, 46, "€7"]].map((c, k) => `<path d="M${c[0] - c[1] / 2} ${104 - c[1] * 1.3} h${c[1]} l-${c[1] * 0.14} ${c[1] * 1.3} h-${c[1] * 0.72}z" fill="${k === 1 ? "#e8e0d0" : "#fff"}" stroke="${INK}" stroke-width="2"/>` + T(c[0], 124, 13, c[2], k === 1 ? RED : INK, `font-weight="bold"`)).join(""));
  A.k097 = W(`<circle cx="100" cy="75" r="52" fill="${GOLD}"/><path d="M100 75 V23 A52 52 0 0 1 100 127z" fill="${TEAL}"/><path d="M100 75 L69.4 32.9 A52 52 0 0 1 100 23z" fill="${RED}"/><circle cx="100" cy="75" r="52" fill="none" stroke="${INK}" stroke-width="2"/>` +
    T(126, 82, 15, "50%", "#fff", `font-weight="bold"`) + T(70, 96, 26, "?", "#fff", `font-weight="bold"`) + T(66, 22, 11, "10%"));
  A.k099 = W(axes + `<path d="M34 110 C80 100 130 60 176 30" fill="none" stroke="${TEAL}" stroke-width="3"/><path d="M34 96 H176" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="2 7"/>` + T(150, 30, 11, "income", TEAL) + T(120, 88, 16, "happiness ?", RED) + T(104, 138, 11, "decades →"));
  A.k102 = W([0, 1, 2, 3, 4].map((k) => `<rect x="34" y="${24 + k * 22}" width="132" height="13" rx="6" fill="#fff" stroke="${INK}"/><rect x="34" y="${24 + k * 22}" width="${[84, 50, 110, 66, 96][k]}" height="13" rx="6" fill="${[BLUE, TEAL, GOLD, RED, PURPLE][k]}"/>` + T(20, 35 + k * 22, 12, "?")).join(""));
  A.k107 = W(T(100, 68, 30, "7 2 9 4 1", INK, `font-weight="bold" letter-spacing="2"`) + T(100, 108, 30, "8 3 5 6 0", INK, `font-weight="bold" letter-spacing="2"`));
  A.k108 = W(axes + `<path d="M34 28 C50 86 90 104 176 110" fill="none" stroke="${RED}" stroke-width="3"/>` + T(104, 138, 11, "days →") + T(16, 72, 11, "remembered", INK, `transform="rotate(-90 16 72)"`));
  A.k109 = W([0, 1, 2].map((k) => `<rect x="${48 + k * 10}" y="${50 - k * 10}" width="94" height="62" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join("") + T(115, 72, 30, "?", BLUE, `font-weight="bold"`));
  A.k116 = W(`<rect x="14" y="44" width="172" height="62" rx="6" fill="#111"/>` + T(58, 84, 26, "KAR", "#6fe08a", `font-weight="bold" font-family="monospace"`) + T(140, 84, 26, "RDO", "#6fe08a", `font-weight="bold" font-family="monospace"`) + `<line x1="100" y1="50" x2="100" y2="100" stroke="#444"/>`);
  A.k118 = cal("JANUARY", "1");
  A.k122 = W(`<line x1="100" y1="78" x2="44" y2="44" stroke="${SOFT}" stroke-width="2"/><line x1="100" y1="78" x2="156" y2="44" stroke="${SOFT}" stroke-width="2"/><line x1="100" y1="78" x2="40" y2="110" stroke="${SOFT}" stroke-width="2"/><line x1="100" y1="78" x2="160" y2="110" stroke="${SOFT}" stroke-width="2" stroke-dasharray="4 4"/>` + house(44, 40) + house(156, 40) + house(40, 108) + person(100, 68, 8, RED) + T(162, 122, 22, "× ?", RED, `font-weight="bold"`));
  A.k124 = W(T(100, 90, 40, "B = MAP", INK, `font-weight="bold"`));
  A.k125 = letters("EAST", 3, [BLUE, TEAL, GOLD, "#999"]);
  A.k126 = W(`<rect x="34" y="40" width="132" height="80" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M34 42 L100 88 L166 42" fill="none" stroke="${INK}" stroke-width="2"/><rect x="138" y="48" width="20" height="22" fill="${RED}" opacity=".8"/>` + T(100, 112, 12, "TAX OFFICE", INK, `font-weight="bold" letter-spacing="1"`));
  A.k132 = W(`<rect x="92" y="16" width="16" height="12" fill="${INK}"/><circle cx="100" cy="82" r="50" fill="#fff" stroke="${INK}" stroke-width="4"/>` + Array.from({ length: 12 }, (_, k) => { const a = k * 30 * Math.PI / 180; return `<line x1="${100 + 42 * Math.sin(a)}" y1="${82 - 42 * Math.cos(a)}" x2="${100 + 47 * Math.sin(a)}" y2="${82 - 47 * Math.cos(a)}" stroke="${INK}" stroke-width="2"/>`; }).join("") + `<line x1="100" y1="82" x2="112" y2="44" stroke="${RED}" stroke-width="3"/><circle cx="100" cy="82" r="4" fill="${INK}"/>`);
  A.k135 = W(`<path d="M44 52 L70 30 H160 a8 8 0 0 1 8 8 V112 a8 8 0 0 1 -8 8 H70 L44 98z" fill="${GOLD}" stroke="${INK}" stroke-width="2" transform="rotate(-6 100 75)"/><circle cx="62" cy="76" r="6" fill="#fffaf0" stroke="${INK}"/>` + T(118, 90, 34, "€3.99", INK, `font-weight="bold" transform="rotate(-6 100 75)"`));
  ["k080", "k081", "k082", "k083", "k084", "k085", "k086"].forEach((id) => { A[id] = clipboard; });

  window.CARD_ART = A;
  window.CARD_ART_FMT = {
    // 1 to 10 dial for scale questions
    scale: W(`<path d="M30 112 A70 70 0 0 1 170 112" fill="none" stroke="${SOFT}" stroke-width="16"/><path d="M30 112 A70 70 0 0 1 65 51" fill="none" stroke="${TEAL}" stroke-width="16"/><path d="M135 51 A70 70 0 0 1 170 112" fill="none" stroke="${RED}" stroke-width="16"/><path d="M65 51 A70 70 0 0 1 135 51" fill="none" stroke="${GOLD}" stroke-width="16"/>
      <line x1="100" y1="112" x2="128" y2="58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="112" r="8" fill="${INK}"/>` + T(28, 136, 15, "1", INK, `font-weight="bold"`) + T(172, 136, 15, "10", INK, `font-weight="bold"`)),
    // two doors for either/or questions
    choice: W([[58, BLUE, "A"], [142, PURPLE, "B"]].map((d) => `<rect x="${d[0] - 28}" y="26" width="56" height="100" rx="4" fill="${d[1]}" stroke="${INK}" stroke-width="2"/><rect x="${d[0] - 20}" y="34" width="40" height="38" fill="none" stroke="#fff" opacity=".5"/><circle cx="${d[0] + 18}" cy="82" r="4" fill="${GOLD}"/>` + T(d[0], 112, 22, d[2], "#fff", `font-weight="bold"`)).join("") + T(100, 84, 22, "?", INK, `font-weight="bold"`))
  };
})();
