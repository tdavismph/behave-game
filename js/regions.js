// Map regions along the path (square indexes). German names keep the German word and show a gloss underneath.
window.REGIONS = [
  { from: 1, to: 4, color: "#9bbf7a", name: { en: "Swamp of Indecision", es: "Pantano de la Indecisión", de: "Sumpf der Unentschlossenheit", ro: "Mlaștina Indeciziei" } },
  { from: 5, to: 9, german: true, color: "#e8b27a", name: { en: "Kummerspeck Bakery", es: "Panadería Kummerspeck", de: "Kummerspeck-Bäckerei", ro: "Brutăria Kummerspeck" },
    gloss: { en: "Grief-Bacon Bakery (weight gained from comfort eating)", es: "Panadería del «tocino de pena» (kilos ganados comiendo por consuelo)", ro: "Brutăria „slăninii de supărare” (kilogramele puse din mâncat de necaz)" } },
  { from: 10, to: 14, color: "#c9a27e", name: { en: "Sunk Cost Canyon", es: "Cañón del Coste Hundido", de: "Schlucht der versunkenen Kosten", ro: "Canionul Costurilor Irecuperabile" } },
  { from: 15, to: 19, german: true, color: "#8ec5e0", name: { en: "Fremdschämen Falls", es: "Cataratas Fremdschämen", de: "Fremdschämen-Fälle", ro: "Cascada Fremdschämen" },
    gloss: { en: "Falls of Embarrassment on Someone Else's Behalf", es: "Cataratas de la Vergüenza Ajena", ro: "Cascada Rușinii în Locul Altuia" } },
  { from: 20, to: 24, color: "#7fb7d9", name: { en: "Lake Wobegon (everyone here is above average)", es: "Lago Wobegon (aquí todos están por encima de la media)", de: "Lake Wobegon (hier sind alle überdurchschnittlich)", ro: "Lacul Wobegon (aici toți sunt peste medie)" } },
  { from: 25, to: 29, german: true, color: "#b5c98a", name: { en: "Innerer-Schweinehund Hill", es: "Colina del Innerer Schweinehund", de: "Hügel des inneren Schweinehunds", ro: "Dealul Innerer Schweinehund" },
    gloss: { en: "Inner Pig-Dog Hill (one's own laziness)", es: "Colina del «perro-cerdo interior» (la propia pereza)", ro: "Dealul „câinelui-porc interior” (propria lene)" } },
  { from: 30, to: 34, german: true, color: "#d0a6a0", name: { en: "Verschlimmbesserung Works", es: "Talleres Verschlimmbesserung", de: "Verschlimmbesserungswerke", ro: "Atelierele Verschlimmbesserung" },
    gloss: { en: "Worsening-by-Improvement Works", es: "Talleres de Empeorar Mejorando", ro: "Atelierele Înrăutățirii prin Îmbunătățire" } },
  { from: 35, to: 39, german: true, color: "#c8c8d8", name: { en: "Schadenfreude Peak", es: "Pico Schadenfreude", de: "Schadenfreude-Gipfel", ro: "Vârful Schadenfreude" },
    gloss: { en: "Schadenfreude Peak (pleasure at others' misfortune)", es: "Pico de la Alegría por el Mal Ajeno", ro: "Vârful Bucuriei pentru Necazul Altuia" } },
  { from: 40, to: 44, color: "#e3c66f", name: { en: "Bystander Plaza", es: "Plaza del Espectador", de: "Platz der Zuschauer", ro: "Piața Martorului Pasiv" } },
  { from: 45, to: 48, color: "#e0967a", name: { en: "The Hedonic Treadmill", es: "La Cinta Hedónica", de: "Die hedonische Tretmühle", ro: "Banda de Alergare Hedonică" } }
];
