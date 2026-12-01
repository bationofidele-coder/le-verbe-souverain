// ===== Le Verbe Souverain · v17 · le référentiel de l'expert et l'arène =====
// Données pures, séparées du moteur : on ajoute une compétence, un débat ou un métier sans toucher au code.
window.V17C = (function () {
"use strict";

// ---------------------------------------------------------------------
// LE MENU : les compétences, groupées en familles
// ---------------------------------------------------------------------
const FAMILLES = [
  ["Structurer", ["methode:prep", "methode:psa", "methode:recit", "methode:tas", "entretien"]],
  ["Convaincre", ["debat", "nego", "leadership", "trac"]],
  ["Corps et voix", ["corps", "voix"]],
  ["Esprit", ["impro", "memoire", "attention", "vocab", "culture", "rappel"]]
];
const NOMS = {
  "methode:prep": "PREP · répondre en une minute", "methode:psa": "Problème · Solution · Action", "methode:recit": "Récit en 5 temps", "methode:tas": "Thèse · Antithèse · Synthèse",
  entretien: "Entretien d’embauche", debat: "Débat face-à-face", nego: "Négociation", leadership: "Leadership", trac: "Question hostile (le pont)",
  corps: "Corps et regard", voix: "Voix et silences", impro: "Improvisation · agilité", memoire: "Mémoire (méthode des lieux)", attention: "Attention (n-back)", vocab: "Vocabulaire engagé", culture: "Culture générale", rappel: "Rappel de la semaine"
};

// ---------------------------------------------------------------------
// LE RÉFÉRENTIEL DE L'EXPERT : règles et critères observables, avec leurs sources
// ---------------------------------------------------------------------
const REF = {
  debat: {
    expert: "L’arbitre de débat",
    regles: ["Une thèse claire, puis ses preuves et le lien qui les unit (modèle de Toulmin).", "Reformuler l’argument adverse avant de le réfuter.", "Attaquer l’argument, jamais la personne.", "Chaque affirmation chiffrée doit pouvoir être sourcée.", "Conclure en revenant à la thèse, plus forte."],
    criteres: [["these", "Thèse claire dès la première phrase"], ["preuves", "Preuves précises : faits, chiffres, exemples"], ["refutation", "Réfutation qui reformule puis répond à l’argument adverse"], ["conclusion", "Conclusion qui ramène à la thèse"], ["calme", "Calme et débit maîtrisés, sans « euh »"]],
    sources: "Toulmin, The Uses of Argument (1958) ; van Eemeren et Grootendorst, A Systematic Theory of Argumentation (2004) ; Walton, Reed et Macagno, Argumentation Schemes (2008)."
  },
  methode: { expert: "L’architecte du discours", sources: "Minto, The Pyramid Principle (1987) ; Monroe (1935) ; Freytag (1863) ; Allen (1991) et O’Keefe (1999)." },
  entretien: { expert: "La recruteuse", sources: "Schmidt et Hunter, Psychological Bulletin (1998) ; Campion, Palmer et Campion, Personnel Psychology (1997) ; méthode STAR." },
  nego: { expert: "La négociatrice", sources: "Fisher et Ury, Getting to Yes (1981) ; Galinsky et Mussweiler, Journal of Personality and Social Psychology (2001), sur l’ancrage de la première offre." },
  leadership: { expert: "Le mobilisateur", sources: "Steffens et Haslam, PLoS ONE (2013) ; Haslam, Reicher et Platow, The New Psychology of Leadership (2011)." },
  trac: { expert: "Le préparateur mental", sources: "Brooks, Journal of Experimental Psychology: General (2014) ; Jamieson et al., Journal of Experimental Social Psychology (2010) ; Balban et al., Cell Reports Medicine (2023)." },
  corps: { expert: "Le coach de scène", sources: "Goldin-Meadow et Alibali, Annual Review of Psychology (2013). La « posture de pouvoir » n’est pas retenue : sa réplication a échoué (Ranehill et al., 2015)." },
  voix: { expert: "La coach vocale", sources: "Niebuhr, Voße et Brem, Computers in Human Behavior (2016) ; Goldman-Eisler, Psycholinguistics (1968), sur les pauses." },
  impro: { expert: "L’improvisateur", sources: "Johnstone, Impro (1979) ; Minto (1987)." },
  memoire: { expert: "Le mnémoniste", sources: "Dresler et al., Neuron (2017) ; Roediger et Karpicke, Psychological Science (2006) ; Cepeda et al., Psychological Bulletin (2006)." },
  attention: { expert: "Le coach d’attention", sources: "Jaeggi et al., PNAS (2008) ; Melby-Lervåg et Hulme (2013, 2016) : effets surtout sur des tâches proches." },
  vocab: { expert: "Le lexicologue", sources: "Roediger et Karpicke (2006) ; Cepeda et al. (2006), répétition espacée." },
  culture: { expert: "Le professeur d’histoire", sources: "Slamecka et Graf (1978), effet de génération." },
  rappel: { expert: "Le mnémoniste", sources: "Roediger et Karpicke (2006) ; Cepeda et al. (2006)." },
  retour: "Hattie et Timperley, Review of Educational Research (2007) : un bon retour dit où l’on va, où l’on en est, et quoi faire ensuite ; il porte sur la tâche, jamais sur la personne (Kluger et DeNisi, 1996)."
};

// ---------------------------------------------------------------------
// L'ARÈNE : thèmes de débat et fiches de connaissances (faits établis, datés)
// Dans la version Claude, l'expert complète ces fiches à chaque débat.
// ---------------------------------------------------------------------
const THEMES = [
  { id: "coups", t: "Les coups d’État", motions: ["Les coups d’État au Sahel ont-ils renforcé la souveraineté des pays concernés ?", "L’Union africaine doit-elle suspendre systématiquement les pays après un coup d’État ?", "Une transition militaire peut-elle être plus légitime qu’un gouvernement élu ?"],
    faits: ["Depuis 2020, l’Afrique de l’Ouest et du Centre a connu une série de coups d’État : Mali (2020 et 2021), Guinée (2021), Burkina Faso (deux en 2022), Niger (2023), Gabon (2023).", "L’Union africaine suspend en principe tout État où survient un changement anticonstitutionnel de gouvernement (Déclaration de Lomé, 2000 ; Charte africaine de la démocratie, des élections et de la gouvernance, adoptée en 2007).", "Le Mali, le Burkina Faso et le Niger ont créé l’Alliance des États du Sahel en 2023 et quitté la CEDEAO (retrait effectif en janvier 2025)."] },
  { id: "ukraine", t: "La Russie et l’Ukraine", motions: ["L’Afrique a-t-elle raison de rester neutre dans la guerre entre la Russie et l’Ukraine ?", "Les sanctions contre la Russie sont-elles efficaces ?", "La guerre en Ukraine a-t-elle révélé la dépendance alimentaire de l’Afrique ?"],
    faits: ["La Russie a annexé la Crimée en 2014 et lancé une invasion à grande échelle de l’Ukraine le 24 février 2022.", "Le 2 mars 2022, l’Assemblée générale des Nations unies a exigé le retrait russe (141 voix pour, 5 contre, 35 abstentions) ; de nombreux pays africains se sont abstenus.", "L’Ukraine et la Russie comptaient parmi les grands exportateurs mondiaux de blé ; la guerre a fait flamber les prix des céréales et des engrais en 2022."] },
  { id: "democratie", t: "La démocratie et ses enjeux", motions: ["La démocratie électorale est-elle adaptée aux réalités africaines ?", "Faut-il limiter le nombre de mandats présidentiels partout en Afrique ?", "Le développement doit-il passer avant la démocratie ?"],
    faits: ["La Charte africaine de la démocratie, des élections et de la gouvernance (2007) engage ses signataires à des élections régulières, transparentes et libres.", "Plusieurs chefs d’État africains ont modifié la Constitution pour prolonger leur mandat : les limites de mandats sont un débat central sur le continent.", "Les grands indices internationaux (Freedom House, V-Dem, The Economist) décrivent depuis le milieu des années 2000 un recul démocratique mondial."] },
  { id: "geopolitique", t: "La géopolitique mondiale", motions: ["L’élargissement des BRICS profite-t-il à l’Afrique ?", "L’Afrique doit-elle avoir un siège permanent au Conseil de sécurité ?", "Le multilatéralisme est-il en train de mourir ?"],
    faits: ["Les BRICS (Brésil, Russie, Inde, Chine, Afrique du Sud) se sont élargis en 2024, notamment à l’Égypte, à l’Éthiopie, à l’Iran et aux Émirats arabes unis.", "L’Union africaine est devenue membre permanent du G20 en 2023.", "Le Conseil de sécurité de l’ONU compte 5 membres permanents dotés du droit de veto ; aucun n’est africain. Le « consensus d’Ezulwini » (2005) réclame deux sièges permanents pour l’Afrique."] },
  { id: "iran", t: "L’Iran et les droits humains", motions: ["La communauté internationale doit-elle sanctionner l’Iran pour ses violations des droits humains ?", "Les sanctions économiques protègent-elles ou punissent-elles les populations ?", "La pression extérieure peut-elle faire progresser les droits des femmes ?"],
    faits: ["La mort de Mahsa Amini, le 16 septembre 2022, après son arrestation par la police des mœurs, a déclenché le mouvement « Femme, Vie, Liberté ».", "Le prix Nobel de la paix 2023 a été attribué à la militante iranienne Narges Mohammadi, alors emprisonnée.", "Selon Amnesty International, l’Iran figure chaque année parmi les pays qui exécutent le plus de condamnés à mort."] },
  { id: "metier", t: "Mon métier : sécurité alimentaire et humanitaire", motions: ["L’aide alimentaire d’urgence nuit-elle à l’agriculture locale ?", "Les ONG internationales doivent-elles céder la place aux organisations locales ?", "La souveraineté alimentaire passe-t-elle par la fermeture des frontières ?"],
    faits: ["L’objectif de développement durable n° 2, « Faim zéro », vise à éliminer la faim d’ici 2030.", "Lors du Sommet humanitaire mondial de 2016, le « Grand Bargain » a fixé l’objectif de transférer au moins 25 % des financements humanitaires aux acteurs locaux et nationaux.", "Le Cadre harmonisé est l’outil commun d’analyse de l’insécurité alimentaire en Afrique de l’Ouest et au Sahel."] },
  { id: "entretien", t: "Entretiens d’embauche", motions: ["Défendez votre candidature face à un recruteur sceptique.", "Un recruteur conteste votre expérience de terrain : convainquez-le.", "Défendez votre prétention salariale."],
    faits: ["Les entretiens structurés prédisent mieux la réussite que les entretiens libres (Schmidt et Hunter, 1998).", "Les recruteurs attendent des réponses structurées et des preuves : la méthode STAR (Situation, Tâche, Action, Résultat) en est la forme la plus courante.", "Une bonne réponse finit sur ce que vous apporterez au poste, pas sur votre passé."] },
  { id: "libre", t: "Sujet libre", motions: [], faits: [] }
];
// Répliques de secours de l'adversaire (hors Claude), par mouvement
const REPLIQUES = {
  preuve: ["Vous affirmez, mais où sont vos preuves ? Donnez-moi un chiffre, un seul.", "C’est une opinion, pas un fait. Sur quoi vous appuyez-vous ?"],
  contre: ["Je vois exactement l’inverse sur le terrain. Votre raisonnement ignore les réalités locales.", "Votre argument se retourne contre vous : ce que vous décrivez prouve plutôt ma thèse."],
  cout: ["Et qui paie ? Votre proposition est généreuse, mais irréaliste budgétairement.", "Vous oubliez le coût politique. Aucun gouvernement ne suivra."],
  piege: ["Donc vous admettez que la situation actuelle est un échec ?", "Si je vous suis, il faudrait tout arrêter demain. C’est bien ce que vous proposez ?"],
  conclusion: ["Il vous reste une réplique : convainquez-moi en trente secondes.", "Concluez : pourquoi devrais-je changer d’avis ?"]
};
return { FAMILLES, NOMS, REF, THEMES, REPLIQUES };
})();
