/* Behave! game engine.
   Content lives in js/i18n.js (interface text), js/regions.js (map), and cards/*.js (cards).
   Private answers all go through collectPrivate(), so a phone-based version can replace it later. */
(function () {
  "use strict";

  // ---------- constants ----------
  const N_SQUARES = 50;              // index 0 = start, 49 = finish
  const PLAYER_COLORS = ["#d7263d", "#1b998b", "#f4a300", "#6a4c93"];
  const PAWNS = [
    { id: "rat_coat", emoji: "🐀", name: { en: "Lab rat in a lab coat", es: "Rata de laboratorio con bata", de: "Laborratte im Kittel", ro: "Șobolan de laborator în halat" } },
    { id: "rat_glasses", emoji: "🐁", name: { en: "Lab rat in tiny glasses", es: "Rata con gafitas", de: "Laborratte mit Brille", ro: "Șobolan cu ochelari" } },
    { id: "rat_clipboard", emoji: "🐭", name: { en: "Lab rat with clipboard", es: "Rata con portapapeles", de: "Laborratte mit Klemmbrett", ro: "Șobolan cu clipboard" } },
    { id: "bell", emoji: "🔔", name: { en: "Pavlov's bell", es: "La campana de Pávlov", de: "Pawlows Glocke", ro: "Clopoțelul lui Pavlov" } },
    { id: "marshmallow", emoji: "🍡", name: { en: "Half-eaten marshmallow", es: "Malvavisco mordido", de: "Angebissenes Marshmallow", ro: "Bezea mușcată" } },
    { id: "brain", emoji: "🧠", name: { en: "Brain in a jar", es: "Cerebro en un frasco", de: "Gehirn im Glas", ro: "Creier în borcan" } },
    { id: "couch", emoji: "🛋️", name: { en: "Freud's couch", es: "El diván de Freud", de: "Freuds Couch", ro: "Canapeaua lui Freud" } },
    { id: "pill", emoji: "💊", name: { en: "Placebo pill", es: "Pastilla placebo", de: "Placebo-Pille", ro: "Pastilă placebo" } },
    { id: "inkblot", emoji: "🦋", name: { en: "Rorschach inkblot", es: "Mancha de Rorschach", de: "Rorschach-Klecks", ro: "Pată Rorschach" } },
    { id: "whoopee", emoji: "💨", name: { en: "Whoopee cushion", es: "Cojín de pedorretas", de: "Furzkissen", ro: "Pernuță cu pârțuri" } },
    { id: "pvalue", emoji: "📉", name: { en: "p = 0.049", es: "p = 0,049", de: "p = 0,049", ro: "p = 0,049" } }
  ];
  const EXPERIMENTS = ["ultimatum", "pd", "marshmallow", "bystander", "helpless", "replication", "placebo"];
  const IMG_V = 11;                   // raise when a card picture is replaced, so browsers fetch the new one
  const MODAL_ARM_MS = 600;          // buttons on a newly shown card ignore taps for this long
  const STEP_MS = 420;               // time a pawn takes per square when it moves
  const LAND_PAUSE_MS = 2000;        // pause between landing on a square and showing its card
  const SPICY_SHARE = 0.25;          // share of K/F draws taken from the spicy pool when spicy > 0
  const LS_GAME = "behave_game_v1", LS_USED = "behave_used_v1", LS_SETTINGS = "behave_settings_v1", LS_BEST = "behave_solo_best_v1";

  // ---------- state ----------
  let S = null;          // game state (saved)
  let settings = loadSettings();
  let busy = false;      // true while a turn is running

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const rand = (n) => Math.floor(Math.random() * n);
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function loadSettings() {
    const d = { lang: "en", spelling: "UK", spicy: 0, mute: false, experiments: true, betting: true, shuffle: true, timeLimit: 45, countdown: false, countdownSecs: 45,
      players: [{ name: "", pawn: "rat_coat" }, { name: "", pawn: "brain" }, { name: "", pawn: "bell" }, { name: "", pawn: "whoopee" }] };
    try { Object.assign(d, JSON.parse(localStorage.getItem(LS_SETTINGS) || "{}")); } catch (e) {}
    d.experiments = d.experiments === true ? 1 : (+d.experiments || 0); // 0 none, 1 some, 2 lots (older saves stored true/false)
    return d;
  }
  function saveSettings() { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }
  function saveGame() { if (S) { S.savedAt = Date.now(); localStorage.setItem(LS_GAME, JSON.stringify(S)); } }

  // British/American spelling: "[colour|color]" -> one of the two.
  function sp(text) {
    if (text == null) return "";
    return String(text).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, uk, us) => (settings.spelling === "US" ? us : uk));
  }
  // Interface text
  function t(key, vars) {
    const L = window.I18N[settings.lang] || {};
    let s = L[key] != null ? L[key] : (window.I18N.en[key] != null ? window.I18N.en[key] : key);
    s = sp(s);
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  const pawnOf = (id) => PAWNS.find((p) => p.id === id) || PAWNS[0];
  function pawnHtml(pl, size) {
    const p = pawnOf(pl.pawn);
    return `<span class="pawnicon" style="--c:${pl.color};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.6)}px">` +
      `<img src="images/pawns/${p.id}.png" alt="" onerror="this.remove()"><span>${p.emoji}</span></span>`;
  }
  const pname = (i) => esc(S.players[i].name);

  // ---------- cards ----------
  // Base cards come from cards/en.js; other languages override text by id.
  function allCards() { return window.CARDS || []; }
  function localize(card) {
    const tr = (window.CARD_TEXT && window.CARD_TEXT[settings.lang] && window.CARD_TEXT[settings.lang][card.id]) || {};
    const c = Object.assign({}, card, tr);
    ["q", "exp", "research", "src"].forEach((k) => { if (c[k]) c[k] = sp(c[k]); });
    if (c.opts) c.opts = c.opts.map(sp);
    return c;
  }
  function usedSet() { try { return new Set(JSON.parse(localStorage.getItem(LS_USED) || "[]")); } catch (e) { return new Set(); } }
  function markUsed(id) { const u = usedSet(); u.add(id); localStorage.setItem(LS_USED, JSON.stringify([...u])); }
  let forceCard = null; // test hook: id of the next card to draw
  function drawCard(type) {
    if (forceCard) { const f = allCards().find((c) => c.id === forceCard); forceCard = null; if (f) return localize(f); }
    const used = usedSet();
    const inGame = new Set(S.drawn);
    let useSpicy = settings.spicy > 0 && (type === "K" || type === "F") && Math.random() < SPICY_SHARE;
    const pool = (spicy) => allCards().filter((c) => c.t === type && !inGame.has(c.id) &&
      (spicy ? (c.spice || 0) > 0 && c.spice <= settings.spicy : !(c.spice > 0)) &&
      (type !== "F" || c.fmt !== "player" || S.players.length >= 3));
    let cands = pool(useSpicy);
    if (useSpicy && !cands.length) cands = pool(false);
    let fresh = cands.filter((c) => !used.has(c.id));
    if (!fresh.length) {
      // this category is exhausted: forget its history and start again
      const ids = new Set(cands.map((c) => c.id));
      localStorage.setItem(LS_USED, JSON.stringify([...used].filter((id) => !ids.has(id))));
      fresh = cands;
    }
    if (!fresh.length) return null;
    const card = fresh[rand(fresh.length)];
    markUsed(card.id); S.drawn.push(card.id);
    return localize(card);
  }
  // Card pictures live in images/cards/<card id>.jpg. Faux Pas cards always try one;
  // other cards only when they carry img:true (or an explicit file name).
  function cardImg(card, subject) {
    let file = null;
    if (typeof card.img === "string") file = card.img.replace(/\.png$/, ".jpg");
    else if (card.img || card.t === "X") file = card.id + ".jpg";
    // Knowledge cards get a small picture on the right with the question wrapping round it
    if (file) return `<div class="cardimg${card.t === "K" ? " side" : ""}"><img src="images/cards/${file}?v=${IMG_V}" alt="" onerror="this.parentNode.remove()"></div>`;
    // no photograph: a drawing for this card, or (Know Your Friends) the pawns being judged or a shared icon
    const art = (window.CARD_ART || {})[card.id];
    if (art) return `<div class="cardimg side art">${art}</div>`;
    if (card.t === "F" && S) {
      if (card.fmt === "player" && subject != null) {
        const others = S.players.map((p, k) => k).filter((k) => k !== subject);
        return `<div class="cardimg side art pawnsart">${others.map((k) => pawnHtml(S.players[k], others.length > 2 ? 62 : 84)).join("")}</div>`;
      }
      const fa = (window.CARD_ART_FMT || {})[card.fmt === "scale" ? "scale" : "choice"];
      if (fa && card.fmt !== "player") return `<div class="cardimg side art">${fa}</div>`;
    }
    return "";
  }
  let curExp = null; // experiment currently being played, for its picture

  // ---------- board ----------
  const SOLO_EXPERIMENTS = ["placebo", "replication", "helpless"]; // experiments that work with one player
  function buildSquares(experimentsOn, solo) {
    // 48 playable squares: 10 F, 5 X, E by setting (none 0, some 3, lots 7; one-player 2 and 4), the rest K
    const level = experimentsOn === true ? 1 : (+experimentsOn || 0);
    const nE = [0, solo ? 2 : 3, solo ? 4 : 7][level];
    let types = [].concat(Array(33 - nE).fill("K"), Array(10).fill("F"), Array(5).fill("X"), Array(nE).fill("E"));
    // spread types: try shuffles until no two X or E are adjacent and no F triples
    let best = null;
    for (let tries = 0; tries < 6000; tries++) {
      const s = shuffle(types);
      let ok = true;
      for (let i = 1; i < s.length; i++) {
        if ((s[i] === "X" || s[i] === "E") && (s[i - 1] === "X" || s[i - 1] === "E")) { ok = false; break; }
        if (s[i] === "F" && s[i - 1] === "F") { ok = false; break; }
      }
      if (ok) { best = s; break; }
    }
    best = best || shuffle(types);
    if (solo) best = best.map((x) => (x === "F" ? "K" : x)); // nobody to predict in a one-player game
    const exps = shuffle(solo ? SOLO_EXPERIMENTS : EXPERIMENTS);
    let ei = 0;
    const sq = [{ type: "S" }];
    best.forEach((ty) => sq.push(ty === "E" ? { type: "E", exp: exps[ei++ % exps.length] } : { type: ty }));
    sq.push({ type: "G" });
    return sq;
  }
  // Each new game assigns experiment squares a fresh experiment so all seven appear across games.

  function squarePos(i) {
    // serpentine across a 1600 x 1000 map, 5 rows of 10, with a gentle wave
    const row = Math.floor(i / 10), col = i % 10;
    const x0 = 150, dx = 145;
    const x = row % 2 === 0 ? x0 + col * dx : x0 + (9 - col) * dx;
    const y = 120 + row * 190 + Math.sin((x / 1600) * Math.PI * 3 + row) * 22;
    return { x, y };
  }
  const TYPE_STYLE = {
    K: { fill: "#2f6fd6", icon: "?" }, F: { fill: "#8e44ad", icon: "👥" }, X: { fill: "#e67e22", icon: "😳" },
    E: { fill: "#27ae60", icon: "🧪" }, S: { fill: "#555", icon: "" }, G: { fill: "#c9a400", icon: "★" }
  };

  function regionLabel(r) {
    const lang = settings.lang;
    const name = r.german ? r.name.de : (r.name[lang] || r.name.en);
    const gloss = r.german && lang !== "de" && r.gloss ? (r.gloss[lang] || r.gloss.en) : "";
    const route = r.route ? (r.route[lang] || r.route.en) : "";
    return { name: sp(name), gloss: sp(gloss), route };
  }
  function renderBoard() {
    const svg = $("#board");
    const regions = window.REGIONS || [], terrain = window.TERRAIN || {};
    let h = `<defs><filter id="blur"><feGaussianBlur stdDeviation="26"/></filter>
      <pattern id="paper" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f3ead7"/><circle cx="6" cy="8" r="1" fill="#e2d6bb"/><circle cx="26" cy="30" r="1.2" fill="#e5d9c0"/></pattern></defs>
      <rect x="0" y="0" width="1600" height="1000" fill="url(#paper)"/>
      <image href="images/map.jpg" x="0" y="0" width="1600" height="1000" preserveAspectRatio="none"/>
      <rect x="0" y="0" width="1600" height="1000" fill="#f6eedb" opacity="0.18"/>`;
    const hasMap = !!window.MAP_IMAGE;
    const span = (r) => { const pts = []; for (let i = r.from; i <= r.to; i++) pts.push(squarePos(i));
      return { pts, x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y: pts.reduce((a, p) => a + p.y, 0) / pts.length }; };
    // region colour fields
    regions.forEach((r) => { const s = span(r);
      if (!hasMap) h += `<ellipse cx="${(s.x0 + s.x1) / 2}" cy="${s.y + 10}" rx="${(s.x1 - s.x0) / 2 + 95}" ry="92" fill="${r.color}" opacity="0.6" filter="url(#blur)"/>`; });
    // mountains and scenery
    regions.forEach((r, ri) => { const s = span(r), ter = terrain[r.terrain] || { deco: [] };
      if (hasMap) return;
      if (ter.mountains) {
        for (let k = 0; k < 4; k++) {
          const mx = s.x0 + 30 + k * (s.x1 - s.x0 - 60) / 3, base = s.y + 60, ht = 80 + ((k * 37 + ri * 13) % 35);
          h += `<path d="M${mx - 60} ${base} L${mx} ${base - ht} L${mx + 60} ${base} Z" fill="#8a97a8" opacity="0.35"/>`;
          h += `<path d="M${mx - 22} ${base - ht + 31} L${mx} ${base - ht} L${mx + 22} ${base - ht + 31} L${mx + 8} ${base - ht + 24} L${mx - 6} ${base - ht + 33} Z" fill="#fff" opacity="0.8"/>`;
        }
      }
      ter.deco.forEach((e, k) => {
        const a = s.pts[Math.min(k, s.pts.length - 2)], b = s.pts[Math.min(k + 1, s.pts.length - 1)];
        h += `<text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 + 44}" text-anchor="middle" font-size="22" opacity="0.8">${e}</text>`;
      });
    });
    // trail
    let d = ""; for (let i = 0; i < N_SQUARES; i++) { const p = squarePos(i); d += (i ? "L" : "M") + p.x + " " + p.y + " "; }
    h += `<path d="${d}" fill="none" stroke="#f4ead2" stroke-width="50" stroke-linejoin="round" stroke-linecap="round" opacity="0.75"/>`;
    h += `<path d="${d}" fill="none" stroke="#8b6f47" stroke-width="54" stroke-linejoin="round" stroke-linecap="round" opacity="0.25"/>`;
    h += `<path d="${d}" fill="none" stroke="#8b6f47" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.6"/>`;
    let tips = "";
    // region labels: route above, landmark name, and an "i" that reveals the translation or remark
    regions.forEach((r, ri) => { const s = span(r), L = regionLabel(r), x = (s.x0 + s.x1) / 2, top = Math.min(...s.pts.map((p) => p.y));
      let name = L.name, remark = L.gloss;
      const m = name.match(/^(.*?) \((.*)\)$/); if (m) { name = m[1]; remark = remark || m[2]; }
      const yName = top - 52;
      const w = Math.max(name.length * 14.5 + (remark ? 40 : 0), L.route.length * 11) + 30;
      h += `<rect x="${x - w / 2}" y="${yName - 46}" width="${w}" height="56" rx="12" fill="#f6eedb" opacity="0.82"/>`;
      if (L.route) h += `<text x="${x}" y="${yName - 26}" class="regroute" text-anchor="middle">${esc(L.route)}</text>`;
      h += `<text x="${remark ? x - 18 : x}" y="${yName}" class="regname" text-anchor="middle">${esc(name)}</text>`;
      if (remark) {
        const ix = x - 18 + name.length * 7.3 + 22, iy = yName - 8;
        h += `<g class="reginfo" data-tip="tip${ri}" style="cursor:pointer"><circle cx="${ix}" cy="${iy}" r="16" fill="transparent"/><circle cx="${ix}" cy="${iy}" r="11" fill="#fff" stroke="#2f6fd6" stroke-width="2"/>` +
          `<text x="${ix}" y="${iy + 5}" text-anchor="middle" font-size="15" font-style="italic" font-weight="bold" fill="#2f6fd6" font-family="Georgia, serif">i</text></g>`;
        const tw = remark.length * 9.8 + 30;
        tips += `<g id="tip${ri}" class="regtip" style="display:none"><rect x="${x - tw / 2}" y="${yName + 8}" width="${tw}" height="34" rx="10" fill="#fff" stroke="#2f6fd6" stroke-width="2"/>` +
          `<text x="${x}" y="${yName + 31}" class="reggloss" text-anchor="middle">${esc(remark)}</text></g>`;
      }
    });
    h += `<g id="steps"></g>`;
    // squares
    S.squares.forEach((s, i) => {
      const p = squarePos(i), st = TYPE_STYLE[s.type];
      const r = s.type === "S" || s.type === "G" ? 44 : 30;
      h += `<g class="sq" data-i="${i}"><circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${st.fill}" stroke="#fff" stroke-width="4"/>`;
      if (s.type === "S" || s.type === "G") {
        const label = s.type === "S" ? t("start2") : t("finish");
        h += `<text x="${p.x}" y="${p.y + 8}" text-anchor="middle" class="sqicon">${s.type === "G" ? "★" : "▶"}</text>`;
        const lx = p.x + (s.type === "S" ? 20 : -10), lw = label.length * 11 + 24;
        h += `<rect x="${lx - lw / 2}" y="${p.y + 50}" width="${lw}" height="28" rx="10" fill="#f6eedb" opacity="0.85"/>`;
        h += `<text x="${lx}" y="${p.y + 70}" text-anchor="middle" class="sqlabel">${esc(label)}</text>`;
      } else {
        h += `<text x="${p.x}" y="${p.y + 9}" text-anchor="middle" class="sqicon">${st.icon}</text>`;
      }
      h += `</g>`;
    });
    h += `<g id="pawns"></g>` + tips;
    svg.innerHTML = h;
    svg.querySelectorAll(".reginfo").forEach((el) => el.addEventListener("click", (e) => {
      e.stopPropagation(); const tip = svg.querySelector("#" + el.dataset.tip);
      tip.style.display = tip.style.display === "none" ? "" : "none";
    }));
    renderSteps(); renderPawns();
  }

  // ---------- footsteps ----------
  // Each player keeps a list of moves {from, to}. Forward moves leave prints along the trail in the
  // player's own lane; backward moves leave prints on a loop outside the trail.
  function pathPoint(f) {
    const i = Math.max(0, Math.min(N_SQUARES - 2, Math.floor(f))), u = f - i;
    const a = squarePos(i), b = squarePos(i + 1);
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    return { x: a.x + dx * u, y: a.y + dy * u, tx: dx / len, ty: dy / len };
  }
  function renderSteps() {
    const g = $("#steps"); if (!g || !S) return;
    let h = "";
    S.players.forEach((pl, pi) => {
      const lane = (pi - (S.players.length - 1) / 2) * 7;
      (pl.trail || []).forEach((mv) => {
        if (mv.from === mv.to) return;
        const back = mv.to < mv.from, n = Math.max(2, Math.round(Math.abs(mv.to - mv.from) * 3.5));
        for (let k = 1; k < n; k++) {
          const f = mv.from + (mv.to - mv.from) * (k / n);
          const p = pathPoint(f);
          // backward prints swing out in an arc beside the trail
          const bulge = back ? 30 + 26 * Math.sin(Math.PI * k / n) : 0;
          const side = (k % 2 ? 1 : -1) * 4;
          const off = lane + bulge + side;
          const x = p.x - p.ty * off, y = p.y + p.tx * off;
          let ang = Math.atan2(p.ty, p.tx) * 180 / Math.PI + 90;
          if (back) ang += 180;
          h += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="6" fill="${pl.color}" opacity="0.85" transform="rotate(${ang.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        }
      });
    });
    g.innerHTML = h;
  }
  function renderPawns() {
    const g = $("#pawns"); if (!g) return;
    let h = "";
    const byPos = {};
    S.players.forEach((pl, i) => { (byPos[pl.pos] = byPos[pl.pos] || []).push(i); });
    S.players.forEach((pl, i) => {
      const p = squarePos(pl.pos), group = byPos[pl.pos], k = group.indexOf(i), n = group.length;
      const off = n > 1 ? (k - (n - 1) / 2) * 40 : 0;
      const x = p.x + off - 35, y = p.y - 62;
      const pw = pawnOf(pl.pawn);
      h += `<g class="pawn ${i === S.turn ? "active" : ""}" transform="translate(${x},${y}) scale(1.35)">
        <circle class="halo" cx="26" cy="26" r="36" fill="${pl.color}" style="animation-delay:${-i * 0.45}s"/>
        <circle cx="26" cy="26" r="27" fill="#fff" stroke="${pl.color}" stroke-width="6"/>
        <text x="26" y="36" text-anchor="middle" font-size="28">${pw.emoji}</text>
        <image href="images/pawns/${pw.id}.png" x="2" y="2" width="48" height="48" clip-path="circle(24px at 24px 24px)" onerror="this.remove()"/>
      </g>`;
    });
    g.innerHTML = h;
  }

  function renderPanel() {
    const list = $("#playerlist");
    list.innerHTML = S.players.map((pl, i) => `
      <div class="pl ${i === S.turn ? "active" : ""}" style="--c:${pl.color}">
        <span class="marker ${S.answered && S.answered[i] ? "green" : ""}"></span>
        ${pawnHtml(pl, 40)}
        <span class="plname">${esc(pl.name)}</span>
        <span class="plpos">${pl.pos}/${N_SQUARES - 1}${S.solo ? ` · ${t("points", { n: pl.stats.points || 0 })}` : ""}</span>
        ${pl.stuck ? `<span class="badge">${t("stuckBadge")}</span>` : ""}
        ${pl.marshmallow ? `<span class="badge">${t("waitingBadge")}</span>` : ""}
      </div>`).join("");
    $("#turnlabel").textContent = S.winner == null ? t("turnOf", { name: S.players[S.turn].name }) : "";
    $("#spintext").textContent = t("tapToSpin");
  }
  function setAnswered(i, v) { S.answered = S.answered || {}; S.answered[i] = v; renderPanel(); }
  function clearAnswered() { S.answered = {}; renderPanel(); }

  // ---------- timer ----------
  function tickTimer() {
    if (!S || pausedAt) return;
    const ms = Date.now() - S.startTime - (S.pausedMs || 0);
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
    $("#timer").textContent = `${t("elapsed")} ${m}:${String(s).padStart(2, "0")}`;
    if (S.winner == null && $("#setup").classList.contains("hidden")) saveGame(); // keeps the saved clock current
  }
  setInterval(tickTimer, 1000);

  // ---------- modal ----------
  // show(html, buttons) -> Promise resolving to the value of the clicked button.
  function show(html, buttons, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      const m = $("#modal"), box = $("#modalbox");
      let closed = false;
      const finish = async (v) => { if (closed) return; closed = true; m.classList.remove("open"); await flushMoves(); resolve(v); };
      box.className = "modalbox " + (opts.cls || "");
      box.innerHTML = html + (buttons && buttons.length ? `<div class="btns ${opts.btnCls || ""}">` + buttons.map((b, k) =>
        `<button class="btn ${b.cls || ""}" data-k="${k}" ${b.style ? `style="${b.style}"` : ""}>${b.label}</button>`).join("") + "</div>" : "");
      m.classList.add("open");
      box.querySelectorAll("[data-toggle]").forEach((el) => el.addEventListener("click", () => {
        const tgt = box.querySelector(el.dataset.toggle); tgt.classList.toggle("hidden");
      }));
      box.querySelectorAll("[data-gl]").forEach((el) => el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const g = box.querySelector(".glbox"); if (!g) return;
        const same = g.dataset.k === el.dataset.gl && !g.classList.contains("hidden");
        g.dataset.k = el.dataset.gl; g.innerHTML = glossHtml(el.dataset.gl); g.classList.toggle("hidden", same);
      }));
      // Optional answer countdown. opts.clock = { left: ms } is shared by the screens of one question, so the
      // time keeps running from the bet to the answer. With opts.expire set, running out answers with that value;
      // without it the clock only shows that time is up.
      if (opts.clock) {
        const cd = document.createElement("div"); cd.className = "cd"; box.insertBefore(cd, box.querySelector(".btns"));
        let last = Date.now(), beeped = 99;
        const paint = () => {
          const secs = Math.max(0, Math.ceil(opts.clock.left / 1000));
          cd.textContent = secs > 0 ? `⏱ ${secs}` : `⏱ ${t("timesUp")}`;
          cd.classList.toggle("low", secs <= 5);
          if (secs <= 5 && secs > 0 && secs < beeped) { beeped = secs; sndTick(); }
        };
        paint();
        const iv = setInterval(() => {
          const now = Date.now();
          if (closed || !box.contains(cd)) { clearInterval(iv); return; }
          if (!pausedAt) opts.clock.left -= now - last;
          last = now; paint();
          if (opts.clock.left <= 0) { clearInterval(iv); if (opts.expire !== undefined) finish(opts.expire); }
        }, 200);
      }
      // Ignore taps for a moment after a card appears, so the second half of a double click
      // (or a held finger) on the previous card cannot choose a button on this one unseen.
      const openedAt = Date.now();
      box.querySelectorAll(".btns .btn").forEach((el) => el.addEventListener("click", () => {
        if (Date.now() - openedAt < MODAL_ARM_MS) return;
        const b = buttons[+el.dataset.k];
        if (b.keepOpen) { b.onClick && b.onClick(el); return; }
        finish(b.value);
      }));
      if (opts.onOpen) opts.onOpen(box, finish);
    });
  }
  const ok = (html, label) => show(html, [{ label: label || t("continue"), value: true, cls: "primary" }]);
  // Permanent card number shown in the corner, so players can say "remove card 312".
  function cardNo(card) {
    if (!card || !card.id) return "";
    const base = { k: 0, f: 300, x: 500 }[card.id[0]] || 0;
    const n = parseInt(card.id.slice(1), 10);
    if (card.id[0] === "f" && n >= 200) return 200 + n; // spicy Know Your Friends cards: 400+, clear of Faux Pas (500+)
    return base + n;
  }
  function header(type, extra, card) {
    const st = TYPE_STYLE[type], no = cardNo(card);
    const pic = type === "E" && curExp ? `<div class="cardimg"><img src="images/exp/${curExp}.jpg" alt="" onerror="this.parentNode.remove()"></div>` : "";
    return `<div class="cardhead" style="background:${st.fill}"><span>${st.icon}</span> ${t("type" + type)}${extra ? " · " + extra : ""}${no ? `<span class="cardno">${no}</span>` : ""}</div>` + pic;
  }
  // The question, with a small "i" after each technical term listed for this card in js/glossary.js.
  function qText(c) {
    const keys = (window.CARD_GLOSS || {})[c.id] || [], G = window.GLOSSARY || {};
    const q = String(c.q), low = q.toLowerCase(), marks = [], loose = [];
    const btn = (k) => `<span class="info gl" data-gl="${k}" role="button" aria-label="info">i</span>`;
    keys.forEach((k) => {
      const e = G[k] && (G[k][settings.lang] || G[k].en);
      if (!e) return;
      let at = -1;
      for (const m of e.m || []) { const p = low.indexOf(sp(m).toLowerCase()); if (p >= 0) { at = p + sp(m).length; break; } }
      if (at >= 0 && !marks.some((x) => x.at === at)) marks.push({ at, k }); else loose.push(k);
    });
    marks.sort((a, b) => a.at - b.at);
    let html = "", from = 0;
    marks.forEach((x) => { html += esc(q.slice(from, x.at)) + btn(x.k); from = x.at; });
    html += esc(q.slice(from));
    loose.forEach((k) => { html += ` <span class="glchip">${esc(sp((G[k][settings.lang] || G[k].en).n))}${btn(k)}</span>`; });
    return `<p class="q">${html}</p>` + (keys.length ? `<div class="infotext glbox hidden"></div>` : "");
  }
  function glossHtml(k) {
    const e = window.GLOSSARY[k][settings.lang] || window.GLOSSARY[k].en;
    return `<b>${esc(sp(e.n))}:</b> ${esc(sp(e.d))}`;
  }
  // A source line with each reference linked to the study where an address is known (js/refs.js).
  function srcHtml(src) {
    const urls = window.REF_URLS || {};
    return String(src).split("; ").map((ref) =>
      urls[ref] ? `<a href="${esc(urls[ref])}" target="_blank" rel="noopener">${esc(ref)}</a>` : esc(ref)).join("; ");
  }
  function researchBlock(text, src) {
    if (!text) return "";
    return `<button class="btn ghost" data-toggle="#research">${t("researchBtn")}</button>
      <div id="research" class="research hidden">${esc(text)}${src ? `<div class="src">${t("source")}: ${srcHtml(src)}</div>` : ""}</div>`;
  }

  // ---------- private answers ----------
  // The single entry point for answers others must not see. A phone version would replace this function.
  async function collectPrivate(playerIdx, questionHtml, options) {
    await show(`<div class="pass" style="--c:${S.players[playerIdx].color}">${pawnHtml(S.players[playerIdx], 90)}
      <h2>${t("passTo", { name: pname(playerIdx) })}</h2></div>`,
      [{ label: t("imReady", { name: pname(playerIdx) }), value: true, cls: "primary big" }], { cls: "passbox" });
    const opts = settings.shuffle ? shuffle(options) : options;
    const value = await show(`${questionHtml}<p class="note">${t("privateNote")}</p>`,
      opts.map((o) => ({ label: o.label, value: o.value, cls: "private" })), { btnCls: options.length > 4 ? "grid" : "", clock: newClock() });
    setAnswered(playerIdx, true);
    await show(`<div class="pass"><div class="tick">✓</div><h2>${t("recorded")}</h2></div>`,
      [{ label: t("continue"), value: true, cls: "primary" }], { cls: "passbox" });
    return value;
  }

  // ---------- movement ----------
  async function moveBy(i, n, silent) {
    const pl = S.players[i];
    const target = Math.max(0, Math.min(N_SQUARES - 1, pl.pos + n));
    const step = target > pl.pos ? 1 : -1;
    pl.trail = pl.trail || [];
    const mv = { from: pl.pos, to: pl.pos }; if (target !== pl.pos) pl.trail.push(mv);
    while (pl.pos !== target) { pl.pos += step; mv.to = pl.pos; renderSteps(); renderPawns(); if (!silent) sndStep(); await sleep(silent ? 90 : STEP_MS); }
    renderPanel(); saveGame();
    if (pl.pos === N_SQUARES - 1 && S.winner == null) S.winner = i;
  }
  // Card results are announced first; the pawns move only after that message is closed,
  // so the table can watch them go. applyMoves() queues the moves and returns the text to show.
  async function applyMoves(moves) {
    const lines = [];
    S.moveQueue = S.moveQueue || [];
    for (const mv of moves) {
      if (!mv.n) continue;
      S.moveQueue.push({ i: mv.i, n: mv.n });
      lines.push(mv.n > 0 ? t("moveForward", { name: pname(mv.i), n: mv.n }) : t("moveBack", { name: pname(mv.i), n: -mv.n }));
    }
    saveGame();
    return lines.length ? lines.join("<br>") : t("noMove");
  }
  async function flushMoves(instant) {
    if (!S || !S.moveQueue || !S.moveQueue.length) return false;
    if (!instant) await sleep(500);
    while (S.moveQueue.length) {
      const mv = S.moveQueue[0];
      await moveBy(mv.i, mv.n, instant);
      S.moveQueue.shift(); saveGame();
      if (!instant) await sleep(500);
    }
    if (!instant) await sleep(700);
    return true;
  }

  // ---------- spinner ----------
  // Old board-game spinner: the dial stays still and the arrow turns about a brass grommet.

  // ---------- Sound (synthesised with Web Audio, no files) and fireworks ----------
  let actx = null, mediaSet = false;
  // iPhones and iPads treat Web Audio as "ambient" sound: it is silenced by the silent switch and is not
  // sent to a TV over AirPlay or screen mirroring. Declaring the page's audio as media playback fixes both.
  // Older iOS versions lack that setting; there a silent looping audio element has the same effect.
  function asMedia() {
    if (mediaSet) return; mediaSet = true;
    try {
      if (navigator.audioSession) { navigator.audioSession.type = "playback"; return; }
      if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !("ontouchend" in document)) return;
      const n = 4410, b = new Uint8Array(44 + n), v = new DataView(b.buffer); // half a second of silence, 8-bit mono WAV
      "RIFF".split("").forEach((c, k) => b[k] = c.charCodeAt(0)); v.setUint32(4, 36 + n, true);
      "WAVEfmt ".split("").forEach((c, k) => b[8 + k] = c.charCodeAt(0)); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8820, true); v.setUint32(28, 8820, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      "data".split("").forEach((c, k) => b[36 + k] = c.charCodeAt(0)); v.setUint32(40, n, true); b.fill(128, 44);
      const el = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/wav" })));
      el.loop = true; el.setAttribute("playsinline", ""); el.play().catch(() => { mediaSet = false; });
    } catch (e) {}
  }
  function audio() {
    if (settings.mute) return null;
    asMedia();
    try {
      if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
      if (actx.state === "suspended") actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  // phones only allow sound after a touch, so wake the audio on the first tap
  document.addEventListener("pointerdown", () => { audio(); }, { passive: true });
  function tone(freq, at, dur, type, vol, slideTo) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + at;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const sndTick = (at, vol) => { tone(1900, at || 0, 0.03, "square", vol || 0.07, 900); };
  const sndStep = () => { tone(520, 0, 0.07, "triangle", 0.28, 180); tone(1400, 0, 0.02, "square", 0.05); };
  function sndSpin() {
    // ratchet clicks that slow down with the arrow over 2.8 seconds
    let at = 0, gap = 0.045;
    while (at < 2.75) { sndTick(at, 0.08); at += gap; gap *= 1.09; }
  }
  // Winner music: a recorded trumpet fanfare (audio/win.mp3), played through the same audio context as the
  // other sounds so that it obeys the mute button. If the file has not loaded, the synthesised jingle plays.
  let winBuf = null, winLoading = false;
  function loadWin() {
    const a = audio(); if (!a || winBuf || winLoading) return;
    winLoading = true;
    fetch("audio/win.mp3?v=1").then((r) => r.arrayBuffer())
      .then((d) => new Promise((ok, no) => a.decodeAudioData(d, ok, no)))
      .then((b) => { winBuf = b; }).catch(() => { winLoading = false; });
  }
  document.addEventListener("pointerdown", loadWin, { passive: true });
  function sndWin() {
    const a = audio();
    if (a && winBuf) {
      const src = a.createBufferSource(), g = a.createGain();
      src.buffer = winBuf; g.gain.value = 0.9; src.connect(g).connect(a.destination); src.start();
      window.__winPlayed = "file"; return;
    }
    window.__winPlayed = "synth";
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, k) => { tone(f, k * 0.14, 0.3, "triangle", 0.22); tone(f / 2, k * 0.14, 0.3, "sine", 0.12); });
    [523, 659, 784, 1047, 1568].forEach((f) => tone(f, notes.length * 0.14, 1.4, "triangle", 0.14));
  }
  function sndBang(at) { tone(140, at, 0.35, "sine", 0.25, 40); tone(2400, at + 0.05, 0.25, "square", 0.02, 600); }
  function muteLabel() { const b = $("#mutebtn"); if (b) { b.textContent = settings.mute ? "🔇" : "🔊"; b.setAttribute("aria-label", t(settings.mute ? "soundOff" : "soundOn")); b.title = t(settings.mute ? "soundOff" : "soundOn"); } }
  function toggleMute() { settings.mute = !settings.mute; saveSettings(); if (settings.mute && actx) actx.suspend(); muteLabel(); if (!settings.mute) sndTick(); }

  function fireworks(ms) {
    const old = document.getElementById("fireworks"); if (old) old.remove();
    const cv = document.createElement("canvas"); cv.id = "fireworks";
    document.body.appendChild(cv);
    const g = cv.getContext("2d"), cols = ["#ffd24a", "#ff5a4f", "#5ad1c0", "#b78cff", "#6fb0ff", "#ffffff", "#ff9a3c"];
    let W, H; const size = () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }; size();
    let parts = [], rockets = [], last = performance.now(), nextLaunch = 0; const end = last + (ms || 7000);
    function burst(x, y) {
      const c = cols[rand(cols.length)], c2 = cols[rand(cols.length)], n = 70 + rand(40), sp = 2.5 + Math.random() * 3;
      for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = sp * (0.35 + Math.random() * 0.75);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: k % 4 ? c : c2 }); }
      sndBang(0);
    }
    function frame(now) {
      const dt = Math.min(40, now - last) / 16.7; last = now;
      if (W !== window.innerWidth || H !== window.innerHeight) size();
      g.clearRect(0, 0, W, H);
      if (now < end && now > nextLaunch) { rockets.push({ x: W * (0.12 + Math.random() * 0.76), y: H, vy: -(H / 62) * (0.8 + Math.random() * 0.35), ty: H * (0.12 + Math.random() * 0.35) }); nextLaunch = now + 260 + Math.random() * 480; }
      rockets = rockets.filter((r) => { r.y += r.vy * dt; g.fillStyle = "#ffe9a8"; g.fillRect(r.x - 1.5, r.y, 3, 12); if (r.y <= r.ty) { burst(r.x, r.y); return false; } return true; });
      parts = parts.filter((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 0.045 * dt; q.vx *= 0.985; q.vy *= 0.985; q.life -= 0.012 * dt;
        if (q.life <= 0) return false; g.globalAlpha = Math.min(1, q.life * 1.4); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 2.6, 0, 6.283); g.fill(); return true; });
      g.globalAlpha = 1;
      if (now < end || parts.length || rockets.length) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  }
  function celebrate() { sndWin(); fireworks(7000); }

  function spinWheel() {
    return new Promise((resolve) => {
      const n = 1 + rand(6);
      const arrow = $("#wheel");
      S.spinAngle = (S.spinAngle || 0);
      // number k+1 is centred at k*60 degrees clockwise from the top; land somewhere inside that wedge
      const jitter = Math.random() * 40 - 20;
      const base = S.spinAngle - (S.spinAngle % 360) + (S.spinAngle % 360 ? 360 : 0);
      S.spinAngle = base + 360 * 5 + (n - 1) * 60 + jitter;
      arrow.style.transition = "transform 2.8s cubic-bezier(.12,.6,.16,1)";
      arrow.style.transform = `rotate(${S.spinAngle}deg)`;
      sndSpin();
      setTimeout(() => resolve(n), 2900);
    });
  }
  function dialSvg() {
    const cols = ["#c8372d", "#2a8f82", "#e3a21a", "#6a4c93", "#2f62b5", "#d9742a"];
    let h = `<defs>
      <radialGradient id="gBrass" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#d9b24a"/><stop offset="1" stop-color="#7a5a16"/></radialGradient>
      <linearGradient id="gArrow" x1="0" x2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".5" stop-color="#151515"/><stop offset="1" stop-color="#2c2c2c"/></linearGradient>
      <filter id="fShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-opacity=".45"/></filter>
      <path id="rimpath" d="M100 18.5 A81.5 81.5 0 1 1 99.99 18.5"/>
    </defs>
    <circle class="ring" cx="100" cy="100" r="99" fill="#2b2118"/><circle cx="100" cy="100" r="95" fill="#f3e6c4"/><circle cx="100" cy="100" r="76" fill="#2b2118"/>`;
    for (let k = 0; k < 6; k++) {
      const a0 = (k * 60 - 30 - 90) * Math.PI / 180, a1 = (k * 60 + 30 - 90) * Math.PI / 180, R = 74;
      h += `<path d="M100 100 L${100 + R * Math.cos(a0)} ${100 + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${100 + R * Math.cos(a1)} ${100 + R * Math.sin(a1)} Z" fill="${cols[k]}" stroke="#f3e6c4" stroke-width="2"/>`;
      const am = (k * 60 - 90) * Math.PI / 180;
      h += `<text x="${100 + 58 * Math.cos(am)}" y="${100 + 58 * Math.sin(am) + 9}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="25" fill="#fff8e6" stroke="#2b2118" stroke-width=".6">${k + 1}</text>`;
    }
    // rim motto (Ecclesiastes 9:11, King James Version), kept in English in every language
    h += `<text class="rimtext" font-size="13.2" fill="#2b2118"><textPath href="#rimpath" startOffset="0" textLength="505" lengthAdjust="spacing">✠ Time and chance happeneth to them all ✠ Ecclesiastes 9:11</textPath></text>`;
    return h;
  }
  function arrowSvg() {
    // points up; pivots about 100,100. Barbed head, slim shaft, round hub, flared tail.
    return `<g filter="url(#fShadow)" transform="translate(100 100) scale(.8) translate(-100 -100)">
      <path d="M100 14 L121 50 L106 45 L105 84 A17 17 0 0 1 106 116 L107 136 L115 152 L100 146 L85 152 L93 136 L94 116 A17 17 0 0 1 95 84 L94 45 L79 50 Z" fill="url(#gArrow)" stroke="#000" stroke-width="1" stroke-linejoin="round"/>
      <path d="M100 19 L104 44 L103 84 L97 84 L96 44 Z" fill="#fff" opacity=".13"/>
    </g>
    <circle cx="100" cy="100" r="9.5" fill="url(#gBrass)" stroke="#5c430f" stroke-width="1"/>
    <circle cx="100" cy="100" r="5.6" fill="none" stroke="#8a6a1c" stroke-width="1"/>
    <circle cx="100" cy="100" r="3.6" fill="#1a1208"/>
    <path d="M94 96 A7.5 7.5 0 0 1 103 93" fill="none" stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`;
  }
  function buildWheel() {
    $("#dial").innerHTML = dialSvg();
    const arrow = $("#wheel");
    arrow.innerHTML = arrowSvg();
    arrow.style.transition = "none";
    arrow.style.transform = `rotate(${(S && S.spinAngle) || 0}deg)`;
  }

  // ---------- turn ----------
  // the spinner's outer ring pulses whenever the game is waiting for someone to spin
  let readySince = 0, nagStage = -1; // when the spinner started waiting, and which reminder is showing
  function spinReady(on) {
    const r = !!(on && S && S.winner == null);
    $("#spinner").classList.toggle("ready", r);
    readySince = r ? Date.now() : 0; nagStage = -1;
    const el = $("#nag"); if (el) { el.textContent = ""; el.classList.remove("fadein"); }
  }
  // Reminders under the clock when nobody spins: 10 s, 20 s, 40 s, 60 s, then "zzz" growing by one z a second from 90 s.
  const NAG_AT = [10, 20, 40, 60, 90];
  function tickNag() {
    const el = $("#nag");
    if (!el || !S || !readySince || pausedAt || busy || !$("#spinner").classList.contains("ready")) return;
    const secs = Math.floor((Date.now() - readySince) / 1000);
    let stage = -1; NAG_AT.forEach((at, k) => { if (secs >= at) stage = k; });
    if (stage < 0) return;
    if (stage !== nagStage) { nagStage = stage; el.classList.remove("fadein"); void el.offsetWidth; el.classList.add("fadein"); }
    el.textContent = stage < 4 ? t("nag" + (stage + 1)) : "zzz" + "z".repeat(secs - 90);
  }
  setInterval(tickNag, 1000);
  async function takeTurn() {
    if (busy || !S || S.winner != null) return;
    spinReady(false);
    busy = true;
    try {
      const i = S.turn, pl = S.players[i];
      clearAnswered();
      // marshmallow payout
      if (pl.marshmallow) {
        pl.marshmallow = false;
        const laughed = await show(`${header("E", t("mmTitle"))}<p>${t("mmCheck", { name: pname(i) })}</p>`,
          [{ label: t("yes"), value: true }, { label: t("no"), value: false, cls: "primary" }]);
        if (!laughed) await ok(`${header("E", t("mmTitle"))}<p>${await applyMoves([{ i, n: 3 }])}</p>`);
      }
      // learned helplessness
      if (pl.stuck && !S.solo) {
        const others = S.players.map((p, k) => k).filter((k) => k !== i);
        const r = await show(`${header("E", t("lhTitle"))}<p>${t("lhRescue", { name: pname(i) })}</p>`,
          others.map((k) => ({ label: esc(S.players[k].name), value: k, style: `background:${S.players[k].color};color:#fff` }))
            .concat([{ label: t("lhNobody"), value: -1 }]));
        if (r >= 0) { pl.stuck = false; await moveBy(r, -1, true); await ok(`<p>${t("lhFree", { name: pname(i) })}</p>`); }
      }
      const n = await spinWheel();
      S.spins = (S.spins || 0) + 1;
      $("#lastspin").textContent = n;
      if (pl.stuck) {
        if (n === 6) { pl.stuck = false; await ok(`${header("E", t("lhTitle"))}<p>${t("lhFree", { name: pname(i) })}</p>`); }
        else { await ok(`${header("E", t("lhTitle"))}<p>${t("lhStill")}</p>`); return endTurn(); }
      }
      await moveBy(i, n);
      if (S.winner != null) return finishGame();
      S.pending = true; saveGame(); // the card for this square is still owed (survives a page refresh)
      await sleep(LAND_PAUSE_MS); // let everyone see where the pawn landed before the card covers the board
      await playSquare(i);
    } finally { busy = false; spinReady(true); }
  }
  async function playSquare(i) {
    const sq = S.squares[S.players[i].pos];
    if (sq.type === "K") await knowledgeCard(i);
    else if (sq.type === "F") await friendsCard(i);
    else if (sq.type === "X") await fauxPasCard(i);
    else if (sq.type === "E") await experiment(i, sq.exp);
    if (S.winner != null) return finishGame();
    await endTurn();
  }
  // After a refresh in the middle of a card: show a (new) card for the square the player is standing on.
  async function resumePending() {
    if (!S || !S.pending || busy) return;
    busy = true;
    try {
      clearAnswered(); await sleep(800);
      // moves still owed from a card whose result was already shown: finish them, the card is done
      if (await flushMoves()) { if (S.winner != null) return finishGame(); await endTurn(); }
      else await playSquare(S.turn);
    } finally { busy = false; spinReady(true); }
  }
  async function endTurn() {
    S.pending = false;
    clearAnswered();
    S.turn = (S.turn + 1) % S.players.length;
    renderPawns(); renderPanel(); saveGame();
    await checkTime();
  }
  async function checkTime() {
    if (!settings.timeLimit || S.timeDeclared || S.solo) return;
    if (Date.now() - S.startTime - (S.pausedMs || 0) < settings.timeLimit * 60000) return;
    S.timeDeclared = true;
    const leader = S.players.map((p, k) => k).sort((a, b) => S.players[b].pos - S.players[a].pos)[0];
    const r = await show(`<h2>⏰</h2><p>${t("timeUp", { min: settings.timeLimit, name: pname(leader) })}</p>`,
      [{ label: t("declare", { name: pname(leader) }), value: "end", cls: "primary" }, { label: t("keepPlaying"), value: "go" }]);
    if (r === "end") { S.winner = leader; finishGame(); }
    saveGame();
  }

  // ---------- Knowledge ----------
  // A fresh countdown for one question, or null when the countdown setting is off.
  function newClock() { return settings.countdown ? { left: Math.max(5, +settings.countdownSecs || 45) * 1000 } : null; }
  async function knowledgeCard(i) {
    const c = drawCard("K");
    if (!c) return;
    const head = header("K", c.spice ? "🌶".repeat(c.spice) : "", c) + cardImg(c) + `${qText(c)}`;
    let bet = 0;
    const clock = newClock();
    if (settings.betting) {
      // the first bet of the game (for the whole table, not per player) comes with an explanation
      const intro = S.betExplained ? "" : `<div class="explain">${t("betIntro")}</div>`;
      S.betExplained = true;
      const r = await show(head + intro + `<p class="note">${t("betPrompt")}<br>${t("betRule")}</p>`,
        [1, 2, 3].map((b) => ({ label: t("betN", { n: b }), value: b })), { clock, expire: "late" });
      bet = r === "late" ? 1 : r; // out of time before betting counts as the smallest bet
    }
    const order = shuffle(c.opts.map((o, k) => k));
    const late = () => clock && clock.left <= 0;
    const pick = late() ? -1 : await show(head, order.map((k) => ({ label: esc(c.opts[k]), value: k, cls: "opt" })), { btnCls: "col", clock, expire: -1 });
    const right = pick === c.a;
    const n = settings.betting ? (right ? 1 + bet : -bet) : (right ? 2 : 0);
    const pl = S.players[i];
    pl.stats.kTotal++; if (right) pl.stats.kRight++;
    addPoints(i, right ? 10 + 5 * bet : -5 * bet);
    if (settings.betting) { pl.stats.betSum += bet; pl.stats.betNet += n; }
    S.kHistory.push({ q: c.q, right: right ? [i] : [] });
    const summary = await applyMoves([{ i, n }]);
    await ok(header("K", "", c) + `${qText(c)}
      <p class="verdict ${right ? "good" : "bad"}">${right ? t("correct") : (pick === -1 ? t("timesUp") + " " : "") + t("wrong")} ${t("answerWas", { a: esc(c.opts[c.a]) })}</p>
      <p>${esc(c.exp || "")}</p>${c.src ? `<p class="src">${t("source")}: ${srcHtml(c.src)}</p>` : ""}<p class="moves">${summary}</p>`);
  }

  // ---------- Know Your Friends ----------
  function friendOptions(c, subject) {
    if (c.fmt === "scale") return Array.from({ length: 10 }, (_, k) => ({ label: String(k + 1), value: k + 1 }));
    if (c.fmt === "player") return S.players.map((p, k) => k).filter((k) => k !== subject)
      .map((k) => ({ label: esc(S.players[k].name), value: k }));
    return c.opts.map((o, k) => ({ label: esc(o), value: k }));
  }
  function labelOf(c, v) { if (c.fmt === "scale") return String(v); if (c.fmt === "player") return esc(S.players[v].name); return esc(c.opts[v]); }
  function points(c, guess, actual) {
    if (c.fmt === "scale") { const d = Math.abs(guess - actual); return d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 1 : 0; }
    return guess === actual ? 2 : 0;
  }
  async function friendsCard(subject) {
    const c = drawCard("F");
    if (!c) return;
    const mode = c.mode === "private" ? "private" : "group";
    const qHtml = (who) => header("F", c.spice ? "🌶".repeat(c.spice) : "", c) + cardImg(c, subject) +
      `<p class="subject">${t("subjectIs", { name: pname(subject) })}</p>${qText(c)}` +
      (c.fmt === "scale" ? `<p class="note">${t("scaleHint")}</p>` : "") + (who || "");
    const go = await show(qHtml(`<p>${t("subjectFirst", { name: pname(subject) })} ${mode === "group" ? t("groupPredict", { name: pname(subject) }) : t("privatePredict")}</p>`),
      [{ label: t("continue"), value: "go", cls: "primary" }].concat(S.players[subject].skips > 0 ?
        [{ label: t("skipLeft", { n: S.players[subject].skips }), value: "skip", cls: "ghost" }] : []));
    if (go === "skip") { S.players[subject].skips--; renderPanel(); saveGame(); return friendsCard(subject); } // a skip draws a replacement card
    const options = friendOptions(c, subject);
    const actual = await collectPrivate(subject, qHtml(), options);
    let insight = null;
    if (mode === "group") {
      insight = await show(qHtml(`<p class="q2">${t("selfInsight")}</p><p class="note">${t("privateNote")}</p>`),
        shuffle([{ label: t("yes"), value: true, cls: "private" }, { label: t("no"), value: false, cls: "private" }]), { clock: newClock() });
    }
    const others = S.players.map((p, k) => k).filter((k) => k !== subject);
    const moves = []; const lines = [];
    const sub = S.players[subject]; sub.stats.subjTimes++;
    if (mode === "group") {
      const guess = await show(qHtml(`<p class="q2">${t("groupPredict", { name: pname(subject) })}</p>`),
        options.map((o) => ({ label: o.label, value: o.value })), { btnCls: options.length > 4 ? "grid" : "", clock: newClock() });
      const pts = points(c, guess, actual);
      lines.push(`${t("groupGuess")}: <b>${labelOf(c, guess)}</b>`);
      others.forEach((k) => { moves.push({ i: k, n: pts }); if (pts) S.players[k].stats.predRight++; S.players[k].stats.predTotal++; });
      sub.stats.subjGuessed += pts ? 1 : 0;
      if (insight === (pts > 0)) { moves.push({ i: subject, n: 1 }); lines.push(t("insightRight", { name: pname(subject) })); }
    } else {
      let nRight = 0;
      for (const k of others) {
        const g = await collectPrivate(k, qHtml(`<p class="q2">${t("predictFor", { name: pname(subject) })}</p>`), options);
        const pts = points(c, g, actual);
        lines.push(`${t("guessOf", { name: pname(k) })}: <b>${labelOf(c, g)}</b>`);
        moves.push({ i: k, n: pts });
        S.players[k].stats.predTotal++; if (pts) { S.players[k].stats.predRight++; nRight++; }
      }
      sub.stats.subjGuessed += nRight / others.length;
      if (others.length >= 2 && nRight > 0 && nRight < others.length) { moves.push({ i: subject, n: 2 }); lines.push(t("subjectBonus", { name: pname(subject) })); }
    }
    await show(qHtml(), [{ label: t("revealBtn"), value: true, cls: "primary big" }]);
    const summary = await applyMoves(moves);
    clearAnswered();
    await ok(header("F", "", c) + `${qText(c)}
      <div class="reveal"><div class="actual">${t("actual", { name: pname(subject) })}: <b>${labelOf(c, actual)}</b></div>${lines.map((l) => `<div>${l}</div>`).join("")}</div>
      <p class="moves">${summary}</p>${researchBlock(c.research, c.src)}`);
  }

  // ---------- Faux Pas ----------
  // One-player games keep score: 10 per correct answer, plus or minus 5 per square bet, minus 5 per faux pas,
  // and a finishing bonus that shrinks with every spin taken.
  function addPoints(i, n) { const st = S.players[i].stats; st.points = (st.points || 0) + n; }
  function soloBonus() { return Math.max(0, 200 - 5 * (S.spins || 0)); }
  async function fauxPasCard(i) {
    const c = drawCard("X");
    if (!c) return;
    const back = c.back || 2;
    const body = header("X", "", c) + cardImg(c) + `${qText(c)}<p class="verdict bad">${t("moveBack", { name: pname(i), n: back })}</p>` + researchBlock(c.research, c.src);
    const r = await show(body, [{ label: t("accept"), value: "accept", cls: "primary" }].concat(S.solo ? [] : [{ label: t("confess"), value: "confess" }]));
    let n = back;
    if (r === "confess") {
      const v = await show(header("X") + `<p>${t("confessVote")}</p>`, [{ label: t("approved"), value: true, cls: "primary" }, { label: t("rejected"), value: false }]);
      if (v) n = Math.ceil(back / 2);
    }
    S.players[i].stats.faux++;
    addPoints(i, -5);
    const summary = await applyMoves([{ i, n: -n }]);
    await ok(header("X") + `<p class="moves">${summary}</p>`);
  }

  // ---------- Experiments ----------
  async function pickOther(i, title, text) {
    const others = S.players.map((p, k) => k).filter((k) => k !== i);
    if (others.length === 1) return others[0];
    return show(header("E", title) + `<p>${text}</p><p>${t("expPick")}</p>`,
      others.map((k) => ({ label: esc(S.players[k].name), value: k, style: `background:${S.players[k].color};color:#fff` })));
  }
  async function experiment(i, kind) {
    curExp = kind;
    try { return await runExperiment(i, kind); } finally { curExp = null; }
  }
  async function runExperiment(i, kind) {
    const name = pname(i);
    if (kind === "ultimatum") {
      const o = await pickOther(i, t("ultTitle"), t("ultText", { name }));
      const offer = await show(header("E", t("ultTitle")) + `<p>${t("ultOffer", { other: pname(o) })}</p>`,
        [0, 1, 2, 3, 4].map((v) => ({ label: String(v), value: v })));
      const acc = await show(header("E", t("ultTitle")) + `<p>${t("ultRespond", { other: pname(o), name, n: offer, k: 4 - offer })}</p>`,
        [{ label: t("accept2"), value: true, cls: "primary" }, { label: t("refuse"), value: false }]);
      const summary = acc ? await applyMoves([{ i, n: 4 - offer }, { i: o, n: offer }]) : t("noMove");
      await ok(header("E", t("ultTitle")) + `<p class="moves">${summary}</p>` + researchBlock(t("ultResearch")));
    } else if (kind === "pd") {
      const o = await pickOther(i, t("pdTitle"), t("pdText", { name, other: "…" }));
      await ok(header("E", t("pdTitle")) + `<p>${t("pdText", { name, other: pname(o) })}</p>`);
      const opts = [{ label: t("cooperate"), value: "C" }, { label: t("defect"), value: "D" }];
      const q = (k) => header("E", t("pdTitle")) + `<p>${t("pdText", { name, other: pname(o) })}</p><p class="q2">${pname(k)}?</p>`;
      const a = await collectPrivate(i, q(i), opts), b = await collectPrivate(o, q(o), opts);
      const pay = { CC: [2, 2], CD: [-1, 3], DC: [3, -1], DD: [0, 0] }[a + b];
      const summary = await applyMoves([{ i, n: pay[0] }, { i: o, n: pay[1] }]);
      clearAnswered();
      await ok(header("E", t("pdTitle")) + `<div class="reveal"><div>${name}: <b>${a === "C" ? t("cooperate") : t("defect")}</b></div><div>${pname(o)}: <b>${b === "C" ? t("cooperate") : t("defect")}</b></div></div><p class="moves">${summary}</p>` + researchBlock(t("pdResearch")));
    } else if (kind === "marshmallow") {
      const r = await show(header("E", t("mmTitle")) + `<p>${t("mmText")}</p>` + researchBlock(t("mmResearch")),
        [{ label: t("mmNow"), value: "now" }, { label: t("mmWait"), value: "wait", cls: "primary" }]);
      if (r === "now") await ok(header("E", t("mmTitle")) + `<p class="moves">${await applyMoves([{ i, n: 1 }])}</p>`);
      else { S.players[i].marshmallow = true; renderPanel(); }
    } else if (kind === "bystander") {
      await show(header("E", t("byTitle")) + `<p>${t("byText")}</p>`, [{ label: t("byGo"), value: true, cls: "primary big" }]);
      const winner = await show(`<div class="alarm">🚨 <span id="countdown">5</span></div>`,
        shuffle(S.players.map((p, k) => ({ label: t("help", { name: esc(p.name) }), value: k, cls: "big", style: `background:${p.color};color:#fff` }))),
        { cls: "alarmbox", btnCls: "grid2", onOpen: (box, done) => {
          let n = 5; const iv = setInterval(() => { n--; const el = box.querySelector("#countdown"); if (el) el.textContent = n;
            if (n <= 0) { clearInterval(iv); done(-1); } }, 1000);
          box.querySelectorAll(".btns .btn").forEach((b) => b.addEventListener("click", () => clearInterval(iv)));
        } });
      let summary, msg;
      if (winner >= 0) { msg = t("byWinner", { name: pname(winner) }); summary = await applyMoves([{ i: winner, n: 2 }]); }
      else { msg = t("byNobody"); summary = await applyMoves(S.players.map((p, k) => ({ i: k, n: -1 }))); }
      await ok(header("E", t("byTitle")) + `<p class="verdict">${msg}</p><p class="moves">${summary}</p>` + researchBlock(t("byResearch")));
    } else if (kind === "helpless") {
      S.players[i].stuck = true; renderPanel();
      await ok(header("E", t("lhTitle")) + `<p>${t(S.solo ? "lhTextSolo" : "lhText", { name })}</p>` + researchBlock(t("lhResearch")));
    } else if (kind === "replication") {
      const hits = S.kHistory.filter((h) => h.right.length);
      if (!hits.length) { await ok(header("E", t("rcTitle")) + `<p>${t("rcText")}</p><p>${t("rcNone")}</p>` + researchBlock(t("rcResearch"))); return; }
      const h = hits[rand(hits.length)];
      const summary = await applyMoves(h.right.map((k) => ({ i: k, n: -1 })));
      h.right = [];
      await ok(header("E", t("rcTitle")) + `<p>${t("rcText")}</p><p>${t("rcCard", { q: esc(h.q), names: "" })}</p><p class="moves">${summary}</p>` + researchBlock(t("rcResearch")));
    } else {
      await ok(header("E", t("plTitle")) + `<p class="placebo">✨💊✨</p><p>${t("plText")}</p>` + researchBlock(t("plResearch")));
    }
  }

  // ---------- end of game ----------
  async function finishGame() {
    saveGame();
    const P = S.players;
    const best = (score, filter, low) => {
      const c = P.map((p, k) => k).filter((k) => !filter || filter(P[k]));
      if (!c.length) return null;
      c.sort((a, b) => (low ? score(P[a]) - score(P[b]) : score(P[b]) - score(P[a])));
      return c[0];
    };
    const pct = (p) => Math.round(100 * p.stats.subjGuessed / p.stats.subjTimes) + "%";
    const predictable = best((p) => p.stats.subjGuessed / p.stats.subjTimes, (p) => p.stats.subjTimes > 0);
    // The Enigma never goes to the same person as Most Predictable.
    const enigma = best((p) => p.stats.subjGuessed / p.stats.subjTimes, (p) => p.stats.subjTimes > 0 && p !== P[predictable], true);
    // each award: [title key, winner index or null, short figure shown beside the name]
    const awards = [
      ["awardMind", best((p) => p.stats.predRight, (p) => p.stats.predTotal > 0), (p) => `${p.stats.predRight}/${p.stats.predTotal}`],
      ["awardPredictable", predictable, pct],
      ["awardEnigma", enigma, pct],
      ["awardKnow", best((p) => p.stats.kRight, (p) => p.stats.kTotal > 0), (p) => `${p.stats.kRight}/${p.stats.kTotal}`],
      ["awardOverconf", settings.betting ? best((p) => p.stats.betNet - p.stats.betSum, (p) => p.stats.betSum > 0, true) : null, (p) => `${t("betFigure", { bet: p.stats.betSum, net: (p.stats.betNet > 0 ? "+" : "") + p.stats.betNet })}`],
      ["awardAwkward", best((p) => p.stats.faux, (p) => p.stats.faux > 0), (p) => `${p.stats.faux}`]
    ].filter((a) => a[0] !== "awardOverconf" || settings.betting);
    const awardRow = (a, k) => `<tr><td>${t(a[0])} <span class="info" data-toggle="#aw${k}" role="button" aria-label="info">i</span>
        <div id="aw${k}" class="infotext hidden">${t(a[0] + "Info")}</div></td>
      <td>${a[1] == null ? t("awardNone") : `${pname(a[1])} <span class="awfig">${a[2](P[a[1]])}</span>`}</td></tr>`;
    const w = S.winner;
    localStorage.removeItem(LS_GAME);
    if (S.solo) {
      const st = P[0].stats, bonus = soloBonus(), total = (st.points || 0) + bonus;
      const prev = +(localStorage.getItem(LS_BEST) || 0), isBest = total > prev;
      if (isBest) localStorage.setItem(LS_BEST, String(total));
      celebrate();
      await show(`<div class="winner" style="--c:${P[0].color}">${pawnHtml(P[0], 120)}<h1>${t("wins", { name: pname(0) })}</h1></div>
        <table class="awards">
          <tr><td>${t("soloCorrect")}</td><td>${st.kRight} / ${st.kTotal}</td></tr>
          <tr><td>${t("soloFaux")}</td><td>${st.faux}</td></tr>
          <tr><td>${t("soloSpins")}</td><td>${S.spins || 0}</td></tr>
          <tr><td>${t("soloCards")}</td><td>${st.points || 0}</td></tr>
          <tr><td>${t("soloBonus")}</td><td>${bonus}</td></tr>
          <tr><td><b>${t("soloTotal")}</b></td><td><b>${total}</b></td></tr>
          <tr><td>${t("soloBest")}</td><td>${isBest ? total + " ★ " + t("soloNewBest") : prev}</td></tr>
        </table>`, [{ label: t("newGame2"), value: true, cls: "primary" }], { cls: "wide" });
      S = null; showSetup(); return;
    }
    celebrate();
    await show(`<div class="winner" style="--c:${P[w].color}">${pawnHtml(P[w], 120)}<h1>${t("wins", { name: pname(w) })}</h1></div>
      <h3>${t("awards")}</h3><table class="awards">${awards.map(awardRow).join("")}</table>`,
      [{ label: t("newGame2"), value: true, cls: "primary" }], { cls: "wide" });
    S = null; showSetup();
  }

  // ---------- setup ----------
  let infoSeq = 0;
  function info(key) {
    const id = "inf" + (infoSeq++);
    return `<span class="info" data-info="${id}" role="button" aria-label="info">i</span><span id="${id}" class="infotext hidden" style="display:block">${t(key)}</span>`;
  }
  function showSetup() {
    $("#game").classList.add("hidden");
    const el = $("#setup"); el.classList.remove("hidden");
    const langs = [["en", "English"], ["es", "Español"], ["de", "Deutsch"], ["ro", "Română"]];
    const saved = localStorage.getItem(LS_GAME);
    el.innerHTML = `
      <div class="logo"><h1>${t("title")}</h1><p>${t("subtitle")}</p><p class="credit">${t("credit")}</p></div>
      <div class="intro">${sp(t("intro"))}</div>
      ${saved ? `<button class="btn primary big" id="resume">${t("resume")}</button>` : ""}
      <div class="setupgrid">
        <section>
          <label>${t("language")}${info("infoLanguage")}</label>
          <div class="seg">${langs.map((l) => `<button class="segb ${settings.lang === l[0] ? "on" : ""}" data-lang="${l[0]}">${l[1]}</button>`).join("")}</div>
          ${settings.lang === "en" ? `<label>${t("spelling")}${info("infoSpelling")}</label><div class="seg">
            <button class="segb ${settings.spelling === "UK" ? "on" : ""}" data-sp="UK">${t("british")}</button>
            <button class="segb ${settings.spelling === "US" ? "on" : ""}" data-sp="US">${t("american")}</button></div>` : ""}
          <label>${t("spicy")}${info("infoSpicy")}</label>
          <div class="seg">${[0, 1, 2, 3].map((v) => `<button class="segb ${settings.spicy === v ? "on" : ""}" data-spicy="${v}">${"🌶".repeat(v) || "🚫"} ${t("spicy" + v)}</button>`).join("")}</div>
          <label>${t("experiments")}${info("infoExperiments")}</label>
          <div class="seg">${[0, 1, 2].map((v) => `<button class="segb ${settings.experiments === v ? "on" : ""}" data-exp="${v}">${t("exp" + v)}</button>`).join("")}</div>
          <label class="chk"><input type="checkbox" id="optBet" ${settings.betting ? "checked" : ""}> ${t("betting")}${info("infoBetting")}</label>
          <label class="chk"><input type="checkbox" id="optShuf" ${settings.shuffle ? "checked" : ""}> ${t("shuffle")}${info("infoShuffle")}</label>
          <label>${t("timeLimit")} <input type="number" id="optTime" min="0" max="240" value="${settings.timeLimit}">${info("infoTime")}</label>
          <label class="chk"><input type="checkbox" id="optCd" ${settings.countdown ? "checked" : ""}> ${t("countdown")} <input type="number" id="optCdSecs" min="5" max="300" value="${settings.countdownSecs}"> ${t("countdownSecs")}${info("infoCountdown")}</label>
          <button class="btn ghost small" id="resetDeck">${t("resetDeck")}</button>${info("infoReset")}
        </section>
        <section>
          <label>${t("players")}${info("infoPlayers")}</label>
          <div class="seg" id="npseg">${[1, 2, 3, 4].map((n) => `<button class="segb ${settings.players.length === n ? "on" : ""}" data-np="${n}">${n}</button>`).join("")}</div>
          <div id="plsetup">${settings.players.map((p, k) => `
            <div class="plrow" style="--c:${PLAYER_COLORS[k]}">
              <span class="dot"></span>
              <input type="text" data-k="${k}" class="pn" placeholder="${t("playerName")} ${k + 1}" value="${esc(p.name)}">
              <select data-k="${k}" class="pp">${PAWNS.map((pw) => `<option value="${pw.id}" ${pw.id === p.pawn ? "selected" : ""}>${pw.emoji} ${esc(pw.name[settings.lang] || pw.name.en)}</option>`).join("")}</select>
              ${settings.players.length > 1 ? `<button class="btn ghost small rm" data-k="${k}">✕</button>` : ""}
            </div>`).join("")}</div>
          ${settings.players.length < 4 ? `<button class="btn small" id="addpl">+ ${t("addPlayer")}</button>` : ""}
          <button class="btn primary big" id="startbtn">${t("start")}</button>
        </section>
      </div>`;
    el.querySelectorAll("[data-info]").forEach((b) => b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); document.getElementById(b.dataset.info).classList.toggle("hidden"); });
    const rerender = () => { saveSettings(); showSetup(); };
    el.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => { settings.lang = b.dataset.lang; rerender(); });
    el.querySelectorAll("[data-sp]").forEach((b) => b.onclick = () => { settings.spelling = b.dataset.sp; rerender(); });
    el.querySelectorAll("[data-spicy]").forEach((b) => b.onclick = () => { settings.spicy = +b.dataset.spicy; rerender(); });
    el.querySelectorAll(".pn").forEach((inp) => inp.oninput = () => { settings.players[+inp.dataset.k].name = inp.value; saveSettings(); });
    el.querySelectorAll(".pp").forEach((s) => s.onchange = () => { settings.players[+s.dataset.k].pawn = s.value; saveSettings(); });
    el.querySelectorAll("[data-np]").forEach((b) => b.onclick = () => {
      const n = +b.dataset.np;
      while (settings.players.length > n) settings.players.pop();
      while (settings.players.length < n) {
        const free = PAWNS.find((pw) => !settings.players.some((q) => q.pawn === pw.id)) || PAWNS[0];
        settings.players.push({ name: "", pawn: free.id });
      }
      rerender();
    });
    el.querySelectorAll(".rm").forEach((b) => b.onclick = () => { settings.players.splice(+b.dataset.k, 1); rerender(); });
    const add = $("#addpl"); if (add) add.onclick = () => { settings.players.push({ name: "", pawn: PAWNS[settings.players.length + 3].id }); rerender(); };
    el.querySelectorAll("[data-exp]").forEach((b) => b.onclick = () => { settings.experiments = +b.dataset.exp; rerender(); });
    $("#optBet").onchange = (e) => { settings.betting = e.target.checked; saveSettings(); };
    $("#optShuf").onchange = (e) => { settings.shuffle = e.target.checked; saveSettings(); };
    $("#optTime").onchange = (e) => { settings.timeLimit = Math.max(0, +e.target.value || 0); saveSettings(); };
    $("#optCd").onchange = (e) => { settings.countdown = e.target.checked; saveSettings(); };
    $("#optCdSecs").onchange = (e) => { settings.countdownSecs = Math.min(300, Math.max(5, +e.target.value || 45)); e.target.value = settings.countdownSecs; saveSettings(); };
    $("#resetDeck").onclick = () => { localStorage.removeItem(LS_USED); };
    $("#startbtn").onclick = startGame;
    const rs = $("#resume"); if (rs) rs.onclick = () => resumeSaved(saved);
  }
  function startGame() {
    const pls = settings.players.map((p, k) => ({
      name: p.name.trim() || `${t("playerName")} ${k + 1}`, pawn: p.pawn, color: PLAYER_COLORS[k], pos: 0,
      stuck: false, marshmallow: false, skips: 2,
      stats: { kTotal: 0, kRight: 0, betSum: 0, betNet: 0, predTotal: 0, predRight: 0, subjTimes: 0, subjGuessed: 0, faux: 0 }
    }));
    S = { players: pls, turn: 0, squares: buildSquares(settings.experiments, pls.length === 1), solo: pls.length === 1, spins: 0, startTime: Date.now(), drawn: [], kHistory: [], winner: null, answered: {} };
    saveGame(); enterGame();
  }
  function resumeSaved(saved) {
    try { S = JSON.parse(saved); } catch (e) { S = null; }
    if (!S || !S.players || S.winner != null) { S = null; localStorage.removeItem(LS_GAME); return false; }
    // do not count the time the page was closed against the time limit
    if (S.savedAt) S.pausedMs = (S.pausedMs || 0) + Math.max(0, Date.now() - S.savedAt);
    enterGame();
    if (S.pending) resumePending(); else flushMoves(true).then(() => { renderPawns(); renderPanel(); });
    return true;
  }
  // Pause and Quit use their own overlay, so they work at any moment, even while a card is open.
  function overlay(html, buttons) {
    return new Promise((resolve) => {
      const o = $("#overlay"), box = $("#overlaybox");
      box.innerHTML = html + `<div class="btns">` + buttons.map((b, k) => `<button class="btn ${b.cls || ""}" data-k="${k}">${b.label}</button>`).join("") + "</div>";
      o.classList.add("open");
      box.querySelectorAll(".btn").forEach((el) => el.onclick = () => { o.classList.remove("open"); resolve(buttons[+el.dataset.k].value); });
    });
  }
  let pausedAt = 0;
  async function pauseGame() {
    if (!S || pausedAt) return;
    pausedAt = Date.now(); saveGame();
    await overlay(`<h2>⏸ ${t("paused")}</h2><p>${t("pausedText")}</p>`, [{ label: t("resumeGame"), value: 1, cls: "primary big" }]);
    S.pausedMs = (S.pausedMs || 0) + (Date.now() - pausedAt); if (readySince) readySince += Date.now() - pausedAt; pausedAt = 0; saveGame(); tickTimer();
  }
  async function quitGame() {
    if (!S || pausedAt) return;
    pausedAt = Date.now(); // the clock also stops while the question is on screen
    const r = await overlay(`<h2>${t("confirmQuit")}</h2><p>${t("quitText")}</p>`,
      [{ label: t("quitYes"), value: "end" }, { label: t("quitNo"), value: "stay", cls: "primary" }]);
    if (r === "end") { localStorage.removeItem(LS_GAME); S = null; location.reload(); return; }
    S.pausedMs = (S.pausedMs || 0) + (Date.now() - pausedAt); if (readySince) readySince += Date.now() - pausedAt; pausedAt = 0; saveGame();
  }
  function enterGame() {
    $("#setup").classList.add("hidden"); $("#game").classList.remove("hidden");
    buildWheel(); renderBoard(); renderPanel(); tickTimer();
    spinReady(!busy);
    $("#pausebtn").textContent = "⏸ " + t("pause"); $("#quitbtn").textContent = "✕ " + t("quit"); muteLabel();
  }

  // ---------- wiring ----------
  window.addEventListener("DOMContentLoaded", () => {
    $("#spinner").addEventListener("click", takeTurn);
    $("#pausebtn").addEventListener("click", pauseGame);
    $("#mutebtn").addEventListener("click", toggleMute);
    $("#quitbtn").addEventListener("click", quitGame);
    // A refresh in the middle of a game goes straight back to the game.
    const saved = localStorage.getItem(LS_GAME);
    if (!(saved && resumeSaved(saved))) showSetup();
  });
  // exposed for testing
  window.__behave = { get state() { return S; }, render: () => { renderSteps(); renderPawns(); renderPanel(); },
    test: { K: (id) => { forceCard = id || null; return knowledgeCard(S.turn); }, F: (id) => { forceCard = id || null; return friendsCard(S.turn); }, X: () => fauxPasCard(S.turn), E: (k) => experiment(S.turn, k) }, settings, t, drawCard: (ty) => drawCard(ty) };
})();
