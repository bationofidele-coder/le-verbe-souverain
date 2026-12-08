/* v20 · La Forge : les virelangues de l'orateur, en 4 phases (texte de l'orateur).
   Chaque entrée : [texte, phase, cible, geste ou consigne de jeu (phase 4)]. */
window.V20V = (function () {
const PHASES = {
  1: { t: "Phase 1 · Les pièges et les percussions", obj: "Réveiller les lèvres et la langue : voyelles, D, K et C.", how: "Lentement d’abord, chaque son bien détaché." },
  2: { t: "Phase 2 · Gymnastique labiale et maxillaire", obj: "Éviter les confusions de syllabes et le bafouillage sur les concepts techniques.", how: "Articulation exagérée : vos muscles du visage doivent chauffer." },
  3: { t: "Phase 3 · Endurance respiratoire", obj: "Un souffle puissant pour tenir les phrases longues sans perdre l’auditoire.", how: "Inspirez par le ventre, puis d’une seule traite, voix pleine jusqu’au dernier mot." },
  4: { t: "Phase 4 · Éloquence théâtrale", obj: "Lier l’émotion, le regard et la posture à la parole.", how: "Avec autorité. Les mains structurent l’espace, le regard tient votre public." }
};
const VIRE = [
  // Phase 1 : pièges et percussions
  ["Pruneau cuit, pruneau cru, pruneau cuit, pruneau cru.", 1, "Le piège vocalique : gymnastique des lèvres"],
  ["Didon dîna, dit-on, du dos d’un dodu dindon.", 1, "La percussion en D"],
  ["Kiki la cocotte demande à Coco le concasseur de cacao un caraco kaki avec un col de macaque.", 1, "La complexité des K et des C"],
  ["Paniers, pianos, paniers, pianos, paniers, pianos.", 1, "Alternance P et PI"],
  ["Gros gras grand grain d’orge, tout gros gras grand grain d’orge.", 1, "Les G et les R"],
  ["Ciel si sage, sans ce chasseur.", 1, "Alternance S et CH"],
  ["Trois petites truites cuites, trois petites truites crues.", 1, "Les T et les R"],
  // Phase 2 : gymnastique labiale et maxillaire
  ["Un généreux déjeuner gênerait des généraux dégénérés.", 2, "Les fricatives J, G, CH"],
  ["Sachez, mon cher Sacha, que Natacha n’attacha pas son chat Pacha qui s’échappa. Cela fâcha Sacha qui chassa Natacha.", 2, "L’alternance S et CH impitoyable"],
  ["Tas de riz, tas de rats. Tas de riz tentant, tas de rats tentés. Tas de riz tentant tenta tas de rats tentés. Tas de rats tentés tâta tas de riz tentant.", 2, "Les dentales rapides"],
  ["Les chaussettes de l’archiduchesse sont-elles sèches ? Archi-sèches !", 2, "S et CH"],
  ["Seize jacinthes sèchent dans seize sachets secs.", 2, "S, C et CH"],
  ["Si six scies scient six cyprès, six cent six scies scient six cent six cyprès.", 2, "Les S en série"],
  ["Combien de sous sont ces saucissons-ci ? Ces saucissons-ci sont à six sous.", 2, "Les S et les CI"],
  // Phase 3 : endurance respiratoire
  ["Le cricri de la crique crie son cri cru et critique car il craint que le croc du crabe ne craque son cricri.", 3, "D’une seule traite"],
  ["C’est l’évadé du Nevada qui dévala dans la vallée, dans la vallée du Nevada, qu’il dévala pour s’évader, sur un vilain vélo volé.", 3, "D’une seule traite"],
  ["Quand un cordonnier cordonne, il cordonne avec sa corde. Mais si la corde du cordonnier décordonne, le cordonnier doit recordonner la corde.", 3, "D’une seule traite"],
  ["Petit pot de beurre, quand te dépetit-pot-de-beurreriseras-tu ? Je me dépetit-pot-de-beurreriserai quand tous les petits pots de beurre se dépetit-pot-de-beurreriseront.", 3, "D’une seule traite"],
  ["Un chasseur sachant chasser doit savoir chasser sans son chien d’arrêt.", 3, "Rythme régulier"],
  // Phase 4 : éloquence théâtrale (geste et intonation)
  ["Suis-je bien chez ce cher Serge ? Ce cher Serge est-il chez lui ?", 4, "Le questionnement direct", "Mains ouvertes, paumes vers le public."],
  ["Écartons ton carton car ton carton nous gêne.", 4, "L’autorité tranchante", "Main ferme, de haut en bas, sur « carton »."],
  ["Mur usé, trou t’y fait, rat t’y met, chat l’y prend.", 4, "Le mystère et la confidence", "Baissez la voix, penchez-vous légèrement en avant."],
  ["Je veux et j’exige d’exquises excuses, car la roue sur la rue roule et la routourne tourne.", 4, "Le grand discours", "Voix forte, posture droite, regard panoramique."],
  ["Trois très gros, gras, grands rats gris grattent.", 4, "Avec gravité", "Voix grave, lente, menaçante."],
  ["La cavale au Valaque avala l’eau du lac et l’eau du lac lava la cavale au Valaque.", 4, "Le conteur", "Comme un récit au coin du feu, une main qui suit l’eau."],
  ["Où niche la pie ? La pie niche haut. Où niche l’oie ? L’oie niche bas.", 4, "Question et réponse", "Montez sur la question, main haute ; descendez sur la réponse, main basse."]
];
// Une phase par jour, en roulement (1, 2, 3, 4) : 4 virelangues de la phase (2 en séance express), objectif affiché
function phaseDu(n) { return (((n || 1) - 1) % 4) + 1; }
function duJour(n, express) {
  const p = phaseDu(n), ids = VIRE.map((v, i) => v[1] === p ? i : -1).filter(i => i >= 0), k = express ? 2 : 4, tour = Math.floor(((n || 1) - 1) / 4);
  const out = []; for (let j = 0; j < k; j++) out.push(ids[(tour * k + j) % ids.length]);
  return Array.from(new Set(out));
}
return { PHASES, VIRE, duJour, phaseDu };
})();
