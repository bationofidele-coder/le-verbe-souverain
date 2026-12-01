// ===== Le Verbe Souverain · v16 · les listes de l'orateur =====
// Repris tels quels du « Plan de maîtrise de la prise de parole » et de la liste de virelangues fournis.
window.V16C = (function () {
"use strict";
// Les 30 mots : [mot, définition, exemple d'usage stratégique]
const MOTS = [
  ["hégémonie", "Domination souveraine d’un État ou d’un groupe sur les autres.", "L’Afrique doit s’affranchir de toute hégémonie extérieure pour définir sa propre trajectoire géoéconomique."],
  ["dégagisme", "Doctrine politique prônant l’éviction radicale des élites en place.", "Le dégagisme qui secoue le Sahel est le symptôme d’un contrat social rompu entre les peuples et leurs dirigeants."],
  ["obsidional", "Qui a rapport à un siège ; sentiment d’être assiégé.", "La propagande de l’AES cultive un sentiment obsidional pour justifier la restriction des libertés publiques."],
  ["bellicisme", "Attitude ou politique qui préconise le recours à la force armée.", "Face aux géants mondiaux, l’Afrique doit substituer au bellicisme une diplomatie de médiation audacieuse."],
  ["syllogisme", "Raisonnement déductif rigoureux reliant deux prémisses à une conclusion.", "Leur argumentaire repose sur un syllogisme fallacieux : si l’aide diminue, alors la souveraineté augmente ; or, c’est l’inverse."],
  ["sophisme", "Argument correct en apparence, mais volontairement trompeur.", "Démonter ce sophisme est essentiel pour protéger nos populations de la manipulation informationnelle."],
  ["holistique", "Qui considère un sujet dans sa globalité, sans isoler ses parties.", "Notre approche de la sécurité alimentaire doit être holistique, liant climat, agriculture et stabilité politique."],
  ["résilience", "Capacité d’un système à surmonter une crise et à se reconstruire.", "La résilience des agriculteurs sahéliens face au terrorisme force le respect et impose un soutien massif."],
  ["imputabilité", "Obligation de rendre compte de ses actes et décisions (accountability).", "L’action humanitaire exige une imputabilité totale envers les donateurs et, surtout, les bénéficiaires."],
  ["paradigme", "Modèle théorique ou vision du monde dominante à une époque donnée.", "Nous assistons à un changement de paradigme où le Sud global conteste l’ordre établi depuis 1945."],
  ["asymétrie", "Déséquilibre des forces ou des moyens entre deux acteurs.", "Le conflit au Sahel est marqué par une asymétrie tactique que seule la coopération régionale peut réduire."],
  ["déliquescence", "État de ce qui perd sa force, sa cohésion ou se corrompt.", "L’insécurité galopante précipite la déliquescence des structures étatiques dans les zones de conflit."],
  ["contingence", "Événement imprévisible qui peut arriver ou non.", "Un leader doit savoir naviguer dans la contingence sans jamais perdre de vue son objectif stratégique."],
  ["rémanence", "Persistance d’un phénomène après la disparition de sa cause.", "La rémanence des structures coloniales entrave encore la pleine autonomie financière de nos nations."],
  ["anthropique", "Causé ou modifié par l’activité humaine (souvent pour le climat).", "Le changement climatique n’est pas une fatalité divine, mais un phénomène anthropique documenté."],
  ["inextricable", "Si complexe qu’on ne puisse pas le démêler ou s’en sortir.", "La double crise sécheresse-terrorisme crée une situation inextricable pour les paysans du Sahel."],
  ["vassalisation", "Processus par lequel un État se soumet à la dépendance d’un autre.", "L’Afrique doit refuser la vassalisation technologique imposée par les géants de la Silicon Valley."],
  ["realpolitik", "Politique fondée sur les réalités concrètes et les intérêts, sans idéologie.", "Dans ce jeu de puissances, seule une realpolitik africaine pragmatique permettra de tirer profit des BRICS."],
  ["écosystémique", "Relatif à l’interaction globale entre les organismes et leur milieu.", "L’usage d’intrants chimiques détruit l’équilibre écosystémique nécessaire à notre sécurité alimentaire."],
  ["disruptif", "Qui crée une rupture brutale avec les méthodes ou modèles établis.", "Ce nouveau projet de gestion humanitaire propose un modèle disruptif fondé sur l’autonomie locale."],
  ["prévarication", "Manquement grave aux devoirs d’une charge, notamment par corruption.", "Nous ne pouvons tolérer que la prévarication de quelques-uns affame le reste de la population."],
  ["sédition", "Révolte collective contre l’autorité publique établie.", "La propagande haineuse alimente des germes de sédition qui menacent l’unité nationale."],
  ["iniquité", "Injustice grave, caractère de ce qui est contraire à l’équité.", "Le système commercial mondial actuel est fondé sur une iniquité flagrante au détriment des producteurs."],
  ["dialectique", "Art de discuter en vue d’atteindre la vérité par le choc des contraires.", "Ma dialectique n’est pas une agression, c’est un outil de clarification des enjeux pour le citoyen."],
  ["épistémologie", "Étude critique des sciences et de la connaissance.", "Sur le climat, nous devons interroger l’épistémologie des données pour contrer le scepticisme infondé."],
  ["coercition", "Action de contraindre quelqu’un à agir d’une certaine manière.", "L’aide internationale ne doit plus être un outil de coercition politique déguisé en solidarité."],
  ["catalyseur", "Élément qui provoque ou accélère une réaction ou un changement.", "Ce recrutement est le catalyseur indispensable pour la réussite de notre projet de sécurité alimentaire."],
  ["léthargie", "État de passivité, d’inaction ou de sommeil profond d’un système.", "L’Afrique doit sortir de sa léthargie diplomatique pour imposer ses conditions aux géants mondiaux."],
  ["systémique", "Qui concerne le système dans son ensemble, et non un point précis.", "La corruption au Sahel est un problème systémique qui nécessite une réforme structurelle profonde."],
  ["doxa", "Ensemble des opinions communes, des préjugés d’une société.", "Je m’oppose à la doxa qui prétend que l’Afrique est condamnée à l’instabilité perpétuelle."],
  ["manichéisme", "Tendance à réduire une question complexe à une opposition Bien/Mal.", "La propagande de l’AES verse dans un manichéisme dangereux qui empêche toute nuance diplomatique."],
  ["obsolescence", "Caractère de ce qui est dépassé, périmé.", "Nous devons acter l’obsolescence des anciens modèles de développement pour inventer les nôtres."],
  ["bifurcation", "Moment où un système change radicalement de direction.", "Le monde arrive à un point de bifurcation écologique où chaque décision compte pour l’avenir du vivant."],
  ["péroraison", "Conclusion d’un discours, souvent vibrante et solennelle.", "Permettez-moi de conclure cette péroraison par un appel à la dignité de chaque citoyen africain."]
];
// Les connecteurs de registre soutenu
const CONNECTEURS = [
  ["Addition", "De surcroît · En outre · Par ailleurs", "La dette entrave l’essor ; de surcroît, elle génère une iniquité systémique."],
  ["Opposition", "Nonobstant · Toutefois · En revanche", "Le modèle est disruptif. Toutefois, il bute sur l’obsolescence des infrastructures."],
  ["Concession", "Certes… mais · Quoique · En dépit de", "Certes, le scepticisme persiste, mais les faits anthropiques sont irréfutables."],
  ["Cause", "Eu égard à · Attendu que · En raison de", "Eu égard à l’asymétrie des menaces au Sahel, la coopération régionale est vitale."],
  ["Conséquence", "Partant · Dès lors · Par voie de conséquence", "Le projet garantit l’accès humanitaire. Dès lors, l’imputabilité est totale."],
  ["Hypothèse", "Dans l’hypothèse où · À supposer que", "À supposer que le multilatéralisme décline, l’Afrique doit acter sa propre realpolitik."],
  ["Synthèse", "Somme toute · En définitive · En somme", "En définitive, la parole n’est que le catalyseur d’une volonté politique retrouvée."]
];
// La technique du pont (Acknowledge, Bridge, Communicate)
const PONT = [
  ["Reconnaître", "Accuser réception de la question avec respect.", "« C’est une question légitime… »"],
  ["Faire le pont", "Un connecteur de transition vers votre message.", "« …toutefois, l’enjeu central qu’il faut souligner est… »"],
  ["Communiquer", "Délivrer le message stratégique avec des faits tangibles.", "« Les faits sont les suivants : … »"]
];
// Les virelangues : [phrase, phase]
const PHASES = {
  1: { t: "Phase 1 · Les alternances", how: "Articulez chaque consonne, sans forcer." },
  2: { t: "Phase 2 · La précision chirurgicale", how: "Grande inspiration, puis d’une seule traite, clairement." },
  3: { t: "Phase 3 · L’endurance et le rythme", how: "Jusqu’au bout sans reprendre votre souffle, ton persuasif." },
  4: { t: "Phase 4 · L’éloquence et l’intonation", how: "Debout, les mains qui appuient, comme devant 500 personnes." }
};
const VIRE = [
  ["Paniers, pianos, paniers, pianos, paniers, pianos.", 1, "Alternance P/B"],
  ["Gros gras grand grain d’orge, tout gros gras grand grain d’orge.", 1, "Alternance K/G"],
  ["Ciel si sage, sans ce chasseur.", 1, "Alternance S/CH"],
  ["Trois petites truites cuites, trois petites truites crues.", 1, "Les dentales T/D"],
  ["Les chaussettes de l’archiduchesse sont-elles sèches ? Archi-sèches !", 2, "S et CH"],
  ["Seize jacinthes sèchent dans seize sachets secs.", 2, "S, C et CH"],
  ["Petit pot de beurre, quand te dépetit-pot-de-beurreriseras-tu ? Je me dépetit-pot-de-beurreriserai quand tous les petits pots de beurre se dépetit-pot-de-beurreriseront.", 2, "P, L et R"],
  ["Je veux et j’exige d’exquises excuses.", 2, "S et X"],
  ["Un chasseur sachant chasser doit savoir chasser sans son chien d’arrêt.", 3, "Endurance"],
  ["Si six scies scient six cyprès, six cent six scies scient six cent six cyprès.", 3, "Endurance"],
  ["Combien de sous sont ces saucissons-ci ? Ces saucissons-ci sont à six sous.", 3, "Endurance"],
  ["Dis-moi gros gras grand grain d’orge, quand te dé-gros-gras-grand-grain-d’orgeriseras-tu ? Je me dé-gros-gras-grand-grain-d’orgeriserai quand tous les gros gras grands grains d’orge se dé-gros-gras-grand-grain-d’orgeriseront.", 3, "Niveau avancé"],
  ["Trois très gros, gras, grands rats gris grattent.", 4, "Avec gravité et ancrage"],
  ["La cavale au Valaque avala l’eau du lac et l’eau du lac lava la cavale au Valaque.", 4, "En crescendo, de plus en plus fort"],
  ["Où niche la pie ? La pie niche haut. Où niche l’oie ? L’oie niche bas. Où niche le hibou ? Le hibou niche ni haut ni bas.", 4, "Jouez avec les silences"]
];
return { MOTS, CONNECTEURS, PONT, PHASES, VIRE };
})();
