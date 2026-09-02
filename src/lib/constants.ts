export { JOURS, JOURS_SHORT, TYPE_ICON, TYPE_LABEL, OBJECTIF_LABEL, OBJECTIFS, REGIMES, ALIMENTS, ALLERGENES, CONSERVATION_OPTS, TEMPS_CUISINE, todayJour, TYPE_PROFILS, SPORT_OBJECTIFS, SPORT_OBJECTIF_LABEL, JOURS_ENTRAINEMENT } from "../convex/shared";
export type { Objectif, TypeProfil, SportObjectif } from "../convex/shared";

export function formatFcfa(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}

export const ANALYSE_STEPS = [
  "Analyse de ton objectif",
  "Analyse de tes préférences alimentaires",
  "Calibrage selon ton budget",
  "Définition de ton plan de la semaine",
];

export const INSTALL_STEPS: Record<string, string[]> = {
  ios: [
    "Ouvre Nutrika dans Safari (l'installation ne fonctionne pas depuis Chrome sur iPhone).",
    "Appuie sur le bouton Partager (le carré avec la flèche vers le haut), en bas de l'écran.",
    "Fais défiler la liste et choisis \"Sur l'écran d'accueil\".",
    "Appuie sur \"Ajouter\" en haut à droite — l'icône Nutrika apparaît sur ton écran d'accueil.",
  ],
  android: [
    "Ouvre Nutrika dans Chrome.",
    "Appuie sur le menu ⋮ en haut à droite de l'écran.",
    "Choisis \"Installer l'application\" (ou \"Ajouter à l'écran d'accueil\").",
    "Confirme en appuyant sur \"Installer\" — Nutrika s'ouvre alors comme une vraie application.",
  ],
};

export const SHARE_OPTIONS = [
  "WhatsApp",
  "Facebook",
  "X",
  "Instagram",
  "TikTok",
  "Telegram",
  "Copier le lien",
  "Télécharger",
];

export const NOTIF_CATEGORIES = [
  { id: "tous", label: "Tous les utilisateurs" },
  { id: "nouveaux", label: "Nouveaux comptes (7 derniers jours)" },
  { id: "actifs", label: "Utilisateurs actifs" },
  { id: "inactifs", label: "Comptes désactivés" },
] as const;
export type NotifCategorieId = (typeof NOTIF_CATEGORIES)[number]["id"];

export const LP_STEPS = [
  { emoji: "🎯", titre: "Dis-nous ton objectif", texte: "Perte de poids, prise de poids ou maintien, tes préférences et tes mensurations : Nutrika s'adapte à toi, pas l'inverse." },
  { emoji: "🧠", titre: "On analyse tes données", texte: "En quelques secondes, Nutrika calcule ton plan personnalisé selon ton objectif, ton budget et ton profil." },
  { emoji: "🍲", titre: "Reçois ton plan hebdomadaire", texte: "Crée ton compte, paie tes 10 000 FCFA et découvre ton plan de la semaine avec des recettes faites pour toi." },
];

export const LP_FEATURES = [
  { emoji: "🥘", titre: "100% cuisine africaine", texte: "Riz gras, attiéké, fufu, sauce arachide… des recettes qui respectent ta culture culinaire, pas des salades importées." },
  { emoji: "🤖", titre: "Plans définis par IA", texte: "Un plan hebdomadaire recalculé selon ton objectif, ton profil sportif ou non, ton budget et tes aliments préférés." },
  { emoji: "📱", titre: "Sur mobile et sur ordinateur", texte: "Une plateforme légère, pensée pour fonctionner aussi bien sur ton téléphone que sur ton laptop." },
  { emoji: "📋", titre: "Liste de courses auto", texte: "Nutrika génère ta liste de courses à partir de ton plan, prête à partager ou à imprimer." },
];

export const LP_FAQ = [
  { q: "Nutrika fonctionne-t-il avec les plats de mon pays ?", a: "Oui — la base de données de Nutrika est construite autour des aliments et plats d'Afrique de l'Ouest francophone (Togo, Côte d'Ivoire, Bénin, Sénégal et plus)." },
  { q: "Combien coûte Nutrika ?", a: "Nutrika coûte 10 000 FCFA pour accéder à ton plan personnalisé. C'est un paiement unique qui débloque l'accès complet à l'application." },
  { q: "Comment se passe l'inscription ?", a: "Tu renseignes tes préférences et tes mensurations, Nutrika analyse tes données puis te propose de créer ton compte et de payer pour voir ton plan de la semaine." },
  { q: "Puis-je payer par Mobile Money ?", a: "Oui ! Nutrika accepte le paiement par Mixx by Yas, Moov Money et Wave, en plus des cartes bancaires." },
  { q: "Qu'est-ce que le profil 'manque de temps' ?", a: "Si tu ne pratiques pas de sport encadré, Nutrika te propose des repas express, des conseils pour manger dehors au déjeuner et un mode batch cooking pour préparer tes repas à l'avance." },
  { q: "Qu'est-ce que le profil 'sportif encadré' ?", a: "Si tu pratiques un sport régulièrement avec un coach, Nutrika adapte ton plan selon tes jours d'entraînement et tes objectifs sportifs (prise de masse, perte de gras, maintien)." },
];

export const ABONNEMENT_FAQ = [
  { q: "Combien coûte Nutrika ?", a: "Nutrika coûte 10 000 FCFA pour un accès complet à l'application. C'est un paiement unique, pas un abonnement récurrent." },
  { q: "Qu'est-ce qui est inclus ?", a: "Plan alimentaire personnalisé chaque semaine, recettes africaines adaptées à ton objectif et ton profil, suivi de progression, liste de courses automatique, et plus." },
  { q: "Puis-je payer par Mobile Money ?", a: "Oui — Mixx by Yas, Moov Money, Wave et carte bancaire sont acceptés." },
  { q: "Y a-t-il un code promo ?", a: "Oui, si tu as un code promo, entre-le lors du paiement pour bénéficier d'une réduction." },
  { q: "Que se passe-t-il après le paiement ?", a: "Ton compte est débloqué immédiatement. Tu accèdes à ton plan de la semaine personnalisé avec toutes les recettes détaillées." },
];

export const weekDatesLabel = (): string => {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  return `${fmt(monday)} – ${fmt(sunday)}`;
};

export const PRIX_NUTRIKA = 10000; // FCFA

/** Categories for the shopping list auto-generated from menu condiments. */
export const COURSE_CATEGORIES = [
  "Légumes & Herbes",
  "Viandes & Poissons",
  "Céréales & Féculents",
  "Fruits",
  "Épices & Condiments",
  "Lait & Œufs",
  "Boissons & Jus",
  "Autres",
];

export const CATEGORIE_MAP: Record<string, string> = {
  "riz": "Céréales & Féculents",
  "attiéké": "Céréales & Féculents",
  "fonio": "Céréales & Féculents",
  "igname": "Légumes & Herbes",
  "haricots": "Légumes & Herbes",
  "poulet": "Viandes & Poissons",
  "poisson": "Viandes & Poissons",
  "poulet effiloché": "Viandes & Poissons",
  "tilapia": "Viandes & Poissons",
  "poulet entier": "Viandes & Poissons",
  "haricots niébé": "Céréales & Féculents",
  "arachide": "Épices & Condiments",
  "plantain": "Fruits",
  "gombo": "Légumes & Herbes",
  "gingembre": "Épices & Condiments",
  "épinards": "Légumes & Herbes",
  "épinards locaux": "Légumes & Herbes",
  "légumes feuilles": "Légumes & Herbes",
  "tofu": "Lait & Œufs",
  "œufs": "Lait & Œufs",
  "lait de soja": "Lait & Œufs",
  "tomate": "Légumes & Herbes",
  "tomate fraîche": "Légumes & Herbes",
  "oignon": "Légumes & Herbes",
  "ail": "Épices & Condiments",
  "piment": "Épices & Condiments",
  "citron": "Fruits",
  "baobab": "Fruits",
  "bissap": "Boissons & Jus",
  "tamarin": "Boissons & Jus",
  "mangue": "Fruits",
  "banane": "Fruits",
  "ananas": "Fruits",
  "concombre": "Légumes & Herbes",
  "poivron": "Légumes & Herbes",
  "carotte": "Légumes & Herbes",
  "chou": "Légumes & Herbes",
  "patate douce": "Légumes & Herbes",
  "lait de coco": "Lait & Œufs",
  "huile": "Épices & Condiments",
  "huile végétale": "Épices & Condiments",
  "huile d'olive": "Épices & Condiments",
  "huile de palme rouge": "Épices & Condiments",
  "sel": "Épices & Condiments",
  "miel": "Épices & Condiments",
  "cannelle": "Épices & Condiments",
  "curcuma": "Épices & Condiments",
  "cumin": "Épices & Condiments",
  "moutarde": "Épices & Condiments",
  "sauce soja": "Épices & Condiments",
  "pâte d'arachide": "Épices & Condiments",
  "farine de mil": "Céréales & Féculents",
  "farine de sorgho": "Céréales & Féculents",
  "akassa": "Céréales & Féculents",
  "pain complet": "Céréales & Féculents",
  "flocons d'avoine": "Céréales & Féculents",
  "perles de tapioca": "Céréales & Féculents",
  "lentilles": "Céréales & Féculents",
  "lentilles corail": "Céréales & Féculents",
  "bouillon de légumes": "Épices & Condiments",
  "eau": "Boissons & Jus",
  "herbes fraîches": "Légumes & Herbes",
  "basilic africain": "Légumes & Herbes",
  "petits pois": "Légumes & Herbes",
  "sucre de canne": "Épices & Condiments",
  "poudre de baobab": "Fruits",
};

export function categorizeIngredient(nom: string): string {
  const lower = nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [key, cat] of Object.entries(CATEGORIE_MAP)) {
    if (lower.includes(key.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))) {
      return cat;
    }
  }
  return "Autres";
}
