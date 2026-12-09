/* v21 · Structurer sa pensée chaque jour : une méthode par contexte (discours, réunion, improvisation, question, débat).
   Les « guides » sont des RÉPONSES MODÈLES prononçables, à la première personne, jamais des consignes. */
(function () {
const K = window.V15C;
K.M.qem = {
  t: "Quoi ? Et alors ? Et maintenant ?", long: "Quoi · Et alors · Et maintenant", sec: 60,
  use: "Improviser sans préparation : prise de parole surprise, toast, question imprévue en réunion.",
  parts: [
    ["Quoi ?", "Le fait, l’idée ou la situation, en une phrase simple.", "« Ce qui se passe, c’est… »"],
    ["Et alors ?", "Pourquoi cela compte, pour ceux qui vous écoutent.", "« Et cela compte parce que… »"],
    ["Et maintenant ?", "Ce que l’on fait, ou ce que vous proposez, tout de suite.", "« Alors, ce que je propose… »"]
  ],
  end: "Finissez sur l’action, en une phrase, puis taisez-vous.",
  lit: "Matt Abrahams (Stanford, « Think Faster, Talk Smarter », 2023) recommande cette structure pour la parole spontanée ; elle reprend le cycle réflexif de Rolfe (2001). Un plan court appliqué vite vaut mieux qu’une improvisation sans plan."
};
K.M.refut = {
  t: "La réfutation en 4 temps", long: "Thèse · Reformuler · Réfuter · Prouver · Conclure", sec: 75,
  use: "Débattre, répondre à un contradicteur, défendre une position devant un panel.",
  parts: [
    ["Thèse", "Votre position, la vôtre, dès la première phrase.", "« Ma position : … »"],
    ["Reformuler", "L’argument adverse, reformulé honnêtement.", "« Vous dites que… »"],
    ["Réfuter", "Ce qui le fait tomber : la faille, la limite, l’oubli.", "« Mais… »"],
    ["Prouver", "La preuve : un fait, un chiffre, un exemple.", "« Parce que… »"],
    ["Conclure", "La thèse redite, renforcée.", "« Donc… »"]
  ],
  end: "Ne restez jamais au milieu : la dernière phrase tranche, en votre faveur.",
  lit: "Toulmin (1958) : une thèse vaut par ses preuves et par sa réponse aux objections. Méta-analyses d’Allen (1991) et d’O’Keefe (1999) : exposer l’objection puis la réfuter convainc davantage qu’un discours à sens unique. Allen et al. (2002) : le débat entraîne la pensée critique."
};
K.SUBJ.qem = [
  { s: "On vous tend le micro à l’improviste : « Un mot sur la saison des pluies qui s’annonce ? »", g: ["Les prévisions annoncent une saison plus courte que la normale dans le nord du pays.", "Et cela compte, parce qu’une saison courte, sans semences adaptées, c’est une récolte perdue pour les familles qui vivent de leur champ.", "Alors je propose qu’on distribue dès ce mois-ci des variétés à cycle court, et qu’on prévienne les producteurs par la radio communautaire."] },
  { s: "En réunion, votre directeur se tourne vers vous : « Que pensez-vous du retard des rapports ? »", g: ["Trois rapports de suivi sur cinq sont arrivés en retard ce trimestre.", "Et cela compte, parce que le bailleur juge notre sérieux sur ces dates, avant même nos résultats.", "Alors je propose un calendrier partagé et un point de cinq minutes chaque lundi, à partir de la semaine prochaine."] },
  { s: "À un mariage, on vous demande de dire quelques mots aux jeunes mariés.", g: ["Aujourd’hui, deux familles deviennent une seule.", "Et cela compte, parce qu’au Sahel, on ne réussit jamais seul : on réussit en famille, et en s’entraidant.", "Alors levons nos verres, et promettons-leur d’être là, dans les bonnes saisons comme dans les mauvaises."] },
  { s: "Un journaliste vous arrête : « En une minute, pourquoi parler de souveraineté alimentaire ? »", g: ["Aujourd’hui, une grande partie du riz que nous mangeons vient de l’étranger.", "Et cela compte, parce qu’à chaque crise sur les marchés mondiaux, c’est notre assiette qui paie.", "Alors il faut produire, transformer et acheter local, à commencer par les cantines scolaires."] },
  { s: "Dans un atelier, l’animateur vous demande : « Une leçon de votre dernier projet ? »", g: ["Sur mon dernier projet, la production était bonne, mais la vente a échoué.", "Et cela compte, parce qu’un paysan ne vit pas de ce qu’il récolte, il vit de ce qu’il vend.", "Alors, désormais, je commence chaque projet par les acheteurs, avant les semences."] },
  { s: "Un bailleur vous croise dans le couloir : « Alors, où en est votre programme ? »", g: ["Nous avons atteint les deux tiers des ménages prévus, avec trois mois d’avance.", "Et cela compte, parce que la période de soudure approche et que ces familles auront des réserves.", "Alors je vous propose une visite de terrain le mois prochain, pour voir les résultats de vos propres yeux."] }
];
K.SUBJ.refut = [
  { s: "Motion : « Les bailleurs doivent financer la prévention avant l’urgence. » Votre contradicteur : « En pleine crise, chaque franc doit sauver des vies tout de suite. »", g: ["Ma position : financer la prévention d’abord, c’est sauver plus de vies.", "Vous dites qu’en pleine crise, chaque franc doit aller à l’urgence.", "Mais l’urgence arrive toujours trop tard et coûte toujours plus cher.", "Parce qu’un franc investi dans l’alerte précoce et les réserves évite plusieurs francs d’aide d’urgence, et que les crises du Sahel sont largement prévisibles.", "Donc, si nous voulons sauver des vies, finançons d’abord ce qui empêche la crise."] },
  { s: "Motion : « Il faut taxer le riz importé. » Votre contradicteur : « Une taxe fera flamber le prix pour les ménages pauvres. »", g: ["Ma position : une taxe progressive sur le riz importé protège nos producteurs.", "Vous dites qu’elle fera flamber le prix pour les ménages pauvres.", "Mais une taxe progressive, réinvestie dans la filière, fait baisser le prix du riz local.", "Parce que le produit de la taxe finance la transformation et le stockage, qui sont aujourd’hui le vrai goulot.", "Donc la taxe ne frappe pas les pauvres : elle finance leur riz de demain."] },
  { s: "Motion : « Les jeunes doivent rester à la terre. » Votre contradicteur : « L’agriculture ne nourrit pas son homme : qu’ils partent en ville. »", g: ["Ma position : la terre peut retenir les jeunes, si elle les paie.", "Vous dites que l’agriculture ne nourrit pas son homme.", "Mais c’est la production brute qui paie mal, pas l’agriculture.", "Parce que ceux qui transforment et vendent eux-mêmes leur récolte gagnent bien davantage que ceux qui la bradent au bord du champ.", "Donc, finançons la transformation, et les jeunes resteront."] },
  { s: "Motion : « L’aide alimentaire en espèces vaut mieux que l’aide en nature. » Votre contradicteur : « L’argent sera détourné ou mal dépensé. »", g: ["Ma position : l’aide en espèces est plus digne et plus efficace.", "Vous dites que l’argent sera détourné ou mal dépensé.", "Mais les familles savent mieux que nous ce dont elles ont besoin.", "Parce que les évaluations des transferts monétaires montrent qu’ils servent d’abord à la nourriture et qu’ils font vivre les marchés locaux.", "Donc donnons de l’argent, avec un suivi sérieux, plutôt que des sacs."] },
  { s: "Motion : « Il faut enseigner en langues nationales au primaire. » Votre contradicteur : « Le français est la langue de la réussite. »", g: ["Ma position : les premières années d’école doivent se faire dans la langue de l’enfant.", "Vous dites que le français est la langue de la réussite.", "Mais on n’apprend pas bien une seconde langue sans savoir d’abord lire dans la sienne.", "Parce qu’un enfant qui apprend à lire dans sa langue apprend ensuite le français plus vite et mieux.", "Donc le bilinguisme précoce sert le français au lieu de le menacer."] },
  { s: "Motion : « Les ONG doivent céder la conduite des projets aux organisations locales. » Votre contradicteur : « Les organisations locales n’ont pas les capacités de gestion. »", g: ["Ma position : la conduite des projets doit revenir aux organisations locales.", "Vous dites qu’elles n’ont pas les capacités de gestion.", "Mais ces capacités ne s’acquièrent qu’en gérant vraiment.", "Parce que les organisations locales connaissent le terrain, restent après la fin du projet, et que l’accompagnement peut couvrir la gestion.", "Donc transférons la conduite maintenant, avec un accompagnement, au lieu d’attendre un jour qui ne vient jamais."] }
];
K.SK.structurer = { t: "STRUCTURER SA PENSÉE", ic: "🏛️", c: "pensee" };
// Les cinq contextes, un par jour de la semaine ; la réunion alterne compte rendu (écouté) et animation
K.CTX21 = {
  1: { ctx: "Question", kind: "methode", m: "prep", why: "Répondre à une question, même piège, en une minute." },
  2: { ctx: "Discours", kind: "methode", m: "psa", why: "Plaider et mobiliser : bailleurs, élus, communautés." },
  3: { ctx: "Improvisation", kind: "methode", m: "qem", why: "Parler sans préparation, avec un plan court." },
  4: { ctx: "Débat", kind: "methode", m: "refut", why: "Défendre sa position face à un contradicteur." },
  5: { ctx: "Réunion", kind: "cr", alt: "reunion", why: "Rendre compte, puis animer : l’essentiel d’abord." }
};
})();
