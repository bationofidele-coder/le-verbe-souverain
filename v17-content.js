// ===== Le Verbe Souverain · v17 · le référentiel de l'expert et l'arène =====
// Données pures, séparées du moteur : on ajoute une compétence, un débat ou un métier sans toucher au code.
window.V17C = (function () {
"use strict";

// ---------------------------------------------------------------------
// LE MENU : les compétences, groupées en familles
// ---------------------------------------------------------------------
const FAMILLES = [
  ["Structurer", ["methode:prep", "methode:psa", "methode:recit", "methode:tas", "entretien", "cr"]],
  ["Convaincre", ["debat", "nego", "leadership", "reunion", "trac"]],
  ["Corps et voix", ["corps", "voix"]],
  ["Esprit", ["impro", "memoire", "attention", "vocab", "culture", "rappel"]]
];
const NOMS = {
  "methode:prep": "PREP · répondre en une minute", "methode:psa": "Problème · Solution · Action", "methode:recit": "Récit en 5 temps", "methode:tas": "Thèse · Antithèse · Synthèse",
  entretien: "Entretien d’embauche", debat: "Débat face-à-face", nego: "Négociation", leadership: "Leadership", trac: "Question hostile (le pont)",
  corps: "Corps et regard", voix: "Voix et silences", impro: "Improvisation · agilité", memoire: "Mémoire (méthode des lieux)", attention: "Écoute active (reformuler)", cr: "Compte rendu de réunion", reunion: "Animer une réunion", vocab: "Vocabulaire engagé", culture: "Culture générale", rappel: "Rappel de la semaine"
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
  attention: { expert: "Le médiateur", sources: "Rogers et Farson, Active Listening (1957) ; Melby-Lervåg et Hulme (2013), sur les limites de l’entraînement de la mémoire de travail." },
  cr: { expert: "Le chef de cabinet", sources: "Minto, The Pyramid Principle (1987)." },
  reunion: { expert: "L’animateur", sources: "Pratique professionnelle : cadre, parole, clôture (objectif, ordre du jour, décisions datées)." },
  vocab: { expert: "Le lexicologue", sources: "Roediger et Karpicke (2006) ; Cepeda et al. (2006), répétition espacée." },
  culture: { expert: "Le professeur d’histoire", sources: "Slamecka et Graf (1978), effet de génération." },
  rappel: { expert: "Le mnémoniste", sources: "Roediger et Karpicke (2006) ; Cepeda et al. (2006)." },
  retour: "Hattie et Timperley, Review of Educational Research (2007) : un bon retour dit où l’on va, où l’on en est, et quoi faire ensuite ; il porte sur la tâche, jamais sur la personne (Kluger et DeNisi, 1996)."
};

// ---------------------------------------------------------------------
// L'ARÈNE : thèmes de débat et fiches de connaissances (faits établis, datés)
// Chaque fait : [texte, source]. Faits vérifiés le 1er décembre 2026. Dans la version Claude, l'expert les complète en signalant « à vérifier ».
const VERIF = "1er décembre 2026";
// ---------------------------------------------------------------------
const THEMES = [
  { id: "coups", t: "Les coups d’État", motions: ["Les coups d’État au Sahel ont-ils renforcé la souveraineté des pays concernés ?", "L’Union africaine doit-elle suspendre systématiquement les pays après un coup d’État ?", "Une transition militaire peut-elle être plus légitime qu’un gouvernement élu ?"],
    faits: [["Depuis 2020, l’Afrique de l’Ouest et du Centre a connu une série de prises de pouvoir militaires : Mali (2020 et 2021), Tchad (avril 2021, conseil militaire après la mort d’Idriss Déby), Guinée (2021), Burkina Faso (deux en 2022), Niger (2023), Gabon (2023).", "Union africaine ; ACLED"], ["L’Union africaine suspend en principe tout État où survient un changement anticonstitutionnel de gouvernement (Acte constitutif, article 30 ; Déclaration de Lomé, 2000 ; Charte africaine de la démocratie, des élections et de la gouvernance, adoptée en 2007, en vigueur depuis 2012).", "Union africaine"], ["Le Mali, le Burkina Faso et le Niger ont créé l’Alliance des États du Sahel (charte du Liptako-Gourma, 16 septembre 2023), devenue confédération en juillet 2024 ; leur retrait de la CEDEAO est effectif depuis le 29 janvier 2025.", "CEDEAO ; AES"]] },
  { id: "ukraine", t: "La Russie et l’Ukraine", motions: ["L’Afrique a-t-elle raison de rester neutre dans la guerre entre la Russie et l’Ukraine ?", "Les sanctions contre la Russie sont-elles efficaces ?", "La guerre en Ukraine a-t-elle révélé la dépendance alimentaire de l’Afrique ?"],
    faits: [["La Russie a annexé la Crimée en 2014 et lancé une invasion à grande échelle de l’Ukraine le 24 février 2022.", "Nations unies"], ["Le 2 mars 2022, l’Assemblée générale des Nations unies a exigé le retrait russe (résolution ES-11/1 : 141 voix pour, 5 contre, 35 abstentions) ; de nombreux pays africains se sont abstenus.", "Nations unies, résolution ES-11/1"], ["L’Ukraine et la Russie comptaient parmi les grands exportateurs mondiaux de blé ; la guerre a fait flamber les prix des céréales et des engrais en 2022.", "FAO"]] },
  { id: "democratie", t: "La démocratie et ses enjeux", motions: ["La démocratie électorale est-elle adaptée aux réalités africaines ?", "Faut-il limiter le nombre de mandats présidentiels partout en Afrique ?", "Le développement doit-il passer avant la démocratie ?"],
    faits: [["La Charte africaine de la démocratie, des élections et de la gouvernance (2007) engage ses signataires à des élections régulières, transparentes et libres.", "Union africaine"], ["Plusieurs chefs d’État africains ont modifié la Constitution pour prolonger leur mandat : les limites de mandats sont un débat central sur le continent.", "Afrobarometer"], ["Les indices internationaux décrivent un recul démocratique mondial : continu depuis 2006 selon Freedom House, marqué surtout depuis les années 2010 selon V-Dem, et depuis 2015 selon l’indice de The Economist.", "Freedom House ; V-Dem ; EIU"]] },
  { id: "geopolitique", t: "La géopolitique mondiale", motions: ["L’élargissement des BRICS profite-t-il à l’Afrique ?", "L’Afrique doit-elle avoir un siège permanent au Conseil de sécurité ?", "Le multilatéralisme est-il en train de mourir ?"],
    faits: [["Les BRICS (Brésil, Russie, Inde, Chine, Afrique du Sud) se sont élargis le 1er janvier 2024 à l’Égypte, à l’Éthiopie, à l’Iran et aux Émirats arabes unis, puis à l’Indonésie en janvier 2025.", "BRICS"], ["L’Union africaine est devenue membre permanent du G20 en septembre 2023.", "G20"], ["Le Conseil de sécurité de l’ONU compte 5 membres permanents dotés du droit de veto ; aucun n’est africain. Le « consensus d’Ezulwini » (2005) réclame pour l’Afrique deux sièges permanents avec veto et cinq sièges non permanents.", "Union africaine"]] },
  { id: "iran", t: "L’Iran et les droits humains", motions: ["La communauté internationale doit-elle sanctionner l’Iran pour ses violations des droits humains ?", "Les sanctions économiques protègent-elles ou punissent-elles les populations ?", "La pression extérieure peut-elle faire progresser les droits des femmes ?"],
    faits: [["La mort de Mahsa Amini, le 16 septembre 2022, trois jours après son arrestation par la police des mœurs, a déclenché le mouvement « Femme, Vie, Liberté ».", "Mission d’établissement des faits de l’ONU sur l’Iran"], ["Le prix Nobel de la paix 2023 a été attribué à la militante iranienne Narges Mohammadi, alors emprisonnée.", "Comité Nobel norvégien"], ["Selon Amnesty International, l’Iran est chaque année l’un des pays qui exécutent le plus de condamnés à mort, au 2e rang après la Chine.", "Amnesty International"]] },
  { id: "metier", t: "Mon métier : sécurité alimentaire et humanitaire", motions: ["L’aide alimentaire d’urgence nuit-elle à l’agriculture locale ?", "Les ONG internationales doivent-elles céder la place aux organisations locales ?", "La souveraineté alimentaire passe-t-elle par la fermeture des frontières ?"],
    faits: [["L’objectif de développement durable n° 2, « Faim zéro », vise à éliminer la faim d’ici 2030.", "Nations unies"], ["Lors du Sommet humanitaire mondial de 2016, le « Grand Bargain » a fixé l’objectif de verser d’ici 2020 au moins 25 % des financements humanitaires, aussi directement que possible, aux acteurs locaux et nationaux ; l’objectif n’a pas été atteint.", "IASC ; Grand Bargain"], ["Le Cadre harmonisé, piloté par le CILSS, est l’outil commun d’analyse de l’insécurité alimentaire en Afrique de l’Ouest et au Sahel.", "CILSS"]] },
  { id: "entretien", t: "Entretiens d’embauche", motions: ["Défendez votre candidature face à un recruteur sceptique.", "Un recruteur conteste votre expérience de terrain : convainquez-le.", "Défendez votre prétention salariale."],
    faits: [["Les entretiens structurés prédisent mieux la réussite que les entretiens libres ; une réévaluation récente en fait le meilleur prédicteur parmi les méthodes de sélection.", "Schmidt et Hunter (1998) ; Sackett et al., Journal of Applied Psychology (2022)"], ["Les recruteurs attendent des réponses structurées et des preuves ; la méthode STAR (Situation, Tâche, Action, Résultat) est d’usage répandu.", "Campion, Palmer et Campion (1997)"], ["Conseil : une bonne réponse finit sur ce que vous apporterez au poste, pas sur votre passé.", "Conseil du coach"]] },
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
return { FAMILLES, NOMS, REF, THEMES, REPLIQUES, VERIF };
})();
