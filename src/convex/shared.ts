import { v } from "convex/values";

/* ------------------------------------------------------------------ */
/* Meal / week structure (identical to the Nutrika prototype)          */
/* ------------------------------------------------------------------ */

export const mealValidator = v.object({
  jour: v.string(),
  type: v.union(
    v.literal("petit_dejeuner"),
    v.literal("dejeuner"),
    v.literal("diner"),
  ),
  id: v.string(),
  nom: v.string(),
  temps_preparation: v.string(),
  condiments: v.array(v.object({ nom: v.string(), quantite: v.string() })),
  etapes: v.array(v.string()),
  bienfaits: v.array(v.object({ titre: v.string(), description: v.string() })),
  lien_objectif: v.string(),
  calories_approx: v.number(),
  macros: v.object({
    glucides_g: v.number(),
    proteines_g: v.number(),
    lipides_g: v.number(),
  }),
});

export const dayPlanValidator = v.object({
  jour: v.string(),
  jourLabel: v.string(),
  jus: v.object({ nom: v.string() }),
  meals: v.array(mealValidator),
});

export type Condiment = { nom: string; quantite: string };
export type Bienfait = { titre: string; description: string };
export type Macros = { glucides_g: number; proteines_g: number; lipides_g: number };
export type Meal = {
  jour: string;
  type: "petit_dejeuner" | "dejeuner" | "diner";
  id: string;
  nom: string;
  temps_preparation: string;
  condiments: Condiment[];
  etapes: string[];
  bienfaits: Bienfait[];
  lien_objectif: string;
  calories_approx: number;
  macros: Macros;
  prepared?: boolean;
};
export type DayPlan = {
  jour: string;
  jourLabel: string;
  jus: { nom: string };
  meals: Meal[];
};
export type WeekMenu = DayPlan[];

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

export const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] as const;
export const JOURS_LABEL: Record<string, string> = {
  lundi: "Lundi",
  mardi: "Mardi",
  mercredi: "Mercredi",
  jeudi: "Jeudi",
  vendredi: "Vendredi",
  samedi: "Samedi",
  dimanche: "Dimanche",
};
export const JOURS_SHORT: Record<string, string> = {
  lundi: "Lun",
  mardi: "Mar",
  mercredi: "Mer",
  jeudi: "Jeu",
  vendredi: "Ven",
  samedi: "Sam",
  dimanche: "Dim",
};
export const TYPE_ICON: Record<string, string> = {
  petit_dejeuner: "🌅",
  dejeuner: "☀️",
  diner: "🌙",
};
export const TYPE_LABEL: Record<string, string> = {
  petit_dejeuner: "Petit-déjeuner",
  dejeuner: "Déjeuner",
  diner: "Dîner",
};
export const TYPE_KEYS = ["petit_dejeuner", "dejeuner", "diner"] as const;
export const MEAL_ID = (jour: string, type: string) =>
  `${jour.slice(0, 3)}-${type === "petit_dejeuner" ? "pdj" : type === "dejeuner" ? "dej" : "din"}`;

export const OBJECTIFS = [
  { id: "perte", emoji: "🔥", label: "Perdre du poids" },
  { id: "prise", emoji: "💪", label: "Prendre du poids" },
  { id: "maintien", emoji: "⚖️", label: "Maintien" },
] as const;
export type Objectif = (typeof OBJECTIFS)[number]["id"];
export const OBJECTIF_LABEL: Record<string, string> = {
  perte: "🔥 Perte de poids",
  prise: "💪 Prise de poids",
  maintien: "⚖️ Maintien",
};

/* ------------------------------------------------------------------ */
/* New: Profile type constants                                         */
/* ------------------------------------------------------------------ */

export const TYPE_PROFILS = [
  { id: "manque_temps" as const, emoji: "⏰", label: "Manque de temps", description: "Pas de sport encadré — on optimise le temps et les repas à emporter" },
  { id: "sportif_encadre" as const, emoji: "🏋️", label: "Sportif encadré", description: "Sport régulier avec coach ou séances de groupe — on adapte le plan à tes entraînements" },
] as const;
export type TypeProfil = (typeof TYPE_PROFILS)[number]["id"];

export const SPORT_OBJECTIFS = [
  { id: "prise_masse" as const, emoji: "💪", label: "Prise de masse" },
  { id: "perte_gras" as const, emoji: "🔥", label: "Perte de gras" },
  { id: "maintien" as const, emoji: "⚖️", label: "Maintien" },
] as const;
export type SportObjectif = (typeof SPORT_OBJECTIFS)[number]["id"];

export const SPORT_OBJECTIF_LABEL: Record<string, string> = {
  prise_masse: "💪 Prise de masse",
  perte_gras: "🔥 Perte de gras",
  maintien: "⚖️ Maintien sportif",
};

export const JOURS_ENTRAINEMENT = [
  { id: "lundi", short: "Lun" },
  { id: "mardi", short: "Mar" },
  { id: "mercredi", short: "Mer" },
  { id: "jeudi", short: "Jeu" },
  { id: "vendredi", short: "Ven" },
  { id: "samedi", short: "Sam" },
  { id: "dimanche", short: "Dim" },
];

export const REGIMES = ["Omnivore", "Sans porc", "Végétarien"];
export const ALIMENTS = [
  "riz",
  "attiéké",
  "igname",
  "poulet",
  "poisson",
  "haricots",
  "plantain",
  "fonio",
  "gombo",
  "gingembre",
  "arachide",
  "légumes feuilles",
  "tofu",
  "œufs",
  "lait de soja",
];
export const ALLERGENES = [
  "Arachide",
  "Poisson",
  "Crustacés",
  "Œufs",
  "Lait",
  "Gluten",
  "Soja",
  "Sésame",
];
export const CONSERVATION_OPTS = [
  { id: "Réfrigérateur", emoji: "🧊" },
  { id: "Glacière", emoji: "🧺" },
  { id: "Aucun", emoji: "❌" },
];
export const TEMPS_CUISINE = ["15min", "30min", "1h", "+1h"];

/* ------------------------------------------------------------------ */
/* Date helpers (UTC — matches the West-African timezone closely)      */
/* ------------------------------------------------------------------ */

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** ISO date (yyyy-mm-dd) of the Monday starting the current week. */
export function weekStartISO(d: Date = new Date()): string {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return isoDate(date);
}

export function todayJour(): string {
  const idx = new Date().getDay();
  return JOURS[(idx + 6) % 7];
}

/* ------------------------------------------------------------------ */
/* Calorie targets by objective & profile type                         */
/* ------------------------------------------------------------------ */

export function computeTargets(
  objectif: Objectif,
  typeProfil?: TypeProfil,
  sportObjectif?: SportObjectif,
) {
  // Sportif encadré: higher calories adjusted to sport goal
  if (typeProfil === "sportif_encadre") {
    switch (sportObjectif ?? objectif) {
      case "prise_masse":
        return { calories_cible: 2800, macros_cible: { glucides_g: 320, proteines_g: 150, lipides_g: 90 } };
      case "perte_gras":
        return { calories_cible: 2000, macros_cible: { glucides_g: 200, proteines_g: 140, lipides_g: 65 } };
      default:
        return { calories_cible: 2400, macros_cible: { glucides_g: 270, proteines_g: 130, lipides_g: 80 } };
    }
  }
  // Manque de temps: slightly reduced (less activity assumed)
  switch (objectif) {
    case "perte":
      return { calories_cible: 1700, macros_cible: { glucides_g: 180, proteines_g: 105, lipides_g: 55 } };
    case "prise":
      return { calories_cible: 2300, macros_cible: { glucides_g: 270, proteines_g: 120, lipides_g: 75 } };
    default:
      return { calories_cible: 1900, macros_cible: { glucides_g: 220, proteines_g: 105, lipides_g: 55 } };
  }
}

export function defaultPoidsObjectif(objectif: Objectif, poids?: number): number | undefined {
  if (!poids) return undefined;
  if (objectif === "perte") return Math.max(Math.round((poids - 8) * 10) / 10, 40);
  if (objectif === "prise") return Math.round((poids + 6) * 10) / 10;
  return poids;
}
