// Map regions: each is a stretch of a real pilgrimage route with a behavioural-science landmark.
// route: where we are. name: the landmark. German landmarks show the German name with a gloss underneath
// (the gloss is hidden when the game language is German). terrain: scenery drawn on the map.
window.REGIONS = [
  { from: 1, to: 4, terrain: "ireland", color: "#8fcf7a",
    route: { en: "Croagh Patrick · Ireland", es: "Croagh Patrick · Irlanda", de: "Croagh Patrick · Irland", ro: "Croagh Patrick · Irlanda" },
    name: { en: "Lough Wobegon (everyone here is above average)", es: "Lough Wobegon (aquí todos están por encima de la media)", de: "Lough Wobegon (hier sind alle überdurchschnittlich)", ro: "Lough Wobegon (aici toți sunt peste medie)" } },
  { from: 5, to: 9, terrain: "meseta", color: "#ead27e",
    route: { en: "Camino de Santiago · the Meseta, Spain", es: "Camino de Santiago · la Meseta", de: "Jakobsweg · Meseta, Spanien", ro: "Drumul Sfântului Iacob · Meseta, Spania" },
    name: { en: "Meseta of Indecision", es: "Meseta de la Indecisión", de: "Meseta der Unentschlossenheit", ro: "Meseta Indeciziei" } },
  { from: 10, to: 14, terrain: "galicia", color: "#7fbf8f", german: true,
    route: { en: "Camino de Santiago · Galicia", es: "Camino de Santiago · Galicia", de: "Jakobsweg · Galicien", ro: "Drumul Sfântului Iacob · Galicia" },
    name: { de: "Kummerspeck-Bäckerei" },
    gloss: { en: "Grief-Bacon Bakery (weight gained from comfort eating)", es: "Panadería del «tocino de pena» (kilos ganados comiendo por consuelo)", ro: "Brutăria „slăninii de supărare” (kilogramele puse din mâncat de necaz)" } },
  { from: 15, to: 19, terrain: "france", color: "#c9b6dd",
    route: { en: "Via Francigena · France", es: "Vía Francígena · Francia", de: "Via Francigena · Frankreich", ro: "Via Francigena · Franța" },
    name: { en: "Sunk Cost Vineyard", es: "Viñedo del Coste Hundido", de: "Weinberg der versunkenen Kosten", ro: "Podgoria Costurilor Irecuperabile" } },
  { from: 20, to: 24, terrain: "alps", color: "#d3e3f1", german: true,
    route: { en: "Great St Bernard Pass · Swiss Alps", es: "Paso del Gran San Bernardo · Alpes suizos", de: "Grosser St. Bernhard · Schweizer Alpen", ro: "Pasul Marele Sfânt Bernard · Alpii elvețieni" },
    name: { de: "Schadenfreude-Gipfel" },
    gloss: { en: "Schadenfreude Peak (pleasure at others' misfortune)", es: "Pico de la Alegría por el Mal Ajeno", ro: "Vârful Bucuriei pentru Necazul Altuia" } },
  { from: 25, to: 29, terrain: "alps2", color: "#c4d8e8", german: true,
    route: { en: "Via Jacobi · Swiss Alps", es: "Via Jacobi · Alpes suizos", de: "Via Jacobi · Schweizer Alpen", ro: "Via Jacobi · Alpii elvețieni" },
    name: { de: "Schweinehund-Pass" },
    gloss: { en: "Inner Pig-Dog Pass (one's own laziness)", es: "Paso del «perro-cerdo interior» (la propia pereza)", ro: "Pasul „câinelui-porc interior” (propria lene)" } },
  { from: 30, to: 34, terrain: "norway", color: "#8fb9da", german: true,
    route: { en: "St Olav's Way · Norway", es: "Camino de San Olav · Noruega", de: "Olavsweg · Norwegen", ro: "Drumul Sfântului Olaf · Norvegia" },
    name: { de: "Fremdschämen-Fjord" },
    gloss: { en: "Fjord of Embarrassment on Someone Else's Behalf", es: "Fiordo de la Vergüenza Ajena", ro: "Fiordul Rușinii în Locul Altuia" } },
  { from: 35, to: 39, terrain: "kumano", color: "#79b07a", german: true,
    route: { en: "Kumano Kodo · Japan", es: "Kumano Kodo · Japón", de: "Kumano Kodo · Japan", ro: "Kumano Kodo · Japonia" },
    name: { de: "Verschlimmbesserungs-Schrein" },
    gloss: { en: "Shrine of Making Things Worse by Improving Them", es: "Santuario de Empeorar Mejorando", ro: "Altarul Înrăutățirii prin Îmbunătățire" } },
  { from: 40, to: 44, terrain: "shikoku", color: "#ecbca3",
    route: { en: "Shikoku 88 Temples · Japan", es: "Los 88 templos de Shikoku · Japón", de: "88 Tempel von Shikoku · Japan", ro: "Cele 88 de temple din Shikoku · Japonia" },
    name: { en: "Bystander Temple", es: "Templo del Espectador", de: "Tempel der Zuschauer", ro: "Templul Martorului Pasiv" } },
  { from: 45, to: 48, terrain: "kailash", color: "#d8d0ea",
    route: { en: "Mount Kailash kora · Tibet", es: "Kora del monte Kailash · Tíbet", de: "Kailash-Kora · Tibet", ro: "Kora muntelui Kailash · Tibet" },
    name: { en: "The Hedonic Treadmill (a circuit with no end)", es: "La Cinta Hedónica (un circuito sin fin)", de: "Die hedonische Tretmühle (eine Runde ohne Ende)", ro: "Banda de Alergare Hedonică (un circuit fără sfârșit)" } }
];
// Scenery for each terrain: emoji scattered around the region, and whether to draw mountains.
window.TERRAIN = {
  ireland: { deco: ["☘️", "🐑", "⛪", "🐑"], mountains: false },
  meseta:  { deco: ["🌾", "☀️", "🐚", "🌾"], mountains: false },
  galicia: { deco: ["🐚", "⛪", "🌧️", "🐄"], mountains: false },
  france:  { deco: ["🍇", "🏰", "🌻", "🍇"], mountains: false },
  alps:    { deco: ["🐕", "🧀", "🐄"], mountains: true },
  alps2:   { deco: ["🐐", "🧀", "🔔"], mountains: true },
  norway:  { deco: ["🌲", "⛵", "🌲", "🐟"], mountains: true },
  kumano:  { deco: ["🌲", "⛩️", "🌲", "🌸"], mountains: false },
  shikoku: { deco: ["🛕", "🌸", "⛩️", "🍵"], mountains: false },
  kailash: { deco: ["🪷", "☸️", "🏳️"], mountains: true }
};
