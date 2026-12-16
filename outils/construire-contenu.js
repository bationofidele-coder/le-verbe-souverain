// Construit academie-contenu.js à partir des contenus éprouvés des versions 12 à 21
// et des contenus propres à l'Académie (missions vidéo, jeux de connecteurs, situations réelles).
// Usage : node outils/extraire-contenus.js /tmp/all.json && node outils/construire-contenu.js /tmp/all.json
const fs = require("fs");
const a = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));

// 1. Virelangues : texte, niveau 1 à 4, difficulté visée
const vire = [...a.V20V.VIRE, ...a.V16C.VIRE].map(v => ({ t: v[0], n: v[1], k: v[2] }))
  .filter((v, i, all) => all.findIndex(w => w.t === v.t) === i);

// 2. Mots : sens court (avant le premier point-virgule), exemple
const court = s => { s = String(s || "").split(/ ; |;/)[0].trim(); return s.replace(/\.$/, "") + "."; };
const mots = a.V20S.mots.map(m => ({ m: m.m, d: court(m.def), ex: m.ex, th: m.theme, n: m.niv || 1 }));

// 3. Connecteurs par fonction
const conn = a.V20S.conn.map(c => ({ c: c.c, f: c.f, ex: c.ex }));
const fonctions = a.V20S.fonctions;

// 4. Méthodes, sujets et réponses modèles (réponse rédigée partie par partie)
const methodes = {};
for (const [k, m] of Object.entries(a.V15C.M)) methodes[k] = { t: m.t, sec: m.sec, parts: m.parts.map(p => [p[0], p[1]]), fin: m.end || "" };
const sujets = a.V15C.SUBJ;

// 5. Questions difficiles, répliques et motions de débat
const hostiles = a.V15C.HOSTILE;
const motions = a.V17C.THEMES.flatMap(t => t.motions);

// 6. Vidéos : une mission d'observation, une question, l'explication de l'expert, un défi
const videos = [
  { id: "mPvcBSHIo04", who: "Bertrand Périer", t: "Structurer son discours", sec: 240,
    mission: "Repérez les cinq étapes de sa structure.", q: "Quelles étapes avez-vous repérées ?",
    tech: "Capter, raconter, argumenter, réfuter, conclure. Chaque étape a une fonction : l'auditoire suit parce qu'il sait où il va.",
    defi: "Défendez l'irrigation goutte-à-goutte en suivant ces cinq étapes.", dsec: 90 },
  { id: "GNFVIX2B7XI", who: "Aguere", t: "Le silence dans le discours", sec: 240,
    mission: "Observez où il place ses silences, et pourquoi.", q: "À quoi servent ces silences ?",
    tech: "Un silence avant l'idée crée l'attente ; après, il laisse l'idée s'imprimer. Il remplace aussi le « euh ».",
    defi: "Présentez votre projet avec deux silences : avant et après votre chiffre clé.", dsec: 60 },
  { id: "9zRL5wLHTeA", who: "Clément Bergon", t: "Comment commencer un discours", sec: 240,
    mission: "Notez les façons d'accrocher dès la première phrase.", q: "Quelles accroches avez-vous retenues ?",
    tech: "La première phrase décide de l'attention : une question, un chiffre, une image, une histoire. Jamais « je vais vous parler de ».",
    defi: "Devant des bailleurs, ouvrez par une accroche forte, puis enchaînez.", dsec: 45 },
  { id: "ciPxDfg4mxk", who: "Bertrand Périer", t: "Prendre la parole en réunion", sec: 240,
    mission: "Repérez comment il conseille de prendre sa place en réunion.", q: "Que faut-il faire pour exister en réunion ?",
    tech: "Préparer une intervention, parler tôt, accrocher dès la première phrase. Celui qui se tait laisse les autres décider pour lui.",
    defi: "En réunion de coordination, proposez une décision dès votre première phrase.", dsec: 45 },
  { id: "VPLgoY0hqmc", who: "Bertrand Périer", t: "Apprendre à improviser", sec: 240,
    mission: "Observez ce qui rend l'improvisation possible.", q: "Comment improviser sans dire n'importe quoi ?",
    tech: "On improvise bien ce qu'on a préparé : des structures et des idées prêtes. La forme naît dans l'instant, pas le fond.",
    defi: "Sans préparation : la sécurité alimentaire en 2035, avec une structure claire.", dsec: 60 },
  { id: "zsLnoxl3kL0", who: "Bertrand Périer", t: "Argumenter son discours", sec: 240,
    mission: "Repérez où il va chercher ses arguments.", q: "Où trouver de bons arguments ?",
    tech: "Chercher dans plusieurs rubriques : faits, conséquences, valeurs, coûts, exemples. Puis formuler chaque argument sans tic.",
    defi: "Trois arguments de rubriques différentes pour scolariser les filles en milieu rural.", dsec: 60 },
  { id: "zdchnvrLOMU", who: "Clément Viktorovitch", t: "La rhétorique du « mais »", sec: 240,
    mission: "Observez quelle partie de la phrase le « mais » renforce.", q: "Que fait le « mais » à une phrase ?",
    tech: "Ce qui suit « mais » pèse le plus. L'objection avant, votre idée après : « C'est coûteux, mais c'est rentable ».",
    defi: "On vous dit : « Votre projet coûte trop cher. » Répondez en finissant après un « mais ».", dsec: 45 },
  { id: "PwIfCRbVKY0", who: "Bertrand Périer", t: "La communication non verbale", sec: 240,
    mission: "Observez son regard et ses silences.", q: "Que retenez-vous sur le regard et le silence ?",
    tech: "Une phrase, un regard. Le silence donne du poids aux mots. Le corps parle avant la voix : il doit dire la même chose.",
    defi: "Une minute sur votre métier, en regardant l'objectif à chaque fin de phrase.", dsec: 60 },
  { id: "j9bxkxLtZBE", who: "Bertrand Périer", t: "Gérer son trac", sec: 240,
    mission: "Notez les deux outils qu'il propose contre le trac.", q: "Quels outils contre le trac avez-vous notés ?",
    tech: "Le trac est une énergie normale. Une respiration lente et la visualisation du succès la transforment en présence.",
    defi: "Décrivez au présent votre prochaine prise de parole réussie, avec des détails.", dsec: 45 },
  { id: "21nT07TXnUM", who: "Nicolas Mel", t: "Préparer un discours en cinq minutes", sec: 240,
    mission: "Repérez les étapes de sa préparation rapide.", q: "Quelles étapes avez-vous repérées ?",
    tech: "Un message en une phrase, trois idées, une accroche, une conclusion. Le reste est du détail.",
    defi: "Préparez à voix haute : message, trois idées, accroche et conclusion sur la gestion de l'eau.", dsec: 60 },
  { id: "FdA3PAPZLzY", who: "Nicolas Mel", t: "Comment faire un storytelling", sec: 240,
    mission: "Repérez ce qui fait tenir une histoire.", q: "Quel est l'ingrédient clé d'une histoire ?",
    tech: "Un personnage, un obstacle, un choix, un changement. Sans obstacle, pas d'histoire ; sans changement, pas de leçon.",
    defi: "Racontez une productrice qui surmonte un obstacle grâce à votre projet.", dsec: 60 },
  { id: "UTz_IqqhbAg", who: "Bertrand Périer, TV5 Monde", t: "« La parole est un sport de combat »", sec: 240,
    mission: "Retenez un conseil pour rendre la parole plus fluide.", q: "Quel conseil appliquerez-vous dès aujourd'hui ?",
    tech: "La parole s'entraîne comme un sport : régularité, structure, suppression des tics. La fluidité vient de la répétition.",
    defi: "Une minute sur votre métier, sans aucun « euh » : remplacez-les par des silences.", dsec: 60 },
  { id: "rO46_mv8hdw", who: "Brut", t: "Six conseils d'un ex-négociateur du RAID", sec: 240,
    mission: "Observez comment il calme une personne sans céder.", q: "Quel conseil du négociateur retenez-vous ?",
    tech: "Écouter, reformuler, rester calme. Reformuler prouve que l'autre est entendu : c'est alors seulement qu'il peut écouter.",
    defi: "Un chef de village est furieux : reformulez sa colère, puis proposez une solution.", dsec: 45 },
  { id: "0WxPkhch8W4", who: "Loïc Filibert", t: "La posture de l'orateur", sec: 240,
    mission: "Observez la position de ses pieds et de son poids.", q: "Comment décririez-vous la posture d'ancrage ?",
    tech: "Pieds à la largeur du bassin, poids réparti, genoux souples. L'ancrage stabilise la voix et le regard.",
    defi: "Debout et ancré, une minute sur votre ambition, sans bouger les pieds.", dsec: 60 },
  { id: "cZzb_20vc3E", who: "Christine Morlet", t: "Gérer le trac avant de parler", sec: 240,
    mission: "Notez les quatre temps de sa respiration.", q: "Quels sont les quatre temps ?",
    tech: "Une respiration abdominale lente, quelques minutes avant de parler : le cœur ralentit, la voix descend et se pose.",
    defi: "Après trois respirations lentes, ouvrez une réunion difficile, voix posée.", dsec: 45 },
  { id: "x9asd81UmIc", who: "Bertrand Périer", t: "Oser parler en public", sec: 240,
    mission: "Repérez la première mission qu'il donne.", q: "Quelle est cette première mission ?",
    tech: "La parole se travaille comme un instrument : un peu chaque jour, avec un vocabulaire qui s'enrichit sans cesse.",
    defi: "Placez trois mots que vous n'employez jamais à l'oral, en une minute.", dsec: 60 }
];

// 7. Situations réelles pour les mots : qui écoute, et ce que vous devez faire
const situations = [
  ["Convainquez", "un bailleur de fonds de renouveler votre financement"],
  ["Défendez", "votre plan devant le comité de pilotage"],
  ["Expliquez", "votre projet à une délégation ministérielle"],
  ["Répondez", "au recruteur qui demande pourquoi vous choisir"],
  ["Présentez", "un bilan de coordination humanitaire aux partenaires"],
  ["Plaidez", "pour l'adaptation climatique devant des élus locaux"],
  ["Négociez", "un délai supplémentaire avec un partenaire exigeant"],
  ["Mobilisez", "des jeunes leaders pour une campagne citoyenne"],
  ["Justifiez", "un choix budgétaire devant un auditeur"],
  ["Rassurez", "une communauté agricole inquiète après une mauvaise saison"],
  ["Répondez", "à un journaliste sur la sécurité alimentaire au Sahel"],
  ["Proposez", "une réforme de gouvernance locale au conseil municipal"]
];

// 8. Connecteurs : affirmations à prolonger, idées à relier
const affirmations = [
  "Les pluies sont devenues irrégulières dans tout le Sahel.",
  "Les femmes produisent l'essentiel de la nourriture, mais possèdent peu de terres.",
  "Le budget du projet a été réduit de vingt pour cent.",
  "Les jeunes quittent les villages pour les villes.",
  "Les coopératives qui stockent leurs récoltes vendent plus cher.",
  "La confiance entre les communautés et l'État s'est affaiblie.",
  "Les forages construits il y a dix ans tombent en panne.",
  "Les cantines scolaires ont fait remonter la fréquentation des filles.",
  "Les engrais importés coûtent deux fois plus cher qu'il y a trois ans.",
  "Les élus locaux manquent de moyens pour appliquer leurs décisions.",
  "Les données de suivi arrivent souvent trop tard pour décider.",
  "Les bailleurs exigent des résultats mesurables dès la première année.",
  "Les conflits autour des points d'eau augmentent en saison sèche.",
  "Les radios communautaires touchent les zones que l'internet n'atteint pas.",
  "Les petites exploitations nourrissent la majorité de la population."
];
const triplets = [
  ["sécheresse", "semences locales", "revenus"],
  ["jeunesse", "chômage", "agriculture"],
  ["femmes", "foncier", "sécurité alimentaire"],
  ["gouvernance", "transparence", "confiance"],
  ["climat", "migrations", "conflits"],
  ["école", "filles", "mariage précoce"],
  ["bailleur", "résultats", "redevabilité"],
  ["eau", "santé", "productivité"],
  ["coopérative", "stockage", "prix"],
  ["démocratie", "élections", "légitimité"],
  ["données", "décision", "efficacité"],
  ["formation", "leadership", "autonomie"]
];

// 9. Le plan de la semaine : une méthode par jour, liée à une situation réelle
const plan = {
  1: { m: "prep", ou: "Entretien d'embauche ou question piège" },
  2: { m: "psa", ou: "Présentation devant un bailleur" },
  3: { m: "qem", ou: "Point en réunion de coordination" },
  4: { m: "refut", ou: "Débat ou interview contradictoire" },
  5: { m: "recit", ou: "Plaidoyer humanitaire" },
  6: { m: "tas", ou: "Position devant un comité" },
  0: { m: "prep", ou: "Question difficile d'un journaliste" }
};

const AC = { vire, mots, conn, fonctions, methodes, sujets, hostiles, motions, videos, situations, affirmations, triplets, plan };
const out = "// Le Verbe Souverain · Académie · contenu (généré par outils/construire-contenu.js, ne pas modifier à la main)\nwindow.AC = " + JSON.stringify(AC) + ";\n";
fs.writeFileSync("academie-contenu.js", out);
console.log("academie-contenu.js :", out.length, "octets ·", vire.length, "virelangues ·", mots.length, "mots ·", conn.length, "connecteurs ·", videos.length, "vidéos");
